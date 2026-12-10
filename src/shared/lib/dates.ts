/** Date helpers. Timestamps travel as ISO 8601 strings; formatting happens in the UI. */

export const MINUTE_MS = 60_000;

export function minutesBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / MINUTE_MS);
}

export function minutesAgo(iso: string, now: Date = new Date()): number {
  return Math.max(0, Math.round((now.getTime() - Date.parse(iso)) / MINUTE_MS));
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Clock time in the app style: "7 h 42" in French, "7:42" in English. */
export function formatClock(iso: string, language: string): string {
  const date = new Date(iso);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return language === 'fr' ? `${hours} h ${minutes}` : `${hours}:${minutes}`;
}

/** Local calendar day as "YYYY-MM-DD" (the day the user sees, not UTC). */
export function localDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** The last `count` local days, oldest first, today last. */
export function lastDays(count: number, now: Date = new Date()): Date[] {
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(now);
    day.setHours(12, 0, 0, 0);
    day.setDate(day.getDate() - (count - 1 - index));
    return day;
  });
}

/** "07:30" → "7 h 30", "12:00" → "12 h" (fr) or "7:30", "12:00" (en). */
export function formatTimeOfDay(hhmm: string, language: string): string {
  const [hours = '0', minutes = '00'] = hhmm.split(':');
  const h = Number(hours);
  if (language !== 'fr') return `${h}:${minutes}`;
  return minutes === '00' ? `${h} h` : `${h} h ${minutes}`;
}

/** ISO weekday (1 = Monday … 7 = Sunday), short name in the given language ("lun."). */
export function weekdayShort(day: number, language: string): string {
  // 1 January 2024 was a Monday.
  return new Date(2024, 0, day, 12).toLocaleDateString(language, { weekday: 'short' });
}
