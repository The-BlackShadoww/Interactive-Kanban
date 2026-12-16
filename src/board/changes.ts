import { byRank } from "./rank";
import type { ActivityEvent, ColumnId, DropPosition, Task, TaskId, TaskMap } from "./types";

/** Cards of one column in board order. */
export function tasksInColumn(tasks: TaskMap, column: ColumnId): Task[] {
  return Object.values(tasks)
    .filter((task) => task.column === column)
    .sort(byRank);
}

/**
 * The ranks above and below a drop position. `cards` must be in board order and must
 * not contain the card being moved. An unknown neighbour falls back to the top.
 */
export function gapAt(
  cards: readonly Task[],
  position: DropPosition,
): { above: string | null; below: string | null } {
  const neighbour = cards.findIndex((card) => card.id === neighbourOf(position));
  let start = 0;
  if (neighbour !== -1) {
    start = position !== "top" && "after" in position ? neighbour + 1 : neighbour;
  }
  return { above: cards[start - 1]?.rank ?? null, below: cards[start]?.rank ?? null };
}

/** The card a drop position is next to, or null for the top. */
export function neighbourOf(position: DropPosition): TaskId | null {
  if (position === "top") return null;
  return "before" in position ? position.before : position.after;
}

/**
 * Puts a card at a place on the board. Entering Done records when it was finished,
 * leaving Done clears that, and moving within Done keeps the original time.
 */
export function withPlace(task: Task, column: ColumnId, rank: string, now: number): Task {
  const placed: Task =
    column === "done"
      ? { ...task, column, rank, completedAt: task.completedAt ?? now }
      : { ...task, column, rank, completedAt: null };

  if (task.column === column) return placed;
  return withActivity(placed, { type: "moved", from: task.column, to: column }, now);
}

export function withTitle(task: Task, title: string, now: number): Task {
  return withActivity({ ...task, title }, { type: "renamed", from: task.title, to: title }, now);
}

export function withSubtaskToggled(task: Task, subtaskId: string, now: number): Task {
  const subtask = task.subtasks.find((item) => item.id === subtaskId);
  if (!subtask) return task;

  const done = !subtask.done;
  return withActivity(
    {
      ...task,
      subtasks: task.subtasks.map((item) => (item === subtask ? { ...item, done } : item)),
    },
    { type: "subtask", title: subtask.title, done },
    now,
  );
}

function withActivity(task: Task, event: ActivityEvent, now: number): Task {
  const id = `${task.id}-activity-${task.activity.length + 1}`;
  return { ...task, activity: [...task.activity, { id, at: now, by: "you", event }] };
}
