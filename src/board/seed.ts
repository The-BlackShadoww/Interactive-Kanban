import { generateNKeysBetween } from "fractional-indexing";
import {
  BACKLOG_CARDS,
  CHECKLISTS,
  DONE_CARDS,
  IN_PROGRESS_CARDS,
  REVIEW_CARDS,
  type SeedCard,
} from "./seed-content";
import {
  ASSIGNEE_IDS,
  COLUMN_IDS,
  type Activity,
  type ActivityEvent,
  type AssigneeId,
  type ColumnId,
  type Priority,
  type Subtask,
  type Task,
} from "./types";
import { addDays, startOfWeek } from "./week";

/** Cards finished in each week, oldest first. The last entry is the current week. */
const DONE_PER_WEEK = [4, 3, 5, 4, 5, 3];

/** Repeated entries set how common each value is. */
const PRIORITY_MIX: readonly Priority[] = [
  "low",
  "low",
  "medium",
  "medium",
  "medium",
  "high",
  "high",
  "urgent",
];
const POINTS_MIX: readonly number[] = [1, 1, 2, 2, 2, 3, 3, 3, 5, 5, 8];

type Random = () => number;

/**
 * Builds the 104 sample cards. The same cards come out every time, so a shared link
 * opens the same card for everyone. Only the dates move, to stay close to `now`.
 */
export function createSeedTasks(now: number): Task[] {
  const random = createRandom(2026);
  const deal = {
    assignee: dealer<AssigneeId>(ASSIGNEE_IDS, random),
    reporter: dealer<AssigneeId>(ASSIGNEE_IDS, random),
    priority: dealer(PRIORITY_MIX, random),
    points: dealer(POINTS_MIX, random),
  };
  let count = 0;

  const create = (card: SeedCard, column: ColumnId, lastEvent: number): Task => {
    const id = `KAN-${++count}`;
    const assignee = deal.assignee();
    const reporter = deal.reporter();
    const subtasks = createSubtasks(id, card, column, random);
    const events = createHistory(column, subtasks);
    const times = historyTimes(events.length, lastEvent, random);

    const fields = {
      id,
      title: card.title,
      description: card.description,
      priority: deal.priority(),
      assignee,
      points: deal.points(),
      subtasks,
      activity: events.map(
        (event, index): Activity => ({
          id: `${id}-activity-${index + 1}`,
          at: times[index] ?? lastEvent,
          by: event.type === "created" ? reporter : assignee,
          event,
        }),
      ),
      rank: "",
    };
    return column === "done"
      ? { ...fields, column, completedAt: lastEvent }
      : { ...fields, column, completedAt: null };
  };
  const within = (days: number) => officeHours(addDays(now, -random() * days), now, random);

  const finished = finishTimes(now, random);
  const done = DONE_CARDS.map((card, index) => create(card, "done", finished[index] ?? now));
  const review = REVIEW_CARDS.map((card) => create(card, "review", within(3)));
  const inProgress = IN_PROGRESS_CARDS.map((card) => create(card, "in-progress", within(2)));
  const backlog = BACKLOG_CARDS.map((card) => create(card, "backlog", within(60)));

  const inBoardOrder = [...backlog, ...inProgress, ...review, ...done.reverse()];
  const ranks = generateNKeysBetween(null, null, inBoardOrder.length);
  return inBoardOrder.map((task, index) => ({ ...task, rank: ranks[index] ?? task.rank }));
}

function createSubtasks(id: string, card: SeedCard, column: ColumnId, random: Random): Subtask[] {
  const checklist = CHECKLISTS[card.kind];
  const hasNone = random() < 0.06;
  const total = hasNone ? 0 : 2 + Math.floor(random() * (checklist.length - 1));
  const allButOne = Math.max(total - 1, 0);
  const share = random();
  const done = {
    backlog: 0,
    "in-progress": Math.min(1 + Math.floor(share * allButOne), allButOne),
    review: share < 0.5 ? allButOne : total,
    done: total,
  }[column];

  return checklist
    .slice(0, total)
    .map((title, index) => ({ id: `${id}-subtask-${index + 1}`, title, done: index < done }));
}

/** The steps that would have brought a card to its column, oldest first. */
function createHistory(column: ColumnId, subtasks: readonly Subtask[]): ActivityEvent[] {
  const moves = COLUMN_IDS.slice(1, COLUMN_IDS.indexOf(column) + 1).map(
    (to, index): ActivityEvent => ({ type: "moved", from: COLUMN_IDS[index] ?? "backlog", to }),
  );
  const ticks = subtasks
    .filter((subtask) => subtask.done)
    .map(({ title }): ActivityEvent => ({ type: "subtask", title, done: true }));
  return [{ type: "created" }, ...moves.slice(0, 1), ...ticks, ...moves.slice(1)];
}

/** Spreads a card's history over the one to three weeks before its last event. */
function historyTimes(count: number, lastEvent: number, random: Random): number[] {
  const first = addDays(lastEvent, -(6 + Math.floor(random() * 15)));
  const step = (lastEvent - first) / Math.max(count - 1, 1);
  const earlier = Array.from({ length: count - 1 }, (_, index) =>
    officeHours(first + step * index, lastEvent, random),
  );
  return [...earlier.sort((a, b) => a - b), lastEvent];
}

/** When each card in Done was finished, oldest first. */
function finishTimes(now: number, random: Random): number[] {
  const thisWeek = startOfWeek(now);
  return DONE_PER_WEEK.flatMap((cards, index) => {
    const weeksAgo = DONE_PER_WEEK.length - 1 - index;
    const monday = addDays(thisWeek, -7 * weeksAgo);
    const end = weeksAgo === 0 ? now : addDays(monday, 5);
    return Array.from({ length: cards }, (_, card) =>
      officeHours(monday + ((card + 0.5) / cards) * (end - monday), end, random),
    );
  }).sort((a, b) => a - b);
}

/** Moves a time into a working day, unless that would put it after `latest`. */
function officeHours(time: number, latest: number, random: Random): number {
  const date = new Date(time);
  const daysSinceFriday = (date.getDay() + 2) % 7;
  if (daysSinceFriday < 3) date.setDate(date.getDate() - daysSinceFriday);
  date.setHours(9 + Math.floor(random() * 8), Math.floor(random() * 60), 0, 0);
  return date.getTime() > latest ? Math.min(time, latest) : date.getTime();
}

/** Deals from a shuffled pile and reshuffles when it runs out, so short columns get a mix too. */
function dealer<T>(options: readonly T[], random: Random): () => T {
  let pile: T[] = [];
  return () => {
    if (pile.length === 0) pile = [...options];
    const [card] = pile.splice(Math.floor(random() * pile.length), 1);
    return card as T;
  };
}

/** A small seeded generator (mulberry32). Math.random would give everyone different cards. */
function createRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}
