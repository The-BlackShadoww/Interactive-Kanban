import { parseAsString, useQueryState } from "nuqs";
import type { TaskId } from "@/board/types";

/** The card that this page added a history entry for, once the URL has really changed. */
let pushedId: TaskId | null = null;

/**
 * The open card is part of the URL, so a link can open it and Back closes it. Closing the
 * drawer takes the same step back. Otherwise every opened card would leave an entry behind,
 * and Back would seem to do nothing.
 */
export function useOpenCard() {
  const [openId, setOpenId] = useQueryState("task", parseAsString);

  return {
    openId,
    openCard(id: TaskId) {
      void setOpenId(id, { history: "push" }).then(() => {
        pushedId = id;
      });
    },
    closeCard() {
      if (openId !== null && pushedId === openId) {
        // Forget it at once, so that a second Esc can't step back out of the app.
        pushedId = null;
        window.history.back();
      } else {
        void setOpenId(null, { history: "replace" });
      }
    },
  };
}
