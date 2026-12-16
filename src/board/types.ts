export const COLUMN_IDS = ["backlog", "in-progress", "review", "done"] as const;
export type ColumnId = (typeof COLUMN_IDS)[number];

export const COLUMN_NAMES: Record<ColumnId, string> = {
  backlog: "Backlog",
  "in-progress": "In Progress",
  review: "Review",
  done: "Done",
};

export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const PRIORITY_NAMES: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const ASSIGNEE_IDS = ["amara", "daniel", "hana", "lucas", "priya", "tomas"] as const;
export type AssigneeId = (typeof ASSIGNEE_IDS)[number];

export const ASSIGNEES: Record<AssigneeId, { name: string; initials: string }> = {
  amara: { name: "Amara Okafor", initials: "AO" },
  daniel: { name: "Daniel Reyes", initials: "DR" },
  hana: { name: "Hana Sato", initials: "HS" },
  lucas: { name: "Lucas Meyer", initials: "LM" },
  priya: { name: "Priya Nair", initials: "PN" },
  tomas: { name: "Tomás Silva", initials: "TS" },
};

export type TaskId = string;

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export type ActivityEvent =
  | { type: "created" }
  | { type: "moved"; from: ColumnId; to: ColumnId }
  | { type: "renamed"; from: string; to: string }
  | { type: "subtask"; title: string; done: boolean };

export interface Activity {
  id: string;
  at: number;
  by: AssigneeId | "you";
  event: ActivityEvent;
}

interface TaskFields {
  id: TaskId;
  title: string;
  description: string;
  priority: Priority;
  assignee: AssigneeId;
  points: number;
  subtasks: readonly Subtask[];
  /** Oldest first. */
  activity: readonly Activity[];
  /** Fractional index, unique across the whole board. Sort by plain character order. */
  rank: string;
}

/** The type only allows a completion time on cards in Done. */
export type Task = TaskFields &
  (
    | { column: "done"; completedAt: number }
    | { column: Exclude<ColumnId, "done">; completedAt: null }
  );

export type TaskMap = Readonly<Record<TaskId, Task>>;

/** Where a card lands in its new column: next to another card, or first. */
export type DropPosition = { before: TaskId } | { after: TaskId } | "top";
