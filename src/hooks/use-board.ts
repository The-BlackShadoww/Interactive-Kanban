import { useStore } from "zustand";
import { createSeedTasks } from "@/board/seed";
import { createBoardStore, type BoardState } from "@/board/store";

/** The one board of this page load. Only imported by code that runs in the browser. */
export const boardStore = createBoardStore({ tasks: createSeedTasks(Date.now()) });

export function useBoard<T>(selector: (state: BoardState) => T): T {
  return useStore(boardStore, selector);
}
