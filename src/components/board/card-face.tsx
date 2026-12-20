import { memo } from "react";
import { PRIORITY_NAMES, type Task } from "@/board/types";
import { Avatar, PRIORITY_COLORS, PRIORITY_ICONS } from "../task-badges";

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
      className="flex h-card flex-col rounded-lg border border-line bg-surface p-3 text-sm"
    >
      <div className="flex items-center justify-between text-xs text-muted">
        <span className={`flex items-center gap-1 ${PRIORITY_COLORS[task.priority]}`}>
          <Icon aria-hidden className="size-3.5" />
          {PRIORITY_NAMES[task.priority]}
        </span>
        <span className="tabular-nums">{task.points} pt</span>
      </div>
      <p className="mt-1.5 line-clamp-2 leading-5 font-medium">{task.title}</p>
      <div className="mt-auto flex items-center gap-2 text-xs text-muted">
        {total > 0 && (
          <>
            <span className="h-1 w-16 overflow-hidden rounded-full bg-text/10">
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
        <span className="ml-auto flex">
          <Avatar assignee={task.assignee} />
        </span>
      </div>
    </div>
  );
});
