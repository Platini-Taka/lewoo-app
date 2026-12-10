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
