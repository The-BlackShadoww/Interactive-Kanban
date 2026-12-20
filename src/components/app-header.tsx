import { SquareKanban } from "lucide-react";
import type { ReactNode } from "react";

export function AppHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-line px-4">
      <SquareKanban aria-hidden className="size-5" />
      <h1 className="text-sm font-semibold tracking-tight max-sm:sr-only">Interactive Kanban</h1>
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </header>
  );
}
