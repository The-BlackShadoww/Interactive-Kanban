import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Task } from "@/board/types";
import { getVelocity, type Week } from "@/board/velocity";
import { addDays, startOfWeek } from "@/board/week";

const HEIGHT = 96;
/** Where the bars stand, with room below for the dates. */
const BASELINE = 74;
/** The tallest bar, with room above for its number. */
const TALLEST = 52;
const BAR_WIDTH = 24;
const CORNER = 4;

const NUMBER = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const DAY = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
/** For the narrowest phones, where month names would run into each other. */
const SHORT_DAY = new Intl.DateTimeFormat(undefined, { month: "numeric", day: "numeric" });

/** Points finished per week. `tasks` are the ones that match the filters. */
export function VelocityStrip({ tasks }: { tasks: readonly Task[] }) {
  const thisMonday = useThisMonday();
  const { weeks, average } = useMemo(() => getVelocity(tasks, thisMonday), [tasks, thisMonday]);

  const highest = Math.max(1, average, ...weeks.map((week) => week.points));
  const heightOf = (points: number) => (points / highest) * TALLEST;
  const averageY = BASELINE - heightOf(average);

  return (
    <section aria-labelledby="velocity-heading" className="shrink-0 px-4 pb-3">
      <div className="flex h-24 items-center gap-3 sm:gap-8">
        <div className="shrink-0 max-sm:w-20">
          <h2 id="velocity-heading" className="text-sm font-semibold">
            Velocity
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <svg aria-hidden width="16" height="2" className="max-sm:hidden">
              <AverageLine y={1} />
            </svg>
            <span>
              Average <strong className="font-semibold text-text">{NUMBER.format(average)}</strong>
              <span className="max-sm:hidden"> points</span>
            </span>
          </p>
          <p className="text-xs text-muted">over 5 finished weeks</p>
        </div>

        <svg aria-hidden width="100%" height={HEIGHT} className="min-w-0 flex-1">
          <line x1="0" x2="100%" y1={BASELINE} y2={BASELINE} className="stroke-line" />
          {weeks.map((week, index) => (
            <WeekShare key={week.start} index={index} of={weeks.length}>
              <Bar height={heightOf(week.points)} isCurrent={week.isCurrent} />
            </WeekShare>
          ))}
          <AverageLine y={averageY} />
          {weeks.map((week, index) => (
            <WeekShare key={week.start} index={index} of={weeks.length}>
              <title>{describeWeek(week)}</title>
              {/* Makes the whole share respond to the mouse, not only the bar. */}
              <rect x="-50%" width="100%" height={HEIGHT} className="fill-transparent" />
              {/* The outline in the background colour keeps the average line off the number. */}
              <text
                y={BASELINE - heightOf(week.points) - 6}
                textAnchor="middle"
                className="fill-text stroke-bg stroke-[5] text-xs font-semibold [paint-order:stroke] [stroke-linejoin:round]"
              >
                {week.points}
              </text>
              <text y={BASELINE + 16} textAnchor="middle" className="fill-muted text-[11px]">
                {week.isCurrent ? (
                  <>
                    <tspan className="sm:hidden">So far</tspan>
                    <tspan className="max-sm:hidden">This week so far</tspan>
                  </>
                ) : (
                  <>
                    <tspan className="min-[360px]:hidden">{SHORT_DAY.format(week.start)}</tspan>
                    <tspan className="max-[360px]:hidden">{DAY.format(week.start)}</tspan>
                  </>
                )}
              </text>
            </WeekShare>
          ))}
        </svg>
      </div>

      <table className="sr-only">
        <caption>Points finished per week</caption>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.start}>
              <th scope="row">
                {week.isCurrent ? "This week so far" : `Week of ${DAY.format(week.start)}`}
              </th>
              <td>{week.points}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Average of the 5 finished weeks</th>
            <td>{NUMBER.format(average)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

/**
 * One sixth of the width. Its contents are placed around x = 0, which is the middle, and
 * percentages inside it refer to its own width.
 */
function WeekShare({
  index,
  of,
  children,
}: {
  index: number;
  of: number;
  children: ReactNode;
}) {
  return (
    <svg
      x={`${((index + 0.5) / of) * 100}%`}
      width={`${100 / of}%`}
      className="overflow-visible"
    >
      {children}
    </svg>
  );
}

/** Drawn around x = 0. The current week is only outlined, because it can still grow. */
function Bar({ height, isCurrent }: { height: number; isCurrent: boolean }) {
  if (height === 0) return null;
  const right = BAR_WIDTH / 2;
  const top = BASELINE - height;
  const corner = Math.min(CORNER, height);
  return (
    <path
      d={[
        `M${-right} ${BASELINE}`,
        `V${top + corner}`,
        `Q${-right} ${top} ${-right + corner} ${top}`,
        `H${right - corner}`,
        `Q${right} ${top} ${right} ${top + corner}`,
        `V${BASELINE}`,
        "Z",
      ].join(" ")}
      className={isCurrent ? "fill-accent/25 stroke-accent stroke-[1.5]" : "fill-accent"}
    />
  );
}

function AverageLine({ y }: { y: number }) {
  return (
    <line
      x1="0"
      x2="100%"
      y1={y}
      y2={y}
      strokeDasharray="6 4"
      className="pointer-events-none stroke-muted stroke-[1.5]"
    />
  );
}

function describeWeek({ start, points, cards, isCurrent }: Week): string {
  const dates = `${DAY.format(start)} to ${DAY.format(addDays(start, 6))}`;
  const total = `${points} ${points === 1 ? "point" : "points"}`;
  const from = `${cards} ${cards === 1 ? "card" : "cards"}`;
  return `${dates}${isCurrent ? ", so far" : ""}: ${total} from ${from}`;
}

/** The Monday of the current week. Moves on by itself when the page stays open over a weekend. */
function useThisMonday(): number {
  const [monday, setMonday] = useState(() => startOfWeek(Date.now()));
  useEffect(() => {
    const untilNext = addDays(monday, 7) - Date.now();
    const timer = setTimeout(() => setMonday(startOfWeek(Date.now())), Math.max(untilNext, 0) + 50);
    return () => clearTimeout(timer);
  }, [monday]);
  return monday;
}
