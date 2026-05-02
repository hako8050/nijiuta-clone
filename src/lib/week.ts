import { startOfWeek, endOfWeek, format, subWeeks } from "date-fns";

export type WeekRange = {
  start: Date;
  end: Date;
};

export function getWeekRange(date: Date): WeekRange {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end   = endOfWeek(date,   { weekStartsOn: 1 });
  return { start, end };
}

export function formatWeekLabel(start: Date, end: Date): string {
  const s = format(start, "MM/dd");
  const e = format(end,   "MM/dd");
  return `${s}〜${e}`;
}

export type WeekInfo = WeekRange & {
  label: string;
};

export function getRecentWeeks(n: number): WeekInfo[] {
  const today = new Date();
  return Array.from({ length: n }, (_, i) => {
    const base  = subWeeks(today, i);
    const range = getWeekRange(base);
    return {
      ...range,
      label: formatWeekLabel(range.start, range.end),
    };
  });
}

export function toWeekKey(date: Date): string {
  const { start } = getWeekRange(date);
  return format(start, "RRRR-'W'II");
}
