import { useDraggable } from "@dnd-kit/core";
import { memo } from "react";
import { describeCard } from "@/board/describe";
import { SLOT_HEIGHT } from "@/board/slots";
import type { Task } from "@/board/types";
import { CardFace } from "./card-face";

interface BoardCardProps {
  task: Task;
  slot: number;
  /** How many cards the column shows. Screen readers can't count cards that aren't drawn. */
  count: number;
  /** The one card that the Tab key reaches. */
  isTabStop: boolean;
  /** Picked up with the keyboard. */
  isLifted: boolean;
  /** Follows the pointer as an overlay, so this copy only keeps the drag alive. */
  isDragged: boolean;
  /** The last card that was dragged. It must not slide, because the drop animation moves it. */
  isHeld: boolean;
  /** Flying back after a failed save. The real card shows up when that is over. */
  isReturning: boolean;
}

/**
 * One card in a column. The list item is moved into place instead of the card itself,
 * because dnd-kit ignores a card's own transform when it measures it.
 */
export const BoardCard = memo(function BoardCard({
  task,
  slot,
  count,
  isTabStop,
  isLifted,
  isDragged,
  isHeld,
  isReturning,
}: BoardCardProps) {
  const { setNodeRef, listeners } = useDraggable({ id: task.id });

  return (
    <li
      role="presentation"
      style={{ transform: `translateY(${slot * SLOT_HEIGHT}px)` }}
      className={[
        "absolute inset-x-0 top-0",
        isHeld
          ? ""
          : "group-data-moving/board:transition-transform group-data-moving/board:duration-200",
        isLifted ? "z-10" : "",
        // Only see-through, because hiding the card would take away its focus.
        isDragged || isReturning ? "pointer-events-none opacity-0" : "",
      ].join(" ")}
    >
      <div
        ref={setNodeRef}
        {...listeners}
        data-card={task.id}
        role="option"
        aria-label={describeCard(task)}
        aria-selected={isTabStop}
        aria-posinset={slot + 1}
        aria-setsize={count}
        tabIndex={isTabStop ? 0 : -1}
        className={[
          "cursor-pointer touch-manipulation rounded-xl select-none [-webkit-touch-callout:none]",
          isLifted
            ? "shadow-xl ring-2 ring-accent outline-offset-4"
            : "shadow-xs hover:ring-1 hover:ring-control",
        ].join(" ")}
      >
        <CardFace task={task} />
      </div>
    </li>
  );
});
