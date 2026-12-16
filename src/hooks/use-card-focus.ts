import { createStore, useStore } from "zustand";
import type { TaskId } from "@/board/types";

interface CardFocus {
  /** The card the Tab key comes back to. */
  id: TaskId | null;
  /** Goes up by one each time focus should move to that card. */
  request: number;
}

const cardFocus = createStore<CardFocus>()(() => ({ id: null, request: 0 }));

export function useCardFocus(): CardFocus {
  return useStore(cardFocus);
}

/** Moves keyboard focus to a card and scrolls it into view, wherever on the board it is. */
export function focusCard(id: TaskId) {
  cardFocus.setState(({ request }) => ({ id, request: request + 1 }));
}

/** Notes that a card received focus in some other way, such as a click. */
export function rememberCard(id: TaskId) {
  cardFocus.setState({ id });
}
