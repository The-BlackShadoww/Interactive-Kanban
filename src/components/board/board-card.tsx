import { useDraggable } from "@dnd-kit/core";
import { memo } from "react";
import { SLOT_HEIGHT } from "@/board/slots";
import type { Task, TaskId } from "@/board/types";
import { CardFace } from "./card-face";

interface BoardCardProps {
  task: Task;
  slot: number;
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
  isDragged,
  isHeld,
  isReturning,
}: BoardCardProps) {
  const { setNodeRef, listeners } = useDraggable({ id: task.id });

  return (
    <li
      style={{ transform: `translateY(${slot * SLOT_HEIGHT}px)` }}
      className={[
        "absolute inset-x-0 top-0",
        isHeld
          ? ""
          : "group-data-moving/board:transition-transform group-data-moving/board:duration-200",
        isDragged ? "opacity-0" : "",
        isReturning ? "invisible" : "",
      ].join(" ")}
    >
      <div
        ref={setNodeRef}
        {...listeners}
        data-card={task.id}
        className="cursor-grab touch-manipulation rounded-xl shadow-xs select-none [-webkit-touch-callout:none] hover:ring-1 hover:ring-control"
      >
        <CardFace task={task} />
      </div>
    </li>
  );
});

export function findCard(id: TaskId): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-card="${id}"]`);
}
