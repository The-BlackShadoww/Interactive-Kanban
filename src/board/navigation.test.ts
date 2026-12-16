import { describe, expect, it, vi } from "vitest";
import { describeActivity, describeCard, describePlace } from "./describe";
import { step, type Direction } from "./navigation";
import { createSeedTasks } from "./seed";
import { groupByColumn, withMove } from "./slots";
import type { Columns } from "./slots";
import type { ActivityEvent } from "./types";

const slots = { backlog: 5, "in-progress": 0, review: 2, done: 3 };

describe("step", () => {
  const press = (direction: Direction, slot: number, level = 0) =>
    step(slots, { column: "backlog", slot }, direction, () => level);

  it("moves one card up or down and stops at the ends", () => {
    expect(press("up", 2)).toEqual({ column: "backlog", slot: 1 });
    expect(press("up", 0)).toEqual({ column: "backlog", slot: 0 });
    expect(press("down", 2)).toEqual({ column: "backlog", slot: 3 });
    expect(press("down", 4)).toEqual({ column: "backlog", slot: 4 });
  });

  it("jumps to the first and last card", () => {
    expect(press("first", 3)).toEqual({ column: "backlog", slot: 0 });
    expect(press("last", 1)).toEqual({ column: "backlog", slot: 4 });
  });

  it("goes sideways to the same height, skipping columns without a place", () => {
    const levelWith = vi.fn(() => 1);
    expect(step(slots, { column: "backlog", slot: 4 }, "right", levelWith)).toEqual({
      column: "review",
      slot: 1,
    });
    expect(levelWith).toHaveBeenCalledExactlyOnceWith("review");
    expect(step(slots, { column: "done", slot: 0 }, "left", () => 0).column).toBe("review");
    expect(step(slots, { column: "review", slot: 0 }, "left", () => 0).column).toBe("backlog");
  });

  it("stays inside a shorter column", () => {
    expect(press("right", 4, 40)).toEqual({ column: "review", slot: 1 });
    expect(press("right", 4, -3)).toEqual({ column: "review", slot: 0 });
  });

  it("stays put when there is no column on that side", () => {
    expect(press("left", 3)).toEqual({ column: "backlog", slot: 3 });
    expect(step(slots, { column: "done", slot: 2 }, "right", () => 0)).toEqual({
      column: "done",
      slot: 2,
    });
  });

  it("can enter an empty column when moving a card, which needs one free place", () => {
    const places = { backlog: 5, "in-progress": 1, review: 3, done: 4 };
    expect(step(places, { column: "backlog", slot: 4 }, "right", () => 4)).toEqual({
      column: "in-progress",
      slot: 0,
    });
  });
});

describe("withMove", () => {
  const columns = groupByColumn(createSeedTasks(Date.now()));
  const ids = (from: Columns, column: keyof Columns) => from[column].map((task) => task.id);

  it("shows the card in its new column and closes the gap it left", () => {
    const [card] = columns.backlog;
    const next = withMove(columns, { id: card!.id, column: "review", slot: 1 });
    expect(ids(next, "review")[1]).toBe(card!.id);
    expect(next.review).toHaveLength(9);
    expect(ids(next, "backlog")).toEqual(ids(columns, "backlog").slice(1));
    expect(next.done).toBe(columns.done);
  });

  it("counts slots without the card itself, so its own slot changes nothing", () => {
    const card = columns.review[3]!;
    const move = { id: card.id, column: "review" as const };
    expect(ids(withMove(columns, { ...move, slot: 3 }), "review")).toEqual(ids(columns, "review"));
    expect(ids(withMove(columns, { ...move, slot: 7 }), "review").at(-1)).toBe(card.id);
  });

  it("leaves the board alone when the card is not on it", () => {
    expect(withMove(columns, { id: "missing", column: "done", slot: 0 })).toBe(columns);
  });
});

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
