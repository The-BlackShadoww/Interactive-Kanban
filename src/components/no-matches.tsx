import { SearchX } from "lucide-react";
import { useFilters } from "@/hooks/use-filters";
import { focusSearch } from "./filter-bar";

/** Takes the board's place when the filters hide every card. */
export function NoMatches() {
  const { clearFilters } = useFilters();

  return (
    <div className="grid flex-1 place-content-center justify-items-center gap-2 p-4 text-center">
      <SearchX aria-hidden className="size-8 text-muted" />
      <h2 className="font-semibold">No cards match these filters</h2>
      <p className="max-w-xs text-sm text-muted">
        Try fewer words, or choose more people or priorities.
      </p>
      <button
        type="button"
        onClick={() => {
          clearFilters();
          focusSearch();
        }}
        className="mt-2 h-9 cursor-pointer rounded-lg bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90"
      >
        Clear all filters
      </button>
    </div>
  );
}
