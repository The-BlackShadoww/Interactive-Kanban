import { generateKeyBetween } from "fractional-indexing";

/** Ranks are ordered by character code, so localeCompare would sort them wrongly. */
export function byRank(a: { rank: string }, b: { rank: string }): number {
  if (a.rank === b.rank) return 0;
  return a.rank < b.rank ? -1 : 1;
}

/**
 * Makes a rank between two neighbours that no other card holds or may return to.
 *
 * Dropping a card into the gap another card just left would otherwise produce that
 * card's old rank again, and the two would collide if the first move is undone.
 */
export function uniqueRankBetween(
  above: string | null,
  below: string | null,
  taken: ReadonlySet<string>,
): string {
  let rank = generateKeyBetween(above, below);
  while (taken.has(rank)) rank = generateKeyBetween(rank, below);
  return rank;
}
