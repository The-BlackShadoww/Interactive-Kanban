import { useQueryStates } from "nuqs";
import { filterParams, hasFilters } from "@/board/filters";

/** The filters live in the URL and nowhere else, so a copied link shows the same cards. */
export function useFilters() {
  const [filters, setFilters] = useQueryStates(filterParams);

  return {
    filters,
    setFilters,
    isFiltering: hasFilters(filters),
    /** Removes every filter. Other URL values, such as the open card, stay. */
    clearFilters: () => void setFilters(null),
  };
}
