import { useEffect, useState } from 'react';

/** Short tick: after a new target is set, the display is right within half a second. */
const TICK_MS = 500;

function secondsUntil(iso: string | null | undefined, now: number): number {
  if (!iso) return 0;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - now) / 1000));
}

/** Seconds left before `iso` (0 once passed), refreshed while counting down. */
export function useSecondsLeft(iso: string | null | undefined): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (secondsUntil(iso, Date.now()) === 0) return undefined;
    const timer = setInterval(() => {
      const tick = Date.now();
      setNow(tick);
      if (secondsUntil(iso, tick) === 0) clearInterval(timer);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [iso]);

  return secondsUntil(iso, now);
}
