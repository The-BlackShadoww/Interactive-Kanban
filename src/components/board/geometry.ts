/** Where cards are on screen. Columns and cards are found by the data attributes they carry. */

import { CARD_HEIGHT, SLOT_HEIGHT, slotAt, type Place } from "@/board/slots";
import type { ColumnId, TaskId } from "@/board/types";

/** Keeps the focus ring of a card clear of the edge it was scrolled to. */
const REVEAL_MARGIN = 6;

export function findCard(id: TaskId): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-card="${id}"]`);
}

/** The ID of the card that contains this element, if any. */
export function cardIdOf(target: EventTarget | null): TaskId | null {
  const card = target instanceof Element ? target.closest<HTMLElement>("[data-card]") : null;
  return card?.dataset.card ?? null;
}

/** The scrolling part of a column, and the list of cards inside it. */
function findList(column: ColumnId) {
  const view = document.querySelector<HTMLElement>(`[data-list="${column}"]`);
  const cards = view?.querySelector("ul");
  return view && cards ? { view, cards } : null;
}

export interface SlotOnScreen {
  left: number;
  top: number;
  /** The visible part of the column. The slot may be above or below it. */
  viewTop: number;
  viewBottom: number;
}

/**
 * Where a slot is on screen. This is worked out from its number instead of measured on the
 * card, because the card may still be sliding there, or may not be drawn at all.
 */
export function slotOnScreen({ column, slot }: Place): SlotOnScreen | null {
  const list = findList(column);
  if (!list) return null;
  const view = list.view.getBoundingClientRect();
  const { left, top } = list.cards.getBoundingClientRect();
  return { left, top: top + slot * SLOT_HEIGHT, viewTop: view.top, viewBottom: view.bottom };
}

/**
 * How far down the screen a slot is. One that is scrolled out of sight counts as being at
 * the edge where it disappeared.
 */
export function heightOf(place: Place): number {
  const slot = slotOnScreen(place);
  if (!slot) return 0;
  return Math.min(Math.max(slot.top, slot.viewTop), slot.viewBottom - CARD_HEIGHT);
}

/** The slot in a column that is closest to a height on screen. */
export function slotAtHeight(column: ColumnId, height: number): number {
  const first = slotOnScreen({ column, slot: 0 });
  return first ? slotAt(height - first.top, Infinity) : 0;
}

/** Scrolls the board and the column just far enough to show a slot. */
export function revealSlot(place: Place) {
  const list = findList(place.column);
  if (!list) return;
  list.view.parentElement?.scrollIntoView({ block: "nearest", inline: "nearest" });

  const slot = slotOnScreen(place);
  if (!slot) return;
  const above = slot.viewTop - (slot.top - REVEAL_MARGIN);
  const below = slot.top + CARD_HEIGHT + REVEAL_MARGIN - slot.viewBottom;
  if (above > 0) list.view.scrollTop -= above;
  else if (below > 0) list.view.scrollTop += below;
}
