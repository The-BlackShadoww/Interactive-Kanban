/** Shared by the board and its loading placeholder, so nothing jumps when the board appears. */

/** The columns scroll, not the page, unless the window is too short to show two cards. */
export const WORKSPACE_LAYOUT = "flex h-dvh flex-col short:h-auto";
export const MAIN_LAYOUT = "flex min-h-0 flex-1 flex-col short:h-84 short:flex-none";

/** Equal columns from xl, 320px from md, and one snapping 85vw column at a time below that. */
export const BOARD_LAYOUT =
  "relative flex min-h-0 flex-1 gap-3 overflow-x-auto px-4 pb-4 [scrollbar-width:thin] max-md:scroll-px-4";
export const COLUMN_LAYOUT =
  "flex w-[85vw] shrink-0 snap-start flex-col rounded-2xl bg-well md:w-80 xl:w-auto xl:min-w-0 xl:flex-1";
export const COLUMN_HEADING = "flex items-center gap-2 px-4 pt-3 pb-2 text-sm font-semibold";
/** Room for the scrollbar is always reserved, so cards keep their width when a column fills up. */
export const CARD_LIST =
  "mb-2 min-h-0 flex-1 px-2 pt-1 [scrollbar-gutter:stable] [scrollbar-width:thin]";
