import { parseAsString, useQueryState } from "nuqs";
import type { TaskId } from "@/board/types";

/** The open card is part of the URL. Opening one adds a history entry, so Back closes it. */
export function useOpenCard() {
  const [openId, setOpenId] = useQueryState("task", parseAsString);

  return {
    openId,
    openCard: (id: TaskId) => void setOpenId(id, { history: "push" }),
  };
}
