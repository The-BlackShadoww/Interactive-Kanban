import {
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DndContextProps,
  type DragMoveEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import { placeOf, positionForSlot, slotAt, type Columns, type Place } from "@/board/slots";
import type { ColumnId, TaskId } from "@/board/types";
import { useBoard } from "@/hooks/use-board";

export interface Drag extends Place {
  id: TaskId;
}

/** A small movement is still a click. On touch, a short hold tells dragging from scrolling. */
const MOUSE = { activationConstraint: { distance: 5 } };
const TOUCH = { activationConstraint: { delay: 200, tolerance: 8 } };

/** dnd-kit would announce its own drag instructions, which don't fit this board. */
const NO_ANNOUNCEMENTS: DndContextProps["accessibility"] = {
  announcements: {
    onDragStart: () => undefined,
    onDragOver: () => undefined,
    onDragEnd: () => undefined,
    onDragCancel: () => undefined,
  },
  screenReaderInstructions: { draggable: "" },
  restoreFocus: false,
};

/** Tracks the card being dragged and the slot it would land in. */
export function useCardDrag(columns: Columns) {
  const moveTask = useBoard((state) => state.moveTask);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [heldId, setHeldId] = useState<TaskId | null>(null);
  const sensors = useSensors(useSensor(MouseSensor, MOUSE), useSensor(TouchSensor, TOUCH));

  function start({ active }: DragStartEvent) {
    const id = String(active.id);
    const place = placeOf(columns, id);
    if (!place) return;
    setDrag({ id, ...place });
    setHeldId(id);
  }

  function follow({ active, over }: DragMoveEvent | DragOverEvent) {
    const card = active.rect.current.translated;
    if (!card || !over) return;
    const id = String(active.id);
    const column = over.id as ColumnId;
    const others = columns[column].filter((other) => other.id !== id).length;
    const slot = slotAt(card.top - over.rect.top, others);
    setDrag((current) =>
      current && (current.column !== column || current.slot !== slot)
        ? { id, column, slot }
        : current,
    );
  }

  function drop() {
    if (drag) {
      const from = placeOf(columns, drag.id);
      if (from?.column !== drag.column || from.slot !== drag.slot) {
        const shown = columns[drag.column].filter((card) => card.id !== drag.id);
        const ids = shown.map((card) => card.id);
        moveTask(drag.id, drag.column, positionForSlot(ids, drag.slot));
      }
    }
    setDrag(null);
  }

  const dndProps: DndContextProps = {
    sensors,
    collisionDetection: nearestColumn,
    autoScroll: { layoutShiftCompensation: false },
    accessibility: NO_ANNOUNCEMENTS,
    onDragStart: start,
    onDragMove: follow,
    onDragOver: follow,
    onDragEnd: drop,
    onDragCancel: () => setDrag(null),
  };
  return { drag, heldId, dndProps };
}

/**
 * Columns fill the height of the board, so only the sideways position of the pointer
 * matters. Short columns and the space under the last card work as targets too.
 */
const nearestColumn: CollisionDetection = ({
  droppableContainers,
  droppableRects,
  pointerCoordinates,
  collisionRect,
}) => {
  const x = pointerCoordinates?.x ?? collisionRect.left + collisionRect.width / 2;
  const distances = droppableContainers.flatMap(({ id }) => {
    const rect = droppableRects.get(id);
    return rect ? [{ id, distance: Math.max(rect.left - x, x - rect.right, 0) }] : [];
  });
  return distances.sort((a, b) => a.distance - b.distance).slice(0, 1);
};
