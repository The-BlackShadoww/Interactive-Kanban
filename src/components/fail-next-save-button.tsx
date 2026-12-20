import { CloudAlert } from "lucide-react";
import { useBoard } from "@/hooks/use-board";

/** Makes the next save fail, to show what happens. It switches itself off after that save. */
export function FailNextSaveButton() {
  const isArmed = useBoard((state) => state.failNextSave);
  const toggle = useBoard((state) => state.toggleFailNextSave);

  return (
    <button
      type="button"
      aria-pressed={isArmed}
      onClick={toggle}
      className="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md border border-line px-3 text-sm text-muted transition-colors hover:bg-text/5 hover:text-text aria-pressed:border-danger aria-pressed:bg-danger/8 aria-pressed:text-danger"
    >
      <CloudAlert aria-hidden className="size-4" />
      Fail next save
    </button>
  );
}
