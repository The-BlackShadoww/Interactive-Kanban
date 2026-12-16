import { useMemo } from "react";
import { filterTasks } from "@/board/filters";
import { useBoard } from "@/hooks/use-board";
import { useFilters } from "@/hooks/use-filters";
import { useOpenCard } from "@/hooks/use-open-card";
import { AppHeader } from "./app-header";
import { Board } from "./board/board";
import { MAIN_LAYOUT, WORKSPACE_LAYOUT } from "./board/layout";
import { CardDrawer } from "./drawer/card-drawer";
import { FailNextSaveButton } from "./fail-next-save-button";
import { FilterBar } from "./filter-bar";
import { NoMatches } from "./no-matches";
import { SaveToasts } from "./save-toasts";
import { ThemePicker } from "./theme-picker";
import { VelocityStrip } from "./velocity-strip";

export function Workspace() {
  const tasks = useBoard((state) => state.tasks);
  const { filters } = useFilters();
  const { openId } = useOpenCard();
  const all = useMemo(() => Object.values(tasks), [tasks]);
  const shown = useMemo(() => filterTasks(all, filters), [all, filters]);
  const isDrawerOpen = openId !== null && openId in tasks;

  return (
    <>
      <div inert={isDrawerOpen} className={WORKSPACE_LAYOUT}>
        <AppHeader>
          <FailNextSaveButton />
          <ThemePicker />
        </AppHeader>
        <FilterBar shown={shown.length} total={all.length} />
        <VelocityStrip tasks={shown} />
        <main className={MAIN_LAYOUT}>
          {shown.length === 0 ? <NoMatches /> : <Board cards={shown} />}
        </main>
      </div>
      <CardDrawer />
      <SaveToasts />
    </>
  );
}
