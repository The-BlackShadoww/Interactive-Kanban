import { CircleAlert, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { toast, Toaster } from "sonner";
import { COLUMN_NAMES, type Task, type TaskId } from "@/board/types";
import { boardStore, useBoard } from "@/hooks/use-board";
import { focusCard } from "@/hooks/use-card-focus";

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
      closeButton
      icons={{ error: <CircleAlert className="size-5" />, close: <X className="size-4" /> }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: "Close",
        classNames: {
          toast:
            "flex w-[356px] items-center gap-3 rounded-xl border border-line bg-surface p-3 text-sm text-text shadow-lg",
          icon: "text-danger",
          content: "min-w-0 flex-1",
          title: "line-clamp-2 font-medium",
          description: "text-muted",
          actionButton:
            "h-8 shrink-0 cursor-pointer rounded-lg bg-accent px-3 font-medium text-on-accent hover:opacity-90",
          closeButton:
            "order-last grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-text/5 hover:text-text",
        },
      }}
    />
  );
}

function showFailure(id: TaskId, attempted: Task): string | number {
  const { tasks, retrySave, dismissFailure } = boardStore.getState();
  const restored = tasks[id] ?? attempted;

  return toast.error(`Couldn't save “${restored.title}”`, {
    description:
      restored.column === attempted.column
        ? "Your change was undone."
        : `The card is back in ${COLUMN_NAMES[restored.column]}.`,
    duration: Infinity,
    action: {
      label: "Retry",
      onClick: () => {
        retrySave(id);
        // The button is about to disappear, so focus goes to the card it was about.
        focusCard(id);
      },
    },
    onDismiss: () => {
      if (boardStore.getState().failures[id] === attempted) dismissFailure(id);
    },
  });
}
