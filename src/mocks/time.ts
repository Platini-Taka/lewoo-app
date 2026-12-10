import { MINUTE_MS } from '@/shared/lib/dates';

/**
 * Mock timestamps are built from the real clock so they always look fresh:
 * "7 h 42" means the most recent 7:42 — today if already past, else yesterday.
 */
export function latestAt(hours: number, minutes: number, now: Date = new Date()): Date {
  const candidate = new Date(now);
  candidate.setHours(hours, minutes, 0, 0);
  if (candidate.getTime() > now.getTime()) {
    candidate.setDate(candidate.getDate() - 1);
  }
  return candidate;
}

export function minutesBefore(minutes: number, now: Date = new Date()): Date {
  return new Date(now.getTime() - minutes * MINUTE_MS);
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * MINUTE_MS);
}

export function daysBefore(date: Date, days: number): Date {
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() - days);
  return shifted;
}

export function iso(date: Date): string {
  return date.toISOString();
}
