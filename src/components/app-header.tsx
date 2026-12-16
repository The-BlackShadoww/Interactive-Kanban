import { SquareKanban } from "lucide-react";
import type { ReactNode } from "react";

export function AppHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4">
      <SquareKanban aria-hidden className="size-5 text-accent" />
      <h1 className="font-semibold max-sm:sr-only">Interactive Kanban</h1>
      <div className="ml-auto flex items-center gap-3">{children}</div>
    </header>
  );
}
