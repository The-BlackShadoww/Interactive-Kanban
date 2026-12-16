import type { Place } from "./slots";
import { COLUMN_IDS, type ColumnId } from "./types";

export type Direction = "up" | "down" | "left" | "right" | "first" | "last";

/**
 * One key press on the board. `slots` is how many places each column offers: its cards when
 * choosing a card, or one more than that when moving one. Columns without any are skipped.
 * Sideways, `levelWith` gives the slot that sits at the same height on screen, because every
 * column scrolls on its own.
 */
export function step(
  slots: Readonly<Record<ColumnId, number>>,
  from: Place,
  direction: Direction,
  levelWith: (column: ColumnId) => number,
): Place {
  const within = (column: ColumnId, slot: number): Place => ({
    column,
    slot: Math.max(0, Math.min(slot, slots[column] - 1)),
  });

  switch (direction) {
    case "up":
      return within(from.column, from.slot - 1);
    case "down":
      return within(from.column, from.slot + 1);
    case "first":
      return within(from.column, 0);
    case "last":
      return within(from.column, slots[from.column] - 1);
    case "left":
    case "right": {
      const start = COLUMN_IDS.indexOf(from.column);
      const candidates =
        direction === "left" ? COLUMN_IDS.slice(0, start).reverse() : COLUMN_IDS.slice(start + 1);
      const next = candidates.find((column) => slots[column] > 0);
      return next ? within(next, levelWith(next)) : from;
    }
  }
}
