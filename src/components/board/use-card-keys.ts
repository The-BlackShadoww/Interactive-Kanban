import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { describePlace } from "@/board/describe";
import { step, type Direction } from "@/board/navigation";
import { placeOf, withMove, type Columns, type Move, type Place } from "@/board/slots";
import { COLUMN_IDS, type ColumnId, type TaskId } from "@/board/types";
import { boardStore } from "@/hooks/use-board";
import { focusCard, rememberCard, useCardFocus } from "@/hooks/use-card-focus";
import { useOpenCard } from "@/hooks/use-open-card";
import { dropCard } from "./drop-card";
import { cardIdOf, findCard, heightOf, revealSlot, slotAtHeight } from "./geometry";

const DIRECTIONS: Readonly<Record<string, Direction>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Home: "first",
  End: "last",
};

/**
 * Keyboard control of the board, without dnd-kit. Only one card can be reached with Tab, and
 * the arrow keys move from there. A lifted card takes focus along to each new place.
 */
export function useCardKeys(columns: Columns) {
  const { openCard } = useOpenCard();
  const { id: rememberedId, request } = useCardFocus();
  const [lift, setLift] = useState<Move | null>(null);
  const [message, setMessage] = useState({ text: "", count: 0 });

  const shown = useMemo(() => (lift ? withMove(columns, lift) : columns), [columns, lift]);
  const isOnBoard = rememberedId !== null && placeOf(shown, rememberedId) !== null;
  const tabStopId = isOnBoard
    ? rememberedId
    : (COLUMN_IDS.flatMap((column) => columns[column])[0]?.id ?? null);

  // Focus moves after the card has been drawn in its new place, but before the browser paints.
  const handledRequest = useRef(request);
  useLayoutEffect(() => {
    if (request === handledRequest.current) return;
    handledRequest.current = request;
    const place = rememberedId !== null && placeOf(shown, rememberedId);
    if (!place) return;
    revealSlot(place);
    findCard(rememberedId)?.focus({ preventScroll: true });
  }, [request, rememberedId, shown]);

  // A failed save moves the card back, which would drop focus if the card had it. The store
  // tells its listeners before React redraws, so the card can still be asked.
  useEffect(
    () =>
      boardStore.subscribe((state, previous) => {
        const focusedId = cardIdOf(document.activeElement);
        if (!focusedId || state.failures === previous.failures) return;
        if (focusedId in state.failures && !(focusedId in previous.failures)) focusCard(focusedId);
      }),
    [],
  );

  /** Counting makes sure that the same words are read out again when they are repeated. */
  const announce = (text: string) => setMessage(({ count }) => ({ text, count: count + 1 }));
  const titleOf = (id: TaskId) => `“${boardStore.getState().tasks[id]?.title ?? id}”`;

  // Columns scroll on their own, so going sideways aims for a height on screen. Keeping that
  // height until the next move up or down means that Right and then Left comes back.
  const aim = useRef<(Place & { height: number }) | null>(null);
  function next(slots: Record<ColumnId, number>, from: Place, direction: Direction): Place {
    const last = aim.current;
    const isSameRun = last?.column === from.column && last.slot === from.slot;
    const height = isSameRun ? last.height : heightOf(from);
    const to = step(slots, from, direction, (column) => slotAtHeight(column, height));
    aim.current = direction === "left" || direction === "right" ? { ...to, height } : null;
    return to;
  }

  function choose(id: TaskId, direction: Direction) {
    const from = placeOf(columns, id);
    if (!from) return;
    const to = next(countSlots(columns, 0), from, direction);
    const card = columns[to.column][to.slot];
    if (card) focusCard(card.id);
  }

  function pickUp(id: TaskId) {
    const place = placeOf(columns, id);
    if (!place) return;
    setLift({ id, ...place });
    announce(
      `Picked up ${titleOf(id)}. ${describePlace(columns, place)}. ` +
        "Use the arrow keys to move it, Space to drop it, or Escape to cancel.",
    );
  }

  function carry(move: Move, direction: Direction) {
    const slots = countSlots(withoutCard(columns, move.id), 1);
    const moved = { id: move.id, ...next(slots, move, direction) };
    setLift(moved);
    focusCard(move.id);
    announce(`${describePlace(withMove(columns, moved), moved)}.`);
  }

  function putDown(move: Move) {
    const hasMoved = dropCard(columns, move);
    setLift(null);
    announce(
      hasMoved
        ? `Dropped ${titleOf(move.id)}. ${describePlace(shown, move)}.`
        : `Dropped ${titleOf(move.id)} where it was.`,
    );
  }

  function cancel(move: Move, returnsFocus: boolean) {
    const place = placeOf(columns, move.id);
    setLift(null);
    if (returnsFocus) focusCard(move.id);
    announce(
      `Move cancelled. ${titleOf(move.id)} is back` +
        (place ? ` in ${describePlace(columns, place)}.` : "."),
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const id = cardIdOf(event.target);
    if (!id || event.altKey || event.ctrlKey || event.metaKey) return;

    const direction = DIRECTIONS[event.key];
    const isHandled =
      direction !== undefined ||
      event.key === " " ||
      event.key === "Enter" ||
      (event.key === "Escape" && lift !== null);
    if (!isHandled) return;
    event.preventDefault();

    if (direction) {
      if (lift) carry(lift, direction);
      else choose(id, direction);
    } else if (event.key === "Escape") {
      if (lift) cancel(lift, true);
    } else if (!event.repeat) {
      if (event.key === " ") {
        if (lift) putDown(lift);
        else pickUp(id);
      } else if (lift) {
        announce("Drop the card with Space before you open it.");
      } else {
        openCard(id);
      }
    }
  }

  /** dnd-kit swallows the click that ends a drag, so this is always a plain click. */
  function onClick(event: MouseEvent<HTMLElement>) {
    const id = cardIdOf(event.target);
    if (id && !lift) openCard(id);
  }

  function onFocus(event: FocusEvent<HTMLElement>) {
    const id = cardIdOf(event.target);
    if (id) rememberCard(id);
  }

  /** A lifted card that loses focus goes back, so that it never stays in the air unattended. */
  function onBlur(event: FocusEvent<HTMLElement>) {
    if (!lift) return;
    const hasLeftWindow = event.relatedTarget === null && !document.hasFocus();
    if (!hasLeftWindow && cardIdOf(event.relatedTarget) !== lift.id) cancel(lift, false);
  }

  return {
    lift,
    shown,
    tabStopId,
    message,
    cancelLift: () => setLift(null),
    boardProps: { onKeyDown, onClick, onFocus, onBlur },
  };
}

function withoutCard(columns: Columns, id: TaskId): Columns {
  return mapColumns((column) => columns[column].filter((card) => card.id !== id));
}

/** How many places each column offers. A moving card can also go after the last one. */
function countSlots(columns: Columns, extra: 0 | 1) {
  return mapColumns((column) => columns[column].length + extra);
}

function mapColumns<T>(valueFor: (column: ColumnId) => T): Record<ColumnId, T> {
  return Object.fromEntries(COLUMN_IDS.map((column) => [column, valueFor(column)])) as Record<
    ColumnId,
    T
  >;
}
