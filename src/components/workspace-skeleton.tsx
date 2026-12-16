import { COLUMN_IDS, COLUMN_NAMES } from "@/board/types";
import { AppHeader } from "./app-header";
import {
  BOARD_LAYOUT,
  CARD_LIST,
  COLUMN_HEADING,
  COLUMN_LAYOUT,
  MAIN_LAYOUT,
  WORKSPACE_LAYOUT,
} from "./board/layout";

/** What the server sends. It has the board's shape, so nothing jumps when the board loads. */
export function WorkspaceSkeleton() {
  return (
    <div className={WORKSPACE_LAYOUT}>
      <AppHeader>
        <Placeholder className="h-9 w-36 rounded-lg" />
        <Placeholder className="h-9 w-25 rounded-lg" />
      </AppHeader>
      <p role="status" className="sr-only">
        Loading the board…
      </p>
      <div aria-hidden className="flex h-13 shrink-0 items-center gap-4 overflow-hidden px-4">
        <Placeholder className="h-9 w-44 shrink-0 rounded-lg lg:w-60" />
        <Placeholder className="h-9 w-61 shrink-0 rounded-full" />
        <Placeholder className="h-9 w-88 shrink-0 rounded-lg" />
      </div>
      <div aria-hidden className="shrink-0 px-4 pb-3">
        <Placeholder className="h-24 rounded-2xl" />
      </div>
      <main aria-hidden className={MAIN_LAYOUT}>
        <div className={`${BOARD_LAYOUT} max-xl:overflow-x-hidden`}>
          {COLUMN_IDS.map((column) => (
            <div key={column} className={COLUMN_LAYOUT}>
              <p className={COLUMN_HEADING}>
                {COLUMN_NAMES[column]}
                <Placeholder className="h-5 w-7 rounded-md" />
              </p>
              <div className={`${CARD_LIST} flex flex-col gap-2 overflow-hidden`}>
                {Array.from({ length: 8 }, (_, card) => (
                  <Placeholder key={card} className="h-[124px] shrink-0 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function Placeholder({ className }: { className: string }) {
  return <span className={`block animate-pulse bg-text/8 ${className}`} />;
}
