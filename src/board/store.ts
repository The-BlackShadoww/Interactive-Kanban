import { createStore } from "zustand/vanilla";
import {
  gapAt,
  neighbourOf,
  tasksInColumn,
  withPlace,
  withSubtaskToggled,
  withTitle,
} from "./changes";
import { mockApi, type BoardApi } from "./mock-api";
import { uniqueRankBetween } from "./rank";
import type { ColumnId, DropPosition, Task, TaskId, TaskMap } from "./types";

export interface BoardState {
  /** What the board shows, including changes that are still being saved. */
  tasks: TaskMap;
  /** The last version of each card that the API accepted. */
  saved: TaskMap;
  /** Versions waiting to be saved, per card. The first one is on its way to the API. */
  queues: Readonly<Record<TaskId, readonly Task[]>>;
  /** The version Retry would send, for each card whose save failed. */
  failures: TaskMap;
  failNextSave: boolean;

  moveTask(id: TaskId, column: ColumnId, position: DropPosition): void;
  renameTask(id: TaskId, title: string): void;
  toggleSubtask(id: TaskId, subtaskId: string): void;
  retrySave(id: TaskId): void;
  dismissFailure(id: TaskId): void;
  toggleFailNextSave(): void;
}

interface BoardOptions {
  tasks: readonly Task[];
  api?: BoardApi;
  now?: () => number;
}

export function createBoardStore({ tasks, api = mockApi, now = Date.now }: BoardOptions) {
  const initial: TaskMap = Object.fromEntries(tasks.map((task) => [task.id, task]));
  /** Cards whose queue is being worked through, so each queue has one worker at most. */
  const saving = new Set<TaskId>();

  return createStore<BoardState>()((set, get) => {
    /** Shows a change at once and queues it for saving. */
    function change(id: TaskId, next: Task) {
      set((state) => ({
        tasks: { ...state.tasks, [id]: next },
        queues: { ...state.queues, [id]: [...(state.queues[id] ?? []), next] },
        // A newer change replaces the failed one, so its Retry must not come back later.
        failures: without(state.failures, id),
      }));
      if (!saving.has(id)) void saveQueue(id);
    }

    /** Saves one card's changes in order. Other cards have their own queue. */
    async function saveQueue(id: TaskId) {
      saving.add(id);
      for (let next = get().queues[id]?.[0]; next; next = get().queues[id]?.[0]) {
        const shouldFail = get().failNextSave;
        if (shouldFail) set({ failNextSave: false });

        const isAccepted = await api.saveTask(next, { shouldFail }).then(
          () => true,
          () => false,
        );
        if (isAccepted) confirm(id, next);
        else undo(id);
      }
      saving.delete(id);
    }

    function confirm(id: TaskId, accepted: Task) {
      set((state) => {
        const waiting = state.queues[id]?.slice(1) ?? [];
        return {
          saved: { ...state.saved, [id]: accepted },
          queues: waiting.length ? { ...state.queues, [id]: waiting } : without(state.queues, id),
        };
      });
    }

    /** Returns one card to its last save. Retry keeps every change that was lost. */
    function undo(id: TaskId) {
      set((state) => {
        const attempted = state.tasks[id];
        const lastSave = state.saved[id];
        if (!attempted || !lastSave) return state;
        return {
          tasks: { ...state.tasks, [id]: lastSave },
          queues: without(state.queues, id),
          failures: { ...state.failures, [id]: attempted },
        };
      });
    }

    return {
      tasks: initial,
      saved: initial,
      queues: {},
      failures: {},
      failNextSave: false,

      moveTask(id, column, position) {
        const state = get();
        const task = state.tasks[id];
        if (!task || neighbourOf(position) === id) return;

        const others = tasksInColumn(state.tasks, column).filter((card) => card.id !== id);
        const { above, below } = gapAt(others, position);
        const isAlreadyThere =
          task.column === column &&
          (above === null || above < task.rank) &&
          (below === null || task.rank < below);
        if (isAlreadyThere) return;

        const rank = uniqueRankBetween(above, below, takenRanks(state));
        change(id, withPlace(task, column, rank, now()));
      },

      renameTask(id, title) {
        const task = get().tasks[id];
        const trimmed = title.trim();
        if (!task || !trimmed || trimmed === task.title) return;
        change(id, withTitle(task, trimmed, now()));
      },

      toggleSubtask(id, subtaskId) {
        const task = get().tasks[id];
        if (!task) return;
        const next = withSubtaskToggled(task, subtaskId, now());
        if (next !== task) change(id, next);
      },

      retrySave(id) {
        const attempted = get().failures[id];
        if (attempted) change(id, attempted);
      },

      dismissFailure(id) {
        set((state) => ({ failures: without(state.failures, id) }));
      },

      toggleFailNextSave() {
        set((state) => ({ failNextSave: !state.failNextSave }));
      },
    };
  });
}

/**
 * Every rank a card holds now or could still return to: its last save, a version on
 * its way to the API, or the version that Retry would bring back.
 */
export function takenRanks({
  tasks,
  saved,
  queues,
  failures,
}: Pick<BoardState, "tasks" | "saved" | "queues" | "failures">): Set<string> {
  const versions = [tasks, saved, failures, ...Object.values(queues)].flatMap((group) =>
    Object.values(group),
  );
  return new Set(versions.map((task) => task.rank));
}

function without<T>(record: Readonly<Record<string, T>>, key: string): Readonly<Record<string, T>> {
  if (!(key in record)) return record;
  return Object.fromEntries(Object.entries(record).filter(([other]) => other !== key));
}
