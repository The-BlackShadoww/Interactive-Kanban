import { DndContext, DragOverlay } from "@dnd-kit/core";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { groupByColumn } from "@/board/slots";
import { COLUMN_IDS, type Task, type TaskMap } from "@/board/types";
import { useBoard } from "@/hooks/use-board";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { CardFace } from "./card-face";
import { Column } from "./column";
import { BOARD_LAYOUT } from "./layout";
import { ReturningCards, useReturningCards } from "./returning-cards";
import { useCardDrag, type Drag } from "./use-card-drag";

/** A little longer than the 200ms that cards take to slide into a new slot. */
const SETTLE_MS = 250;

/** `cards` are the ones that match the filters. */
export function Board({ cards }: { cards: readonly Task[] }) {
  const tasks = useBoard((state) => state.tasks);
  const columns = useMemo(() => groupByColumn(cards), [cards]);
  const all = useMemo(() => groupByColumn(Object.values(tasks)), [tasks]);

  const { drag, heldId, dndProps } = useCardDrag(columns);
  const dragged = drag ? tasks[drag.id] : undefined;
  const { flights, land } = useReturningCards(columns, drag?.id ?? null);
  const returningIds = useMemo(() => flights.map((flight) => flight.task.id), [flights]);
  const isMoving = useIsMoving(tasks, drag);
  const prefersReducedMotion = useReducedMotion();

  return (
    <DndContext {...dndProps}>
      <div
        data-moving={isMoving || undefined}
        className={`group/board ${BOARD_LAYOUT} ${drag ? "" : "max-md:snap-x max-md:snap-mandatory"}`}
      >
        {COLUMN_IDS.map((column) => (
          <Column
            key={column}
            column={column}
            cards={columns[column]}
            total={all[column].length}
            draggedId={drag && dragged?.column === column ? drag.id : null}
            dropSlot={drag?.column === column ? drag.slot : null}
            heldId={heldId}
            returningIds={returningIds}
          />
        ))}
      </div>
      {createPortal(
        <DragOverlay dropAnimation={prefersReducedMotion ? null : undefined}>
          {dragged && (
            <div className="cursor-grabbing rounded-xl shadow-xl ring-2 ring-accent">
              <CardFace task={dragged} />
            </div>
          )}
        </DragOverlay>,
        document.body,
      )}
      <ReturningCards flights={flights} onLand={land} />
    </DndContext>
  );
}

/**
 * True while cards are changing places. Only then do they slide, so that a new filter
 * or a scroll never makes cards glide across the board.
 */
function useIsMoving(tasks: TaskMap, drag: Drag | null): boolean {
  const [settled, setSettled] = useState({ tasks, drag });
  useEffect(() => {
    const timer = setTimeout(() => setSettled({ tasks, drag }), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [tasks, drag]);

  return drag !== null || tasks !== settled.tasks || drag !== settled.drag;
}
