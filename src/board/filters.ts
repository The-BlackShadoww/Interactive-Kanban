import { parseAsArrayOf, parseAsString, parseAsStringLiteral } from "nuqs";
import { ASSIGNEE_IDS, PRIORITIES, type AssigneeId, type Priority, type Task } from "./types";

export interface Filters {
  /** Every word must appear in the card's title, description or ID. */
  q: string;
  /** Any of these people. Empty means everyone. */
  assignee: readonly AssigneeId[];
  /** Any of these priorities. Empty means all of them. */
  priority: readonly Priority[];
}

/** How the filters appear in the URL. Values the app doesn't know are ignored. */
export const filterParams = {
  q: parseAsString.withDefault(""),
  assignee: parseAsArrayOf(parseAsStringLiteral(ASSIGNEE_IDS)).withDefault([]),
  priority: parseAsArrayOf(parseAsStringLiteral(PRIORITIES)).withDefault([]),
};

export function hasFilters({ q, assignee, priority }: Filters): boolean {
  return q.trim() !== "" || assignee.length > 0 || priority.length > 0;
}

/** Keeps cards that match the words and, where chosen, one of the people and priorities. */
export function filterTasks(tasks: readonly Task[], filters: Filters): Task[] {
  const words = simplify(filters.q).split(/\s+/).filter(Boolean);

  return tasks.filter((task) => {
    if (filters.assignee.length > 0 && !filters.assignee.includes(task.assignee)) return false;
    if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) return false;
    const text = simplify(`${task.id} ${task.title} ${task.description}`);
    return words.every((word) => text.includes(word));
  });
}

/**
 * Adds or removes one option. The result follows the order of `options`, so picking the
 * same filters in a different order gives the same link.
 */
export function toggleOption<T>(options: readonly T[], selected: readonly T[], option: T): T[] {
  return options.filter((item) => selected.includes(item) !== (item === option));
}

/** Ignores case and accents, so "jose" finds "José". */
function simplify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
