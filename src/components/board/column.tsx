import { useDroppable } from "@dnd-kit/core";
import { useVirtualizer } from "@tanstack/react-virtual";
import { memo, useRef } from "react";
import { CARD_GAP, CARD_HEIGHT, SLOT_HEIGHT } from "@/board/slots";
import { COLUMN_NAMES, type ColumnId, type Task, type TaskId } from "@/board/types";
import { BoardCard } from "./board-card";
import { CARD_LIST, COLUMN_HEADING, COLUMN_LAYOUT } from "./layout";

/** Above this many cards, only the ones near the visible part are drawn. */
const VIRTUAL_ABOVE = 50;

interface ColumnProps {
  column: ColumnId;
  /** The cards that match the filters, in board order. */
  cards: readonly Task[];
  /** All cards in the column, including those the filters hide. */
  total: number;
  /** The card being dragged, if it belongs to this column. */
  draggedId: TaskId | null;
  /** The open slot for the dragged card, while it is over this column. */
  dropSlot: number | null;
  heldId: TaskId | null;
  returningIds: readonly TaskId[];
}

export const Column = memo(function Column({
  column,
  cards,
  total,
  draggedId,
  dropSlot,
  heldId,
  returningIds,
}: ColumnProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const { setNodeRef } = useDroppable({ id: column });

  const resting = draggedId === null ? cards : cards.filter((card) => card.id !== draggedId);
  const slotCount = resting.length + (dropSlot === null ? 0 : 1);
  const isVirtual = cards.length > VIRTUAL_ABOVE;
  // The warning is about React Compiler, which this project does not use.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: slotCount,
    enabled: isVirtual,
    getScrollElement: () => scroller.current,
    estimateSize: () => CARD_HEIGHT,
    gap: CARD_GAP,
    overscan: 6,
  });
  const slots = isVirtual
    ? virtualizer.getVirtualItems().map((item) => item.index)
    : Array.from({ length: slotCount }, (_, slot) => slot);

  const renderCard = (task: Task, slot: number) => (
    <BoardCard
      key={task.id}
      task={task}
      slot={slot}
      isDragged={task.id === draggedId}
      isHeld={task.id === heldId}
      isReturning={returningIds.includes(task.id)}
    />
  );
  const items = slots.map((slot) => {
    if (slot === dropSlot) return <DropSlot key="drop-slot" slot={slot} />;
    const task = resting[dropSlot !== null && slot > dropSlot ? slot - 1 : slot];
    return task && renderCard(task, slot);
  });

  // The dragged card keeps its element and its old slot, even out of sight, because a touch
  // belongs to the element it started on. It has to be in the same list for React to keep it.
  const draggedSlot = cards.findIndex((card) => card.id === draggedId);
  const dragged = cards[draggedSlot];
  if (dragged) items.push(renderCard(dragged, draggedSlot));

  return (
    <section aria-labelledby={`${column}-heading`} className={COLUMN_LAYOUT}>
      <h2 id={`${column}-heading`} className={COLUMN_HEADING}>
        {COLUMN_NAMES[column]}
        <span className="rounded-md bg-text/8 px-1.5 py-0.5 text-xs font-medium text-muted tabular-nums">
          {cards.length === total ? total : `${cards.length} of ${total}`}
          <span className="sr-only"> cards</span>
        </span>
      </h2>
      <div
        ref={scroller}
        data-list={column}
        className={`${CARD_LIST} overflow-y-auto overscroll-y-contain short:overscroll-y-auto`}
      >
        <ul
          ref={setNodeRef}
          className="relative min-h-full"
          style={{ height: Math.max(slotCount * SLOT_HEIGHT - CARD_GAP, 0) }}
        >
          {items}
          {slotCount === 0 && (
            <li className="pt-8 text-center text-sm text-muted">
              {total === 0 ? "No cards" : "No matching cards"}
            </li>
          )}
        </ul>
      </div>
    </section>
  );
});

function DropSlot({ slot }: { slot: number }) {
  return (
    <li
      aria-hidden
      style={{ transform: `translateY(${slot * SLOT_HEIGHT}px)` }}
      className="absolute inset-x-0 top-0 h-[124px] rounded-xl border-2 border-dashed border-accent bg-accent/10"
    />
  );
}

export function findList(column: ColumnId): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-list="${column}"]`);
}
