import type { Task } from "./types";

export const SAVE_DELAY_MS = 600;

export interface BoardApi {
  saveTask(task: Task, options: { shouldFail: boolean }): Promise<void>;
}

/** Stands in for a server: every save takes 600ms, and fails only when told to. */
export const mockApi: BoardApi = {
  saveTask(task, { shouldFail }) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (shouldFail) reject(new Error(`Mock API refused to save ${task.id}`));
        else resolve();
      }, SAVE_DELAY_MS);
    });
  },
};
