import { afterEach, describe, expect, it, vi } from "vitest";
import { filterTasks } from "./filters";
import { createSeedTasks } from "./seed";
import { createBoardStore } from "./store";
import type { Task } from "./types";
import { getVelocity } from "./velocity";
import { addDays, startOfWeek } from "./week";

const MONDAY = new Date(2026, 11, 14).getTime();
const [sample] = createSeedTasks(MONDAY);

function finished(completedAt: number, points: number): Task {
  return { ...sample!, id: String(completedAt), points, column: "done", completedAt };
}

const pointsPerWeek = (tasks: readonly Task[], monday = MONDAY) =>
  getVelocity(tasks, monday).weeks.map((week) => week.points);

describe("getVelocity", () => {
  it("covers six weeks that start on a Monday, the last one being the current week", () => {
    const { weeks } = getVelocity([], MONDAY);
    expect(weeks).toHaveLength(6);
    expect(weeks.every((week) => new Date(week.start).getDay() === 1)).toBe(true);
    expect(weeks.map((week) => week.isCurrent)).toEqual([false, false, false, false, false, true]);
    expect(weeks.at(-1)?.start).toBe(MONDAY);
  });

  it("splits weeks at midnight between Sunday and Monday", () => {
    const tasks = [finished(MONDAY - 1, 3), finished(MONDAY, 5), finished(MONDAY + 1, 8)];
    expect(pointsPerWeek(tasks)).toEqual([0, 0, 0, 0, 3, 13]);
  });

  it("leaves out anything older than six weeks", () => {
    const firstMonday = addDays(MONDAY, -35);
    expect(pointsPerWeek([finished(firstMonday, 2), finished(firstMonday - 1, 8)])).toEqual([
      2, 0, 0, 0, 0, 0,
    ]);
  });

  it("averages the five finished weeks and ignores the current one", () => {
    const tasks = [10, 20, 0, 5, 1].map((points, index) =>
      finished(addDays(MONDAY, -7 * (index + 1)), points),
    );
    expect(getVelocity(tasks, MONDAY).average).toBe(36 / 5);
    expect(getVelocity([...tasks, finished(MONDAY, 100)], MONDAY).average).toBe(36 / 5);
  });

  it("only counts cards that are in Done", () => {
    const open: Task = { ...sample!, column: "review", completedAt: null, points: 8 };
    expect(pointsPerWeek([open])).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it("gives zeros instead of dividing by nothing when no card matches", () => {
    expect(getVelocity([], MONDAY).average).toBe(0);
  });
});

describe("velocity on the real board", () => {
  const now = new Date(2026, 11, 16, 16).getTime();
  const tasks = createSeedTasks(now);

  it("adds up to the points of all 24 finished cards", () => {
    const done = tasks.filter((task) => task.column === "done");
    const { weeks } = getVelocity(tasks, startOfWeek(now));
    expect(weeks.map((week) => week.cards)).toEqual([4, 3, 5, 4, 5, 3]);
    expect(weeks.reduce((sum, week) => sum + week.points, 0)).toBe(
      done.reduce((sum, task) => sum + task.points, 0),
    );
  });

  it("follows the filters", () => {
    const hana = filterTasks(tasks, { q: "", assignee: ["hana"], priority: [] });
    const { weeks } = getVelocity(hana, startOfWeek(now));
    expect(weeks.reduce((sum, week) => sum + week.cards, 0)).toBe(4);
  });

  it("changes as soon as a card enters or leaves Done, and goes back when the save fails", async () => {
    vi.useFakeTimers();
    const store = createBoardStore({ tasks, now: () => now });
    const points = () => pointsPerWeek(Object.values(store.getState().tasks), startOfWeek(now));
    const before = points();
    const card = tasks.find((task) => task.column === "backlog")!;

    store.getState().toggleFailNextSave();
    store.getState().moveTask(card.id, "done", "top");
    expect(points().at(-1)).toBe(before.at(-1)! + card.points);
    await vi.advanceTimersByTimeAsync(600);
    expect(points()).toEqual(before);

    const oldest = tasks.filter((task) => task.column === "done").at(-1)!;
    store.getState().moveTask(oldest.id, "review", "top");
    expect(points()[0]).toBe(before[0]! - oldest.points);
    vi.useRealTimers();
  });
});

describe("weeks with a clock change", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("keeps every week seven calendar days long", () => {
    vi.stubEnv("TZ", "America/New_York");
    const monday = new Date(2026, 10, 16).getTime();
    const lateSunday = new Date(2026, 10, 1, 23, 30).getTime(); // the day the clocks went back
    const tasks = [finished(lateSunday, 3), finished(new Date(2026, 10, 2).getTime(), 5)];
    expect(pointsPerWeek(tasks, monday)).toEqual([0, 0, 3, 5, 0, 0]);
  });
});
