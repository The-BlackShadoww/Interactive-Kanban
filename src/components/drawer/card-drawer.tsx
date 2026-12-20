import { X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig, useIsPresent } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { toast } from "sonner";
import type { Task, TaskId } from "@/board/types";
import { boardStore, useBoard } from "@/hooks/use-board";
import { focusCard } from "@/hooks/use-card-focus";
import { useOpenCard } from "@/hooks/use-open-card";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { findCard } from "../board/geometry";
import { focusSearch } from "../filter-bar";
import { CardDetails } from "./card-details";
import { CopyLinkButton } from "./copy-link-button";
import { TitleEditor } from "./title-editor";
import { useDrawerKeys } from "./use-drawer-keys";

/** Shows the card named in the URL in a drawer on the right. */
export function CardDrawer() {
  const { openId, closeCard } = useOpenCard();
  const task = useBoard((state) => (openId === null ? undefined : state.tasks[openId]));
  const prefersReducedMotion = useReducedMotion();

  // Covers every way of closing, including the browser's Back button.
  const lastOpenId = useRef<TaskId | null>(null);
  useLayoutEffect(() => {
    const closedId = lastOpenId.current;
    lastOpenId.current = task?.id ?? null;
    if (!task && closedId) returnFocus(closedId);
  }, [task]);

  // A link can name a card that doesn't exist.
  const isUnknown = openId !== null && !task;
  useEffect(() => {
    if (!isUnknown) return;
    toast(`There is no card called “${openId}” on this board.`, { id: "unknown-card" });
    closeCard();
  }, [isUnknown, openId, closeCard]);

  return (
    // Motion's own check for reduced motion logs a warning, so the duration handles it here.
    <MotionConfig
      reducedMotion="never"
      transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: "easeOut" }}
    >
      <AnimatePresence initial={false}>
        {task && <Drawer key="drawer" task={task} onClose={closeCard} />}
      </AnimatePresence>
    </MotionConfig>
  );
}

/** Back to the card, or to the search box when the filters hide that card. */
function returnFocus(id: TaskId) {
  focusCard(id);
  queueMicrotask(() => {
    if (!findCard(id) && boardStore.getState().tasks[id]) focusSearch();
  });
}

function Drawer({ task, onClose }: { task: Task; onClose: () => void }) {
  const isPresent = useIsPresent();
  const panel = useRef<HTMLDivElement>(null);
  useDrawerKeys(panel, isPresent, onClose);
  useEffect(() => {
    if (isPresent) panel.current?.focus({ preventScroll: true });
  }, [isPresent, task.id]);

  return (
    <div inert={!isPresent} className="fixed inset-0 z-40 overflow-hidden">
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-bg/60"
      />
      {/* Not aria-modal, because that would hide the toasts from screen readers as well. */}
      <motion.div
        ref={panel}
        role="dialog"
        aria-label={task.title}
        tabIndex={-1}
        data-drawer
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        className="cc-glass-panel absolute inset-y-0 right-0 flex w-full flex-col border-line shadow-2xl outline-none sm:w-[480px] sm:border-l"
      >
        <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-2">
          <p className="text-sm text-muted tabular-nums">{task.id}</p>
          <div className="flex items-center gap-1">
            <CopyLinkButton key={task.id} />
            <button
              type="button"
              aria-label="Close"
              title="Close"
              onClick={onClose}
              className="-mr-2 grid size-9 cursor-pointer place-items-center rounded-md text-muted hover:bg-text/5 hover:text-text"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        </div>
        {/* The space at the end lets the last lines scroll clear of a toast on phones. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-28 [scrollbar-width:thin]">
          <div className="mb-5">
            <TitleEditor key={task.id} task={task} />
          </div>
          <CardDetails task={task} />
        </div>
      </motion.div>
    </div>
  );
}
