/** 指定日を含む週の月曜日 0:00:00 を返す */
export function mondayOf(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
  d.setHours(0, 0, 0, 0);
  return d;
}

/** 月曜日から日曜日 23:59:59 を返す */
export function sundayOf(monday: Date): Date {
  const d = new Date(monday);
  d.setDate(d.getDate() + 6);
  d.setHours(23, 59, 59, 999);
  return d;
}

/** n週ずらした月曜日を返す */
export function shiftWeek(monday: Date, n: number): Date {
  const d = new Date(monday);
  d.setDate(d.getDate() + n * 7);
  return d;
}

/** "12/20 ~ 12/26" 形式のラベルを返す */
export function weekLabel(monday: Date): { year: string; range: string } {
  const sunday = sundayOf(monday);
  const fmt = (d: Date) => `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, "0")}`;
  return { year: monday.getFullYear().toString(), range: `${fmt(monday)} ~ ${fmt(sunday)}` };
}

/** ISO文字列がその週内かどうか */
export function isInWeek(isoDate: string, monday: Date): boolean {
  const d = new Date(isoDate);
  return d >= monday && d <= sundayOf(monday);
}
