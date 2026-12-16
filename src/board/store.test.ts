import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tasksInColumn } from "./changes";
import { mockApi, SAVE_DELAY_MS } from "./mock-api";
import { createBoardStore, takenRanks } from "./store";
import type { ColumnId, Task } from "./types";

const NOON = new Date(2026, 11, 16, 12).getTime();

function card(id: string, column: ColumnId, rank: string): Task {
  const fields = {
    id,
    title: `Card ${id}`,
    description: "",
    priority: "medium" as const,
    assignee: "hana" as const,
    points: 3,
    subtasks: [{ id: `${id}-s1`, title: "First step", done: false }],
    activity: [],
    rank,
  };
  return column === "done"
    ? { ...fields, column, completedAt: NOON - 86_400_000 }
    : { ...fields, column, completedAt: null };
}

/** Backlog: A, B, C. Review: X, Y. Done: D, E. */
function setup() {
  const sent: Task[] = [];
  const store = createBoardStore({
    tasks: [
      card("A", "backlog", "a0"),
      card("B", "backlog", "a1"),
      card("C", "backlog", "a2"),
      card("X", "review", "a3"),
      card("Y", "review", "a4"),
      card("D", "done", "a5"),
      card("E", "done", "a6"),
    ],
    api: {
      saveTask(task, options) {
        sent.push(task);
        return mockApi.saveTask(task, options);
      },
    },
    now: () => NOON,
  });

  const get = store.getState;
  return {
    sent,
    get,
    task: (id: string) => get().tasks[id]!,
    order: (column: ColumnId) =>
      tasksInColumn(get().tasks, column)
        .map((task) => task.id)
        .join(""),
    /** Lets saves that take `count` round trips finish. */
    saves: (count = 1) => vi.advanceTimersByTimeAsync(SAVE_DELAY_MS * count),
    ranksAreUnique: () => {
      const ranks = Object.values(get().tasks).map((task) => task.rank);
      return new Set(ranks).size === ranks.length;
    },
  };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("moving a card", () => {
  it.each([
    ["before another card", { before: "Y" }, "XAY"],
    ["after another card", { after: "Y" }, "XYA"],
    ["to the top", "top", "AXY"],
  ] as const)("goes %s", (_, position, expected) => {
    const { get, order } = setup();
    get().moveTask("A", "review", position);
    expect(order("review")).toBe(expected);
    expect(order("backlog")).toBe("BC");
  });

  it("works inside a column and into an empty one", () => {
    const { get, order } = setup();
    get().moveTask("C", "backlog", { before: "A" });
    get().moveTask("B", "in-progress", "top");
    expect(order("backlog")).toBe("CA");
    expect(order("in-progress")).toBe("B");
  });

  it("goes to the top when its new neighbour has left the column", () => {
    const { get, order } = setup();
    get().moveTask("A", "review", { after: "B" });
    expect(order("review")).toBe("AXY");
  });

  it("saves nothing when the card is already there", async () => {
    const { get, sent, saves } = setup();
    get().moveTask("B", "backlog", { after: "A" });
    get().moveTask("B", "backlog", { before: "C" });
    get().moveTask("A", "backlog", "top");
    get().moveTask("B", "backlog", { after: "B" });
    get().moveTask("missing", "done", "top");
    await saves();
    expect(sent).toEqual([]);
  });

  it("keeps ranks unique over many moves into the same gap", () => {
    const { get, order, ranksAreUnique } = setup();
    for (let round = 0; round < 40; round++) {
      for (const id of ["A", "B", "C"]) get().moveTask(id, "review", { after: "X" });
    }
    expect(ranksAreUnique()).toBe(true);
    expect(order("review")).toBe("XCBAY");
  });
});

describe("completedAt", () => {
  it("is set on entering Done and cleared on leaving", () => {
    const { get, task } = setup();
    get().moveTask("A", "done", "top");
    expect(task("A").completedAt).toBe(NOON);
    get().moveTask("A", "review", "top");
    expect(task("A").completedAt).toBeNull();
  });

  it("does not change when a card moves within Done", () => {
    const { get, task, order } = setup();
    const finished = task("E").completedAt;
    get().moveTask("E", "done", "top");
    expect(order("done")).toBe("ED");
    expect(task("E").completedAt).toBe(finished);
  });

  it("comes back when a move out of Done fails", async () => {
    const { get, task, saves } = setup();
    const finished = task("D").completedAt;
    get().toggleFailNextSave();
    get().moveTask("D", "backlog", "top");
    await saves();
    expect(task("D")).toMatchObject({ column: "done", completedAt: finished });
  });
});

describe("activity", () => {
  it("records moves between columns, but not a new order within one", () => {
    const { get, task } = setup();
    get().moveTask("A", "backlog", { after: "C" });
    expect(task("A").activity).toEqual([]);
    get().moveTask("A", "review", "top");
    expect(task("A").activity).toEqual([
      {
        id: "A-activity-1",
        at: NOON,
        by: "you",
        event: { type: "moved", from: "backlog", to: "review" },
      },
    ]);
  });

  it("records a new title and a ticked subtask", () => {
    const { get, task } = setup();
    get().renameTask("A", "  Better name ");
    get().toggleSubtask("A", "A-s1");
    expect(task("A").title).toBe("Better name");
    expect(task("A").subtasks[0]?.done).toBe(true);
    expect(task("A").activity.map((entry) => entry.event)).toEqual([
      { type: "renamed", from: "Card A", to: "Better name" },
      { type: "subtask", title: "First step", done: true },
    ]);
  });
});

describe("saving", () => {
  it("shows a change at once and confirms it after 600ms", async () => {
    const { get, task } = setup();
    get().moveTask("A", "review", "top");
    expect(task("A").column).toBe("review");

    await vi.advanceTimersByTimeAsync(599);
    expect(get().saved.A?.column).toBe("backlog");
    await vi.advanceTimersByTimeAsync(1);
    expect(get().saved.A?.column).toBe("review");
    expect(get().queues).toEqual({});
  });

  it("sends changes to one card in order, one at a time", async () => {
    const { get, sent, saves } = setup();
    get().moveTask("A", "in-progress", "top");
    get().renameTask("A", "Renamed");
    get().moveTask("A", "review", "top");
    expect(sent).toHaveLength(1);
    await saves();
    expect(sent).toHaveLength(2);
    await saves();
    expect(sent.map((task) => [task.column, task.title])).toEqual([
      ["in-progress", "Card A"],
      ["in-progress", "Renamed"],
      ["review", "Renamed"],
    ]);
  });

  it("does not make one card wait for another", async () => {
    const { get, sent, saves } = setup();
    get().moveTask("A", "review", "top");
    get().moveTask("B", "done", "top");
    expect(sent).toHaveLength(2);
    await saves();
    expect([get().saved.A?.column, get().saved.B?.column]).toEqual(["review", "done"]);
  });

  it.each(["", "   ", "Card A"])("ignores the title %j", async (title) => {
    const { get, task, sent, saves } = setup();
    get().renameTask("A", title);
    await saves();
    expect(task("A").title).toBe("Card A");
    expect(sent).toEqual([]);
  });
});

describe("a failed save", () => {
  it("only affects the next save that is sent", async () => {
    const { get, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    expect(get().failNextSave).toBe(false);
    get().moveTask("B", "review", "top");
    await saves();
    expect(Object.keys(get().failures)).toEqual(["A"]);
    expect(get().saved.B?.column).toBe("review");
  });

  it("hits the change that is still queued, not the one already on its way", async () => {
    const { get, task, saves } = setup();
    get().moveTask("A", "in-progress", "top");
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    await saves(2);
    expect(task("A").column).toBe("in-progress");
    expect(get().failures.A?.column).toBe("review");
  });

  it("can be switched off again before anything is saved", async () => {
    const { get, task, saves } = setup();
    get().toggleFailNextSave();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    await saves();
    expect(task("A").column).toBe("review");
  });

  it("returns only that card to its last save", async () => {
    const { get, order, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    get().moveTask("C", "review", { after: "Y" });
    get().moveTask("B", "done", "top");
    await saves();
    expect(order("backlog")).toBe("A");
    expect(order("review")).toBe("XYC");
    expect(order("done")).toBe("BDE");
  });

  it("goes back to the latest save, not to the first position", async () => {
    const { get, task, saves } = setup();
    get().moveTask("A", "in-progress", "top");
    await saves();
    get().toggleFailNextSave();
    get().moveTask("A", "done", "top");
    await saves();
    expect(task("A").column).toBe("in-progress");
  });

  it("drops changes queued behind it, and Retry sends them all in one save", async () => {
    const { get, task, sent, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    get().renameTask("A", "Renamed");
    get().toggleSubtask("A", "A-s1");
    await saves(3);
    expect(sent).toHaveLength(1);
    expect(task("A")).toEqual(card("A", "backlog", "a0"));

    get().retrySave("A");
    expect(task("A")).toMatchObject({ column: "review", title: "Renamed" });
    expect(get().failures).toEqual({});
    await saves(3);
    expect(sent).toHaveLength(2);
    expect(get().saved.A).toMatchObject({
      column: "review",
      title: "Renamed",
      subtasks: [{ done: true }],
    });
  });

  it("can fail again on Retry and still be retried", async () => {
    const { get, task, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    await saves();
    get().toggleFailNextSave();
    get().retrySave("A");
    await saves();
    expect(task("A").column).toBe("backlog");
    get().retrySave("A");
    await saves();
    expect(get().saved.A?.column).toBe("review");
  });

  it("forgets the old change once the card is changed again", async () => {
    const { get, task, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    await saves();
    get().moveTask("A", "in-progress", "top");
    expect(get().failures).toEqual({});

    get().retrySave("A");
    await saves();
    expect(task("A").column).toBe("in-progress");
    expect(get().saved.A?.column).toBe("in-progress");
  });

  it("keeps Retry available when a different card changes", async () => {
    const { get, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    await saves();
    get().moveTask("B", "in-progress", "top");
    expect(Object.keys(get().failures)).toEqual(["A"]);
  });

  it("keeps Retry available when the same card is dropped where it already was", async () => {
    const { get, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    await saves();
    get().moveTask("A", "backlog", { before: "B" });
    expect(Object.keys(get().failures)).toEqual(["A"]);
  });

  it("is forgotten when the message is closed", async () => {
    const { get, task, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", "top");
    await saves();
    get().dismissFailure("A");
    get().retrySave("A");
    expect(task("A").column).toBe("backlog");
  });
});

describe("ranks a card may return to", () => {
  it("are not reused when another card is dropped into the gap it left", async () => {
    const { get, order, ranksAreUnique, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("B", "review", "top");
    get().moveTask("Y", "backlog", { after: "A" });
    await saves();
    expect(order("backlog")).toBe("ABYC");
    expect(ranksAreUnique()).toBe(true);
  });

  it("include a version that is still on its way to the API", async () => {
    const { get, ranksAreUnique, saves } = setup();
    get().moveTask("A", "review", { after: "X" });
    const inFlight = get().tasks.A!.rank;
    get().moveTask("A", "done", "top");
    get().moveTask("B", "review", { after: "X" });
    expect(get().tasks.B?.rank).not.toBe(inFlight);
    get().toggleFailNextSave();
    await saves(2);
    expect(get().tasks.A).toMatchObject({ column: "review", rank: inFlight });
    expect(ranksAreUnique()).toBe(true);
  });

  it("include the place that Retry would bring back", async () => {
    const { get, order, ranksAreUnique, saves } = setup();
    get().toggleFailNextSave();
    get().moveTask("A", "review", { after: "X" });
    await saves();
    get().moveTask("B", "review", { after: "X" });
    get().retrySave("A");
    await saves();
    expect(ranksAreUnique()).toBe(true);
    expect([...order("review")].sort().join("")).toBe("ABXY");
  });

  it("are released once nothing can return to them", async () => {
    const { get, saves } = setup();
    get().moveTask("A", "review", "top");
    expect(takenRanks(get())).toContain("a0");
    await saves();
    expect(takenRanks(get())).not.toContain("a0");
  });
});
