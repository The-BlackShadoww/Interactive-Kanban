import { describe, expect, it } from "vitest";
import { describeActivity, describeCard, describePlace } from "./describe";
import { createSeedTasks } from "./seed";
import { groupByColumn } from "./slots";
import type { ActivityEvent } from "./types";

describe("describeActivity", () => {
  it.each<[ActivityEvent, string]>([
    [{ type: "created" }, "created this card"],
    [{ type: "moved", from: "in-progress", to: "done" }, "moved this from In Progress to Done"],
    [{ type: "renamed", from: "Old", to: "New" }, "renamed this from “Old” to “New”"],
    [{ type: "subtask", title: "Draft", done: true }, "ticked off “Draft”"],
    [{ type: "subtask", title: "Draft", done: false }, "reopened “Draft”"],
  ])("puts %o into words", (event, what) => {
    expect(describeActivity({ id: "1", at: 0, by: "you", event })).toEqual({ who: "You", what });
  });

  it("names the person for everyone else", () => {
    const entry = { id: "1", at: 0, by: "tomas" as const, event: { type: "created" as const } };
    expect(describeActivity(entry).who).toBe("Tomás Silva");
  });
});

describe("what a screen reader hears", () => {
  const [sample] = createSeedTasks(Date.now());

  it("starts with the title", () => {
    const task = {
      ...sample!,
      title: "Fix the footer",
      priority: "high" as const,
      assignee: "hana" as const,
      points: 1,
      subtasks: [
        { id: "1", title: "a", done: true },
        { id: "2", title: "b", done: false },
      ],
    };
    expect(describeCard(task)).toBe(
      "Fix the footer, High priority, Hana Sato, 1 of 2 subtasks done, 1 point",
    );
    expect(describeCard({ ...task, subtasks: [], points: 5 })).toBe(
      "Fix the footer, High priority, Hana Sato, 5 points",
    );
  });

  it("gives a position that counts from one", () => {
    const columns = groupByColumn(createSeedTasks(Date.now()));
    expect(describePlace(columns, { column: "review", slot: 1 })).toBe("Review, position 2 of 8");
  });
});
