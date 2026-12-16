import { motion } from "motion/react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CARD_HEIGHT, placeOf, SLOT_HEIGHT, type Columns } from "@/board/slots";
import type { Task, TaskId } from "@/board/types";
import { boardStore, useBoard } from "@/hooks/use-board";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { findCard } from "./board-card";
import { CardFace } from "./card-face";
import { findList } from "./column";

interface Point {
  x: number;
  y: number;
}

interface Flight {
  task: Task;
  width: number;
  from: Point;
  to: Point;
  /** False when the card's place is scrolled out of sight. The card then fades out on the way. */
  endsInView: boolean;
}

/**
 * Flies a card back to its last saved place when a save fails. Columns cut off whatever
 * leaves them, so a copy makes the trip above the board and the real card waits, hidden.
 */
export function useReturningCards(columns: Columns, draggedId: TaskId | null) {
  const failures = useBoard((state) => state.failures);
  const prefersReducedMotion = useReducedMotion();
  const departures = useRef(new Map<TaskId, DOMRect>());
  const [flights, setFlights] = useState<readonly Flight[]>([]);

  // The store tells its listeners before React redraws, so the card is still in its new place.
  useLayoutEffect(
    () =>
      boardStore.subscribe((state, previous) => {
        for (const id of Object.keys(state.failures)) {
          if (id in previous.failures) continue;
          const card = findCard(id);
          if (card) departures.current.set(id, card.getBoundingClientRect());
        }
      }),
    [],
  );

  // By now the card is back in its old place, but the browser has not painted that yet.
  useLayoutEffect(() => {
    if (departures.current.size === 0) return;
    const started = [...departures.current].flatMap(([id, from]): Flight[] => {
      const flight = prefersReducedMotion || id === draggedId ? null : plan(columns, id, from);
      return flight ? [flight] : [];
    });
    departures.current.clear();
    if (started.length > 0) setFlights((current) => [...current, ...started]);
  }, [failures, columns, draggedId, prefersReducedMotion]);

  const land = useCallback((id: TaskId) => {
    setFlights((current) => current.filter((flight) => flight.task.id !== id));
  }, []);

  return { flights, land };
}

function plan(columns: Columns, id: TaskId, from: DOMRect): Flight | null {
  const place = placeOf(columns, id);
  const task = place && columns[place.column][place.slot];
  const list = place && findList(place.column);
  const cards = list?.querySelector("ul");
  if (!place || !task || !list || !cards) return null;

  const view = list.getBoundingClientRect();
  const { left, top } = cards.getBoundingClientRect();
  const y = top + place.slot * SLOT_HEIGHT;
  if (left === from.left && y === from.top) return null;

  return {
    task,
    width: from.width,
    from: { x: from.left, y: from.top },
    to: { x: left, y: Math.min(Math.max(y, view.top - CARD_HEIGHT), view.bottom) },
    endsInView: y + CARD_HEIGHT > view.top && y < view.bottom,
  };
}

export function ReturningCards({
  flights,
  onLand,
}: {
  flights: readonly Flight[];
  onLand: (id: TaskId) => void;
}) {
  return createPortal(
    flights.map(({ task, width, from, to, endsInView }) => (
      <motion.div
        key={task.id}
        aria-hidden
        initial={{ ...from, opacity: 1 }}
        animate={{ ...to, opacity: endsInView ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        onAnimationComplete={() => onLand(task.id)}
        className="pointer-events-none fixed top-0 left-0 z-30 rounded-xl shadow-xl"
        style={{ width }}
      >
        <CardFace task={task} />
      </motion.div>
    )),
    document.body,
  );
}
