import { DndContext, DragOverlay } from "@dnd-kit/core";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { groupByColumn, placeOf, withMove, type Move } from "@/board/slots";
import { COLUMN_IDS, type Task, type TaskMap } from "@/board/types";
import { useBoard } from "@/hooks/use-board";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { CardFace } from "./card-face";
import { Column } from "./column";
import { BOARD_LAYOUT } from "./layout";
import { ReturningCards, useReturningCards } from "./returning-cards";
import { useCardDrag } from "./use-card-drag";
import { useCardKeys } from "./use-card-keys";

/** A little longer than the 200ms that cards take to slide into a new slot. */
const SETTLE_MS = 250;

/** `cards` are the ones that match the filters. */
export function Board({ cards }: { cards: readonly Task[] }) {
  const tasks = useBoard((state) => state.tasks);
  const columns = useMemo(() => groupByColumn(cards), [cards]);
  const all = useMemo(() => groupByColumn(Object.values(tasks)), [tasks]);

  const keys = useCardKeys(columns);
  const { drag, heldId, dndProps } = useCardDrag(columns, keys.cancelLift);
  const shown = useMemo(
    () => (drag ? withMove(columns, drag) : keys.shown),
    [columns, drag, keys.shown],
  );
  const origin = drag && placeOf(columns, drag.id);
  const dragged = (drag && tasks[drag.id]) ?? null;
  const move = drag ?? keys.lift;

  const { flights, land } = useReturningCards(shown, move?.id ?? null);
  const returningIds = useMemo(() => flights.map((flight) => flight.task.id), [flights]);
  const isMoving = useIsMoving(tasks, move);
  const prefersReducedMotion = useReducedMotion();

  return (
    <DndContext {...dndProps}>
      <p id="board-help" hidden>
        Use the arrow keys to move between cards, Enter to open a card, and Space to pick one up and
        move it.
      </p>
      <div
        role="group"
        aria-label="Board"
        aria-describedby="board-help"
        tabIndex={-1}
        data-moving={isMoving || undefined}
        {...(drag ? {} : keys.boardProps)}
        className={`group/board ${BOARD_LAYOUT} ${drag ? "" : "max-md:snap-x max-md:snap-mandatory"}`}
      >
        {COLUMN_IDS.map((column) => (
          <Column
            key={column}
            column={column}
            cards={shown[column]}
            matching={columns[column].length}
            total={all[column].length}
            dragged={dragged}
            originSlot={origin?.column === column ? origin.slot : null}
            liftedId={keys.lift?.id ?? null}
            tabStopId={keys.tabStopId}
            heldId={heldId}
            returningIds={returningIds}
          />
        ))}
      </div>
      <div aria-live="assertive" className="sr-only">
        <p key={keys.message.count}>{keys.message.text}</p>
      </div>
      {createPortal(
        <DragOverlay dropAnimation={prefersReducedMotion ? null : undefined}>
          {dragged && (
            <div
              data-drag-overlay
              className="cursor-grabbing rounded-xl shadow-xl ring-2 ring-accent"
            >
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
function useIsMoving(tasks: TaskMap, move: Move | null): boolean {
  const [settled, setSettled] = useState({ tasks, move });
  useEffect(() => {
    const timer = setTimeout(() => setSettled({ tasks, move }), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [tasks, move]);

  return move !== null || tasks !== settled.tasks || move !== settled.move;
}
