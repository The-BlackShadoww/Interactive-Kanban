/** Midnight on the Monday of the week that contains `time`, in the viewer's time zone. */
export function startOfWeek(time: number): number {
  const date = new Date(time);
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday).getTime();
}

/** Moves by calendar days, so the clock time survives daylight saving changes. */
export function addDays(time: number, days: number): number {
  const date = new Date(time);
  date.setDate(date.getDate() + days);
  return date.getTime();
}
