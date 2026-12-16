import { CloudAlert } from "lucide-react";
import { useBoard } from "@/hooks/use-board";

export function FailNextSaveButton() {
  const isArmed = useBoard((state) => state.failNextSave);
  const toggle = useBoard((state) => state.toggleFailNextSave);

  return (
    <button
      type="button"
      aria-pressed={isArmed}
      onClick={toggle}
      className="flex items-center gap-2"
    >
      <CloudAlert aria-hidden className="size-4" />
      Fail next save
    </button>
  );
}
