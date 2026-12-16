import { afterEach, describe, expect, it, vi } from "vitest";
import { tasksInColumn } from "./changes";
import { createSeedTasks } from "./seed";
import { COLUMN_IDS, type Task } from "./types";
import { addDays, startOfWeek } from "./week";

const WEDNESDAY = new Date(2026, 11, 16, 16, 40).getTime();

function weeklyCounts(tasks: readonly Task[], now: number): number[] {
  return [5, 4, 3, 2, 1, 0].map((weeksAgo) => {
    const monday = addDays(startOfWeek(now), -7 * weeksAgo);
    const nextMonday = addDays(monday, 7);
    return tasks.filter(
      ({ completedAt }) =>
        completedAt !== null && completedAt >= monday && completedAt < nextMonday,
    ).length;
  });
}

describe("createSeedTasks", () => {
  const tasks = createSeedTasks(WEDNESDAY);
  const byId = Object.fromEntries(tasks.map((task) => [task.id, task]));

  it("fills the columns with 60, 12, 8 and 24 cards", () => {
    expect(COLUMN_IDS.map((column) => tasksInColumn(byId, column).length)).toEqual([60, 12, 8, 24]);
  });

  it("gives every card its own id, title and rank", () => {
    for (const key of ["id", "title", "rank"] as const) {
      expect(new Set(tasks.map((task) => task[key])).size).toBe(104);
    }
  });

  it("sets a completion time in Done and nowhere else", () => {
    for (const task of tasks) expect(task.completedAt !== null).toBe(task.column === "done");
  });

  it("spreads finished cards over the last six Monday weeks", () => {
    expect(weeklyCounts(tasks, WEDNESDAY)).toEqual([4, 3, 5, 4, 5, 3]);
  });

  it("lists the most recently finished card first in Done", () => {
    const times = tasksInColumn(byId, "done").map((task) => task.completedAt ?? 0);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it("never dates anything in the future, and keeps each history in order", () => {
    for (const task of tasks) {
      const times = task.activity.map((entry) => entry.at);
      expect(Math.max(...times)).toBeLessThanOrEqual(WEDNESDAY);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      if (task.completedAt !== null) expect(times.at(-1)).toBe(task.completedAt);
    }
  });

  it("creates the same cards on another day, so shared links keep working", () => {
    const withoutDates = (task: Task) => ({ ...task, completedAt: null, activity: null });
    const later = createSeedTasks(addDays(WEDNESDAY, 100));
    expect(later.map(withoutDates)).toEqual(tasks.map(withoutDates));
  });
});

describe("createSeedTasks at awkward times", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["the first second of a Monday", new Date(2026, 11, 14, 0, 0, 1)],
    ["the last minute of a Sunday", new Date(2026, 11, 20, 23, 59)],
    ["New Year's Day", new Date(2027, 0, 1, 9, 0)],
  ])("fills all six weeks on %s", (_, date) => {
    const now = date.getTime();
    const tasks = createSeedTasks(now);
    expect(weeklyCounts(tasks, now)).toEqual([4, 3, 5, 4, 5, 3]);
    expect(Math.max(...tasks.map((task) => task.completedAt ?? 0))).toBeLessThanOrEqual(now);
  });

  it.each([
    ["America/New_York", 2026, 10, 18], // the clocks went back on 1 November
    ["Europe/London", 2026, 3, 22], // the clocks went forward on 29 March
    ["Asia/Kolkata", 2026, 11, 16], // offset by half an hour
  ])("fills all six weeks in %s", (zone, year, month, day) => {
    vi.stubEnv("TZ", zone);
    const now = new Date(year, month, day, 15).getTime();
    expect(weeklyCounts(createSeedTasks(now), now)).toEqual([4, 3, 5, 4, 5, 3]);
  });
});

describe("startOfWeek", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("starts weeks on Monday, including for a Sunday", () => {
    const monday = new Date(2026, 11, 14).getTime();
    expect(startOfWeek(monday)).toBe(monday);
    expect(startOfWeek(new Date(2026, 11, 20, 23, 59).getTime())).toBe(monday);
    expect(startOfWeek(monday - 1)).toBe(new Date(2026, 11, 7).getTime());
  });

  it("stays at midnight when the week contains a clock change", () => {
    vi.stubEnv("TZ", "America/New_York");
    const sundayAfterChange = new Date(2026, 10, 1, 12).getTime();
    const monday = new Date(startOfWeek(sundayAfterChange));
    expect([monday.getDay(), monday.getDate(), monday.getHours()]).toEqual([1, 26, 0]);
    expect(new Date(addDays(monday.getTime(), 7)).getHours()).toBe(0);
  });
});
