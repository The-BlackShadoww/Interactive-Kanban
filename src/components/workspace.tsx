import { FailNextSaveButton } from "./fail-next-save-button";
import { SaveToasts } from "./save-toasts";

export function Workspace() {
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 items-center justify-between px-4">
        <h1 className="font-semibold">Interactive Kanban</h1>
        <FailNextSaveButton />
      </header>
      <SaveToasts />
    </div>
  );
}
