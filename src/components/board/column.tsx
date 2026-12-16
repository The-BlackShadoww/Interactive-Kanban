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
  /** The cards in the order they are shown. A moving card is already in its new place. */
  cards: readonly Task[];
  /** How many cards match the filters, not counting a card that is just passing over. */
  matching: number;
  /** How many cards the column holds, including those the filters hide. */
  total: number;
  /** The card under the pointer. Its new place is drawn as an open slot. */
  dragged: Task | null;
  /** Where the dragged card came from, if that was this column. */
  originSlot: number | null;
  liftedId: TaskId | null;
  tabStopId: TaskId | null;
  heldId: TaskId | null;
  returningIds: readonly TaskId[];
}

export const Column = memo(function Column({
  column,
  cards,
  matching,
  total,
  dragged,
  originSlot,
  liftedId,
  tabStopId,
  heldId,
  returningIds,
}: ColumnProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const { setNodeRef } = useDroppable({ id: column });

  const isVirtual = Math.max(cards.length, matching) > VIRTUAL_ABOVE;
  // The warning is about React Compiler, which this project does not use.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: cards.length,
    enabled: isVirtual,
    getScrollElement: () => scroller.current,
    estimateSize: () => CARD_HEIGHT,
    gap: CARD_GAP,
    overscan: 6,
  });
  const slots = new Set(
    isVirtual ? virtualizer.getVirtualItems().map(({ index }) => index) : cards.keys(),
  );
  // The card that Tab reaches has to exist even when it is scrolled out of sight.
  const tabStopSlot = cards.findIndex((card) => card.id === tabStopId);
  if (tabStopSlot !== -1) slots.add(tabStopSlot);

  const renderCard = (task: Task, slot: number, isDragged: boolean) => (
    <BoardCard
      key={task.id}
      task={task}
      slot={slot}
      count={cards.length}
      isTabStop={task.id === tabStopId}
      isLifted={task.id === liftedId}
      isDragged={isDragged}
      isHeld={task.id === heldId}
      isReturning={returningIds.includes(task.id)}
    />
  );
  const items = [...slots]
    .sort((a, b) => a - b)
    .map((slot) => {
      const task = cards[slot];
      if (!task) return null;
      if (task.id === dragged?.id) return <DropSlot key="drop-slot" slot={slot} />;
      return renderCard(task, slot, false);
    });
  // The dragged card keeps its element and its old slot, even out of sight, because a touch
  // belongs to the element it started on. It has to be in the same list for React to keep it.
  if (dragged && originSlot !== null) items.push(renderCard(dragged, originSlot, true));

  return (
    <div className={COLUMN_LAYOUT}>
      <h2 id={`${column}-heading`} className={COLUMN_HEADING}>
        {COLUMN_NAMES[column]}
        <span className="rounded-md bg-text/8 px-1.5 py-0.5 text-xs font-medium text-muted tabular-nums">
          {matching === total ? total : `${matching} of ${total}`}
          <span className="sr-only"> cards</span>
        </span>
      </h2>
      {/* Browsers add scrolling areas to the Tab order, which would give each column a stop. */}
      <div
        ref={scroller}
        data-list={column}
        tabIndex={-1}
        className={`${CARD_LIST} relative overflow-y-auto overscroll-y-contain short:overscroll-y-auto`}
      >
        {cards.length === 0 && (
          <p className="absolute inset-x-0 top-8 text-center text-sm text-muted">
            {total === 0 ? "No cards" : "No matching cards"}
          </p>
        )}
        <ul
          ref={setNodeRef}
          role="listbox"
          aria-labelledby={`${column}-heading`}
          className="relative min-h-full"
          style={{ height: Math.max(cards.length * SLOT_HEIGHT - CARD_GAP, 0) }}
        >
          {items}
        </ul>
      </div>
    </div>
  );
});

function DropSlot({ slot }: { slot: number }) {
  return (
    <li
      aria-hidden
      data-drop-slot
      style={{ transform: `translateY(${slot * SLOT_HEIGHT}px)` }}
      className="absolute inset-x-0 top-0 h-card rounded-xl border-2 border-dashed border-accent bg-accent/10"
    />
  );
}
