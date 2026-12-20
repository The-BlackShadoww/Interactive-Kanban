import { Pencil } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import type { Task } from "@/board/types";
import { useBoard } from "@/hooks/use-board";

/** The title, which turns into a text field when it is clicked or its button is pressed. */
export function TitleEditor({ task }: { task: Task }) {
  const renameTask = useBoard((state) => state.renameTask);
  const [isEditing, setIsEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);

  /** Ends editing from the keyboard. The field is gone afterwards, so focus needs a new home. */
  function finish() {
    flushSync(() => setIsEditing(false));
    editButton.current?.focus();
  }

  if (isEditing) {
    return (
      <TitleField
        title={task.title}
        onSave={(title) => {
          renameTask(task.id, title);
          finish();
        }}
        onCancel={finish}
        onLeave={(title) => {
          renameTask(task.id, title);
          setIsEditing(false);
        }}
      />
    );
  }

  return (
    <div className="flex items-start gap-2">
      <h2
        onClick={() => setIsEditing(true)}
        className="min-w-0 flex-1 cursor-text py-1 text-xl leading-7 font-semibold tracking-tight wrap-anywhere"
      >
        {task.title}
      </h2>
      <button
        ref={editButton}
        type="button"
        aria-label="Edit title"
        title="Edit title"
        onClick={() => setIsEditing(true)}
        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-md text-muted hover:bg-text/5 hover:text-text"
      >
        <Pencil aria-hidden className="size-4" />
      </button>
    </div>
  );
}

/** Enter saves and Esc cancels. Moving on to something else saves too, so no text is lost. */
function TitleField({
  title,
  onSave,
  onCancel,
  onLeave,
}: {
  title: string;
  onSave: (title: string) => void;
  onCancel: () => void;
  onLeave: (title: string) => void;
}) {
  const [draft, setDraft] = useState(title);
  const field = useRef<HTMLTextAreaElement>(null);
  const isBlank = draft.trim() === "";

  useEffect(() => {
    const { current } = field;
    current?.focus();
    current?.setSelectionRange(current.value.length, current.value.length);
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      if (!isBlank) onSave(draft);
    } else if (event.key === "Escape") {
      // Marks the key as used, so the drawer stays open. The next Esc closes it.
      event.preventDefault();
      onCancel();
    }
  }

  return (
    <div>
      <textarea
        ref={field}
        rows={2}
        aria-label="Title"
        aria-invalid={isBlank}
        aria-describedby="title-hint"
        value={draft}
        onChange={(event) => setDraft(event.target.value.replace(/\s*\n\s*/g, " "))}
        onKeyDown={onKeyDown}
        onBlur={() => {
          // Switching to another window also takes focus away, but the edit should survive that.
          if (document.hasFocus()) onLeave(draft);
        }}
        className="block w-full resize-none rounded-md border border-control bg-surface px-2 py-1 text-xl leading-7 font-semibold tracking-tight aria-invalid:border-danger"
      />
      <p
        id="title-hint"
        className={`mt-1 text-xs ${isBlank ? "font-medium text-danger" : "text-muted"}`}
      >
        {isBlank ? "A title can’t be empty." : "Enter saves, Esc cancels."}
      </p>
    </div>
  );
}
