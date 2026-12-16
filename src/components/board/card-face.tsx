import { memo } from "react";
import { PRIORITY_NAMES, type Priority, type Task } from "@/board/types";
import { Avatar, PRIORITY_ICONS } from "../task-badges";

const PRIORITY_COLORS: Record<Priority, string> = {
  low: "text-muted",
  medium: "text-text",
  high: "text-accent",
  urgent: "text-danger",
};

/**
 * What a card looks like: on the board, under the pointer and while it flies back.
 * Hidden from screen readers, which get the same facts from the card's label instead.
 */
export const CardFace = memo(function CardFace({ task }: { task: Task }) {
  const Icon = PRIORITY_ICONS[task.priority];
  const total = task.subtasks.length;
  const done = task.subtasks.filter((subtask) => subtask.done).length;

  return (
    <div
      aria-hidden
      className="flex h-[124px] flex-col rounded-xl border border-line bg-surface p-3 text-sm"
    >
      <p
        className={`flex items-center gap-1 text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}
      >
        <Icon aria-hidden className="size-3.5" />
        {PRIORITY_NAMES[task.priority]}
      </p>
      <p className="mt-1 line-clamp-2 leading-5 font-medium">{task.title}</p>
      <div className="mt-auto flex items-center gap-2 text-xs text-muted">
        <Avatar assignee={task.assignee} />
        {total > 0 && (
          <>
            <span className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-text/10">
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${(done / total) * 100}%` }}
              />
            </span>
            <span className="tabular-nums">
              {done}/{total}
            </span>
          </>
        )}
        <span className="ml-auto rounded-md bg-text/8 px-1.5 py-0.5 font-medium text-text tabular-nums">
          {task.points} pt
        </span>
      </div>
    </div>
  );
});
