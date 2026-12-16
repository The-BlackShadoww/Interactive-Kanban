import { describe, expect, it } from "vitest";
import { createSeedTasks } from "./seed";
import { groupByColumn, placeOf, positionForSlot, SLOT_HEIGHT, slotAt } from "./slots";
import { createBoardStore } from "./store";
import type { Task } from "./types";

describe("slotAt", () => {
  it.each([
    ["level with the first card", 0, 0],
    ["just under half a card down", SLOT_HEIGHT * 0.49, 0],
    ["just over half a card down", SLOT_HEIGHT * 0.51, 1],
    ["level with the third card", SLOT_HEIGHT * 2, 2],
    ["above the list", -500, 0],
    ["far below the list", 99_999, 5],
  ])("finds the slot for a card %s", (_, offset, expected) => {
    expect(slotAt(offset, 5)).toBe(expected);
  });

  it("always offers the first slot of an empty column", () => {
    expect(slotAt(400, 0)).toBe(0);
  });
});

describe("positionForSlot", () => {
  it("uses the visible card above, or the first card for the top slot", () => {
    expect(positionForSlot(["A", "B"], 0)).toEqual({ before: "A" });
    expect(positionForSlot(["A", "B"], 1)).toEqual({ after: "A" });
    expect(positionForSlot(["A", "B"], 2)).toEqual({ after: "B" });
    expect(positionForSlot([], 0)).toBe("top");
  });
});

describe("placeOf", () => {
  it("finds a card's column and slot", () => {
    const columns = groupByColumn(createSeedTasks(Date.now()));
    const third = columns.review[2]!;
    expect(placeOf(columns, third.id)).toEqual({ column: "review", slot: 2 });
    expect(placeOf(columns, "missing")).toBeNull();
  });
});

describe("dropping while filters hide cards", () => {
  /** Backlog is A, (h1), B, (h2), C. The cards in brackets are hidden. Review holds (h3). */
  function setup() {
    const [sample] = createSeedTasks(Date.now());
    const card = (id: string, column: "backlog" | "review", rank: string): Task => ({
      ...sample!,
      id,
      column,
      rank,
      completedAt: null,
    });
    const store = createBoardStore({
      tasks: [
        card("A", "backlog", "a0"),
        card("h1", "backlog", "a1"),
        card("B", "backlog", "a2"),
        card("h2", "backlog", "a3"),
        card("C", "backlog", "a4"),
        card("h3", "review", "a5"),
        card("M", "review", "a6"),
      ],
      api: { saveTask: () => Promise.resolve() },
    });
    const ids = (column: "backlog" | "review") =>
      groupByColumn(Object.values(store.getState().tasks))[column].map((task) => task.id);
    return {
      store,
      ids,
      shown: (...cards: string[]) => ids("backlog").filter((id) => cards.includes(id)),
    };
  }

  it.each([
    [0, ["M", "A", "h1", "B", "h2", "C"]],
    [1, ["A", "M", "h1", "B", "h2", "C"]],
    [2, ["A", "h1", "B", "M", "h2", "C"]],
    [3, ["A", "h1", "B", "h2", "C", "M"]],
  ])("puts a card from slot %i right beside its visible neighbour", (slot, expected) => {
    const { store, ids, shown } = setup();
    store.getState().moveTask("M", "backlog", positionForSlot(shown("A", "B", "C"), slot));
    expect(ids("backlog")).toEqual(expected);
  });

  it("goes to the top of a column whose cards are all hidden", () => {
    const { store, ids } = setup();
    store.getState().moveTask("A", "review", positionForSlot([], 0));
    expect(ids("review")).toEqual(["A", "h3", "M"]);
  });
});
