import { SquareKanban } from "lucide-react";
import { FailNextSaveButton } from "./fail-next-save-button";
import { SaveToasts } from "./save-toasts";
import { ThemePicker } from "./theme-picker";

export function Workspace() {
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4">
        <SquareKanban aria-hidden className="size-5 text-accent" />
        <h1 className="mr-auto font-semibold max-sm:sr-only">Interactive Kanban</h1>
        <div className="flex items-center gap-3 max-sm:ml-auto">
          <FailNextSaveButton />
          <ThemePicker />
        </div>
      </header>
      <SaveToasts />
    </div>
  );
}
