import type { ReactNode } from "react";
import { describeActivity } from "@/board/describe";
import { ASSIGNEES, COLUMN_NAMES, PRIORITY_NAMES, type Task } from "@/board/types";
import { useBoard } from "@/hooks/use-board";
import { Avatar, PRIORITY_COLORS, PRIORITY_ICONS } from "../task-badges";

/** Everything about a card below its title. Only the subtasks can be changed here. */
export function CardDetails({ task }: { task: Task }) {
  const PriorityIcon = PRIORITY_ICONS[task.priority];

  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-8 gap-y-3 text-sm">
        <Field name="Status">{COLUMN_NAMES[task.column]}</Field>
        <Field name="Priority">
          {/* Only the icon has a colour, because gold text is too faint on the light glass. */}
          <span className="flex items-center gap-1.5">
            <PriorityIcon aria-hidden className={`size-4 ${PRIORITY_COLORS[task.priority]}`} />
            {PRIORITY_NAMES[task.priority]}
          </span>
        </Field>
        <Field name="Assignee">
          <span className="flex items-center gap-2">
            <span aria-hidden>
              <Avatar assignee={task.assignee} />
            </span>
            {ASSIGNEES[task.assignee].name}
          </span>
        </Field>
        <Field name="Points">{task.points}</Field>
        {task.completedAt !== null && (
          <Field name="Completed">
            <Time at={task.completedAt} />
          </Field>
        )}
      </dl>
      <Section title="Description">
        <p className="text-sm leading-6">{task.description}</p>
      </Section>
      <Subtasks task={task} />
      <Timeline task={task} />
    </>
  );
}

function Subtasks({ task }: { task: Task }) {
  const toggleSubtask = useBoard((state) => state.toggleSubtask);
  const done = task.subtasks.filter((subtask) => subtask.done).length;

  return (
    <Section
      title="Subtasks"
      note={task.subtasks.length > 0 && `${done} of ${task.subtasks.length} done`}
    >
      {task.subtasks.length === 0 ? (
        <p className="text-sm text-muted">This card has no subtasks.</p>
      ) : (
        <ul className="-mx-2">
          {task.subtasks.map((subtask) => (
            <li key={subtask.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-text/5">
                <input
                  type="checkbox"
                  checked={subtask.done}
                  onChange={() => toggleSubtask(task.id, subtask.id)}
                  className="size-4 shrink-0 cursor-pointer accent-accent"
                />
                <span className={subtask.done ? "text-muted line-through" : ""}>
                  {subtask.title}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/** Newest first. */
function Timeline({ task }: { task: Task }) {
  return (
    <Section title="Activity">
      <ol className="text-sm">
        {task.activity.toReversed().map((entry) => {
          const { who, what } = describeActivity(entry);
          return (
            <li key={entry.id} className="group relative pb-5 pl-6 last:pb-0">
              <span className="absolute top-1.5 left-0 size-2 rounded-full bg-accent" />
              <span className="absolute top-4 bottom-0 left-[3.5px] w-px bg-text/20 group-last:hidden" />
              <p className="wrap-anywhere">
                <span className="font-medium">{who}</span> {what}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                <Time at={entry.at} />
              </p>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Field({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted">{name}</dt>
      <dd className="font-medium">{children}</dd>
    </>
  );
}

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-6 border-t border-line pt-5">
      <h3 className="mb-2 flex items-baseline gap-2 text-sm font-semibold">
        {title}
        {note && <span className="text-xs font-normal text-muted">{note}</span>}
      </h3>
      {children}
    </section>
  );
}

const DATE_AND_TIME = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function Time({ at }: { at: number }) {
  return <time dateTime={new Date(at).toISOString()}>{DATE_AND_TIME.format(at)}</time>;
}
