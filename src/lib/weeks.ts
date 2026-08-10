import {
  startOfWeek,
  endOfWeek,
  format,
  getYear,
  addWeeks,
  subWeeks,
  isSameWeek,
} from 'date-fns';

// Weeks start on Sunday to match the spec's example: "Week of June 22-28" (a Mon-Sun span
// would be Jun 22-28 2026 only if Jun 22 is a Monday; here we just need a consistent, readable key)
const WEEK_OPTS = { weekStartsOn: 0 as const };

export function getWeekKey(date: Date): string {
  const start = startOfWeek(date, WEEK_OPTS);
  return format(start, 'yyyy-MM-dd');
}

export function getWeekLabel(weekKey: string): string {
  const start = new Date(weekKey + 'T00:00:00');
  const end = endOfWeek(start, WEEK_OPTS);
  const sameMonth = start.getMonth() === end.getMonth();
  const startStr = format(start, 'MMM d');
  const endStr = sameMonth ? format(end, 'd') : format(end, 'MMM d');
  const year = getYear(start);
  const currentYear = getYear(new Date());
  return year === currentYear
    ? `${startStr}–${endStr}`
    : `${startStr}–${endStr}, ${year}`;
}

export function getCurrentWeekKey(): string {
  return getWeekKey(new Date());
}

export function getPreviousWeekKey(weekKey: string): string {
  const start = new Date(weekKey + 'T00:00:00');
  return getWeekKey(subWeeks(start, 1));
}

export function getNextWeekKey(weekKey: string): string {
  const start = new Date(weekKey + 'T00:00:00');
  return getWeekKey(addWeeks(start, 1));
}

export function isCurrentWeek(weekKey: string): boolean {
  const start = new Date(weekKey + 'T00:00:00');
  return isSameWeek(start, new Date(), WEEK_OPTS);
}

export function isWeekComplete(weekKey: string): boolean {
  // A week is "complete" (eligible for reflection) once we've moved past it
  return weekKey < getCurrentWeekKey();
}
