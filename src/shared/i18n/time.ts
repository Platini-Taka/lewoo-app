import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { formatClock, isSameLocalDay, MINUTE_MS } from '@/shared/lib/dates';

/** Time phrases in the current language: "16 h 42", "il y a 3 min", "hier à 18 h 20". */
export function useTimeText() {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const clock = useCallback((iso: string) => formatClock(iso, language), [language]);

  const ago = useCallback(
    (iso: string, now: Date = new Date()) => {
      const minutes = Math.max(0, Math.floor((now.getTime() - Date.parse(iso)) / MINUTE_MS));
      if (minutes < 1) return t('time.justNow');
      if (minutes < 60) return t('time.minutesAgo', { count: minutes });
      const hours = Math.floor(minutes / 60);
      if (hours < 24) {
        const rest = minutes % 60;
        return rest === 0 ? t('time.hoursAgo', { count: hours }) : t('time.hoursMinutesAgo', { hours, minutes: rest });
      }
      return t('time.daysAgo', { count: Math.floor(hours / 24) });
    },
    [t],
  );

  /** "aujourd'hui à 14 h 12", "hier à 18 h 20", otherwise "le 3 déc. à 9 h 05". */
  const dayAndClock = useCallback(
    (iso: string, now: Date = new Date()) => {
      const date = new Date(iso);
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      const time = formatClock(iso, language);
      if (isSameLocalDay(date, now)) return t('time.todayAt', { time });
      if (isSameLocalDay(date, yesterday)) return t('time.yesterdayAt', { time });
      const day = date.toLocaleDateString(language, { day: 'numeric', month: 'short' });
      return t('time.dateAt', { date: day, time });
    },
    [language, t],
  );

  return { clock, ago, dayAndClock };
}

/** "Papa et Tante Mireille", "A, B et C" (fr) / "A, B and C" (en). */
export function useListText() {
  const { t } = useTranslation();
  return useCallback(
    (items: readonly string[]) => {
      if (items.length <= 1) return items.join('');
      return `${items.slice(0, -1).join(', ')} ${t('common.and')} ${items[items.length - 1]}`;
    },
    [t],
  );
}
