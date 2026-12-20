import { ArrowDown, ArrowUp, Equal, TriangleAlert, type LucideIcon } from "lucide-react";
import { ASSIGNEES, type AssigneeId, type Priority } from "@/board/types";

/** Each priority has its own shape, so it never depends on colour alone. */
export const PRIORITY_ICONS: Record<Priority, LucideIcon> = {
  low: ArrowDown,
  medium: Equal,
  high: ArrowUp,
  urgent: TriangleAlert,
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: "text-muted",
  medium: "text-muted",
  high: "text-text",
  urgent: "text-danger",
};

export function Avatar({ assignee }: { assignee: AssigneeId }) {
  const { name, initials } = ASSIGNEES[assignee];
  return (
    <span
      title={name}
      className="grid size-6 shrink-0 place-items-center rounded-full bg-text/8 text-[0.625rem] font-medium text-text"
    >
      {initials}
    </span>
  );
}
