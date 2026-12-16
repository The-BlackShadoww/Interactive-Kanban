import { byRank } from "./rank";
import { COLUMN_IDS, type ColumnId, type DropPosition, type Task, type TaskId } from "./types";

/** 1 at the browser's normal font size. Cards grow along with a larger one, so their text fits. */
const TEXT_SCALE =
  typeof document === "undefined"
    ? 1
    : parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;

/** Every card has the same height, so its place on screen follows from its number in the list. */
export const CARD_HEIGHT = 124 * TEXT_SCALE;
export const CARD_GAP = 8;
/** From the top of one card to the top of the next. */
export const SLOT_HEIGHT = CARD_HEIGHT + CARD_GAP;

/** The cards on screen, per column and in board order. */
export type Columns = Readonly<Record<ColumnId, readonly Task[]>>;

export interface Place {
  column: ColumnId;
  slot: number;
}

/** A card that is being moved, and where it would land right now. */
export interface Move extends Place {
  id: TaskId;
}

export function groupByColumn(cards: readonly Task[]): Columns {
  const inOrder = [...cards].sort(byRank);
  const entries = COLUMN_IDS.map((id) => [id, inOrder.filter((card) => card.column === id)]);
  return Object.fromEntries(entries) as Record<ColumnId, Task[]>;
}

export function placeOf(columns: Columns, id: TaskId): Place | null {
  for (const column of COLUMN_IDS) {
    const slot = columns[column].findIndex((card) => card.id === id);
    if (slot !== -1) return { column, slot };
  }
  return null;
}

/** The columns as they would look if the moving card landed now. */
export function withMove(columns: Columns, { id, column, slot }: Move): Columns {
  const from = placeOf(columns, id);
  const card = from && columns[from.column][from.slot];
  if (!from || !card) return columns;

  const rest = {
    ...columns,
    [from.column]: columns[from.column].filter((other) => other !== card),
  };
  return { ...rest, [column]: rest[column].toSpliced(slot, 0, card) };
}

/**
 * The slot a dragged card is closest to. `offset` is the distance from the top of the
 * list to the top of the card, and `others` is how many other cards the list holds.
 */
export function slotAt(offset: number, others: number): number {
  return Math.min(Math.max(Math.round(offset / SLOT_HEIGHT), 0), others);
}

/**
 * Turns a slot among the cards on screen into a position on the whole board. `shown` must
 * not contain the moving card. Filters can hide cards around the slot, so the moving card
 * goes directly after the visible card above it, or before the first visible one.
 */
export function positionForSlot(shown: readonly TaskId[], slot: number): DropPosition {
  const above = shown[slot - 1];
  if (above !== undefined) return { after: above };
  const first = shown[0];
  return first === undefined ? "top" : { before: first };
}
