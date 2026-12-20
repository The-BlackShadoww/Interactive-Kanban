import { CircleAlert, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { toast, Toaster } from "sonner";
import { COLUMN_NAMES, type Task, type TaskId } from "@/board/types";
import { boardStore, useBoard } from "@/hooks/use-board";
import { focusCard } from "@/hooks/use-card-focus";
import { focusDrawer } from "./drawer/use-drawer-keys";

/** Keeps one Retry message on screen for each card whose save failed. */
export function SaveToasts() {
  const failures = useBoard((state) => state.failures);
  const shown = useRef(new Map<TaskId, { attempted: Task; toastId: string | number }>());

  useEffect(() => {
    for (const [id, { attempted, toastId }] of shown.current) {
      if (failures[id] === attempted) continue;
      toast.dismiss(toastId);
      shown.current.delete(id);
    }
    for (const [id, attempted] of Object.entries(failures)) {
      if (shown.current.has(id)) continue;
      shown.current.set(id, { attempted, toastId: showFailure(id, attempted) });
    }
  }, [failures]);

  return (
    <Toaster
      position="bottom-left"
      expand
      visibleToasts={4}
      toastOptions={{
        unstyled: true,
        className:
          "w-[356px] rounded-lg font-sans border border-line bg-surface p-3 text-sm text-text shadow-lg",
      }}
    />
  );
}

/**
 * Sonner notes where focus was before it entered a toast, and sends it back there when it
 * leaves. With a toast that never times out, that would keep Tab going round in circles.
 * Marking the toast and its buttons as not dismissible switches this off.
 */
const KEEP_FOCUS_ALONE = { "data-dismissible": "false" };

function showFailure(id: TaskId, attempted: Task): string | number {
  const restored = boardStore.getState().tasks[id] ?? attempted;

  return toast.custom(
    () => (
      <div className="flex items-center gap-3">
        <CircleAlert aria-hidden className="size-5 shrink-0 text-danger" />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-medium">Couldn’t save “{restored.title}”</p>
          <p className="text-muted">
            {restored.column === attempted.column
              ? "Your change was undone."
              : `The card is back in ${COLUMN_NAMES[restored.column]}.`}
          </p>
        </div>
        <button
          type="button"
          {...KEEP_FOCUS_ALONE}
          onClick={() => {
            boardStore.getState().retrySave(id);
            leaveToast(id);
          }}
          className="h-8 shrink-0 cursor-pointer rounded-md bg-text px-3 font-medium text-bg hover:opacity-90"
        >
          Retry
        </button>
        <button
          type="button"
          aria-label="Close message"
          {...KEEP_FOCUS_ALONE}
          onClick={() => {
            boardStore.getState().dismissFailure(id);
            leaveToast(id);
          }}
          className="-ml-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted hover:bg-text/5 hover:text-text"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
    ),
    { duration: Infinity, dismissible: false },
  );
}

/** The message is about to disappear, so focus goes to the drawer or the card it was about. */
function leaveToast(id: TaskId) {
  if (!focusDrawer()) focusCard(id);
}
