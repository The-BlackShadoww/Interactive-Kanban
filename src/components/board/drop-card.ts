import { placeOf, positionForSlot, type Columns, type Move } from "@/board/slots";
import { boardStore } from "@/hooks/use-board";

/** Saves a finished move. Returns false when the card is still where it was. */
export function dropCard(columns: Columns, { id, column, slot }: Move): boolean {
  const from = placeOf(columns, id);
  if (!from || (from.column === column && from.slot === slot)) return false;

  const shown = columns[column].filter((card) => card.id !== id).map((card) => card.id);
  boardStore.getState().moveTask(id, column, positionForSlot(shown, slot));
  return true;
}
