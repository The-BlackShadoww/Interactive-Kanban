import type { Task } from "./types";
import { addDays } from "./week";

const FINISHED_WEEKS = 5;

export interface Week {
  /** Midnight on Monday. */
  start: number;
  points: number;
  cards: number;
  /** The week that is still going on. */
  isCurrent: boolean;
}

export interface Velocity {
  /** Six weeks, oldest first. The last one is the current week. */
  weeks: Week[];
  /** Points per week over the finished weeks only, so a new week doesn't pull it down. */
  average: number;
}

/** Adds up the points of finished cards per week. `thisMonday` starts the current week. */
export function getVelocity(tasks: readonly Task[], thisMonday: number): Velocity {
  const weeks = Array.from({ length: FINISHED_WEEKS + 1 }, (_, index): Week => {
    const weeksAgo = FINISHED_WEEKS - index;
    const start = addDays(thisMonday, -7 * weeksAgo);
    const end = addDays(start, 7);
    const done = tasks.filter(
      ({ completedAt }) => completedAt !== null && completedAt >= start && completedAt < end,
    );
    return {
      start,
      points: done.reduce((sum, task) => sum + task.points, 0),
      cards: done.length,
      isCurrent: weeksAgo === 0,
    };
  });

  const finished = weeks.filter((week) => !week.isCurrent);
  return {
    weeks,
    average: finished.reduce((sum, week) => sum + week.points, 0) / finished.length,
  };
}
