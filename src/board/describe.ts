import type { Columns, Place } from "./slots";
import { ASSIGNEES, COLUMN_NAMES, PRIORITY_NAMES, type Task } from "./types";

/** What a screen reader says for a card. The title comes first, so cards are quick to skim. */
export function describeCard(task: Task): string {
  const done = task.subtasks.filter((subtask) => subtask.done).length;
  return [
    task.title,
    `${PRIORITY_NAMES[task.priority]} priority`,
    ASSIGNEES[task.assignee].name,
    task.subtasks.length > 0 && `${done} of ${task.subtasks.length} subtasks done`,
    task.points === 1 ? "1 point" : `${task.points} points`,
  ]
    .filter(Boolean)
    .join(", ");
}

/** For example "Review, position 2 of 9". */
export function describePlace(columns: Columns, { column, slot }: Place): string {
  return `${COLUMN_NAMES[column]}, position ${slot + 1} of ${columns[column].length}`;
}
