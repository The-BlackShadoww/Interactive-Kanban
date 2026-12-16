import { Search, X } from "lucide-react";
import type { ReactNode } from "react";
import { toggleOption } from "@/board/filters";
import { ASSIGNEE_IDS, ASSIGNEES, PRIORITIES, PRIORITY_NAMES } from "@/board/types";
import { useFilters } from "@/hooks/use-filters";
import { PRIORITY_ICONS } from "./task-badges";

const SEARCH_ID = "card-search";

/** "Clear all" disappears once it is used, so focus moves to the search box instead of nowhere. */
export function focusSearch() {
  document.getElementById(SEARCH_ID)?.focus();
}

export function FilterBar({ shown, total }: { shown: number; total: number }) {
  const { filters, setFilters, clearFilters, isFiltering } = useFilters();

  return (
    <search
      aria-label="Filter cards"
      className="relative flex h-13 shrink-0 items-center gap-4 overflow-x-auto px-4 text-sm [scrollbar-width:none]"
    >
      <div className="relative shrink-0">
        <Search aria-hidden className="absolute top-2.5 left-2.5 size-4 text-muted" />
        <input
          id={SEARCH_ID}
          type="search"
          aria-label="Search cards"
          placeholder="Search cards"
          value={filters.q}
          onChange={(event) => void setFilters({ q: event.target.value })}
          className="h-9 w-44 rounded-lg border border-control bg-surface pr-2 pl-8 placeholder:text-muted lg:w-60"
        />
      </div>

      <div role="group" aria-label="Assignee" className="flex shrink-0 gap-1.5">
        {ASSIGNEE_IDS.map((id) => (
          <ToggleButton
            key={id}
            // Starts with what is visible, so that voice control finds "AO" as well.
            label={`${ASSIGNEES[id].initials}, ${ASSIGNEES[id].name}`}
            tooltip={ASSIGNEES[id].name}
            isOn={filters.assignee.includes(id)}
            onToggle={() =>
              void setFilters({ assignee: toggleOption(ASSIGNEE_IDS, filters.assignee, id) })
            }
            className="size-9 justify-center rounded-full text-xs font-semibold"
          >
            {ASSIGNEES[id].initials}
          </ToggleButton>
        ))}
      </div>

      <div role="group" aria-label="Priority" className="flex shrink-0 gap-1.5">
        {PRIORITIES.map((priority) => {
          const Icon = PRIORITY_ICONS[priority];
          return (
            <ToggleButton
              key={priority}
              isOn={filters.priority.includes(priority)}
              onToggle={() =>
                void setFilters({ priority: toggleOption(PRIORITIES, filters.priority, priority) })
              }
              className="h-9 gap-1.5 rounded-lg px-3 font-medium"
            >
              <Icon aria-hidden className="size-3.5" />
              {PRIORITY_NAMES[priority]}
            </ToggleButton>
          );
        })}
      </div>

      <p role="status" className="ml-auto shrink-0 text-muted max-lg:sr-only">
        {isFiltering ? `${shown} of ${total} cards` : `${total} cards`}
      </p>

      {isFiltering && (
        // Stays at the right edge on narrow screens, where the bar scrolls underneath it.
        <div className="sticky -right-4 -mr-4 shrink-0 bg-bg py-1 pr-4 pl-1 max-lg:shadow-[-12px_0_12px_var(--bg)]">
          <button
            type="button"
            onClick={() => {
              clearFilters();
              focusSearch();
            }}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3 font-medium hover:bg-text/5"
          >
            <X aria-hidden className="size-4" />
            Clear all
          </button>
        </div>
      )}
    </search>
  );
}

function ToggleButton({
  label,
  tooltip,
  isOn,
  onToggle,
  className,
  children,
}: {
  label?: string;
  tooltip?: string;
  isOn: boolean;
  onToggle: () => void;
  className: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={tooltip}
      aria-pressed={isOn}
      onClick={onToggle}
      className={`flex shrink-0 cursor-pointer items-center border border-line hover:bg-text/5 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent ${className}`}
    >
      {children}
    </button>
  );
}
