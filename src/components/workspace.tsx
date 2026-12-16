import { SquareKanban } from "lucide-react";
import { useMemo } from "react";
import { filterTasks } from "@/board/filters";
import { useBoard } from "@/hooks/use-board";
import { useFilters } from "@/hooks/use-filters";
import { FailNextSaveButton } from "./fail-next-save-button";
import { FilterBar } from "./filter-bar";
import { NoMatches } from "./no-matches";
import { SaveToasts } from "./save-toasts";
import { ThemePicker } from "./theme-picker";

export function Workspace() {
  const tasks = useBoard((state) => state.tasks);
  const { filters } = useFilters();
  const all = useMemo(() => Object.values(tasks), [tasks]);
  const shown = useMemo(() => filterTasks(all, filters), [all, filters]);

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
      <FilterBar shown={shown.length} total={all.length} />
      <main className="flex min-h-0 flex-1 flex-col">{shown.length === 0 && <NoMatches />}</main>
      <SaveToasts />
    </div>
  );
}
