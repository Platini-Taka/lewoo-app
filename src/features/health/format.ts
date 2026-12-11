import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { formatClock, formatTimeOfDay } from '@/shared/lib/dates';

import type { I18nText, Metric, MetricStat, MetricUnit } from './types';

/** "6 240", "36,7" (fr) or "6,240", "36.7" (en). Keeps the decimals the value has. */
export function formatNumber(value: number, language: string): string {
  const [whole = '0', decimals] = String(Math.abs(value)).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, language === 'fr' ? '\u00A0' : ',');
  const sign = value < 0 ? '-' : '';
  if (!decimals) return `${sign}${grouped}`;
  return `${sign}${grouped}${language === 'fr' ? ',' : '.'}${decimals}`;
}

/**
 * Every number and text of the health screens, in the current language.
 * The data only holds numbers and i18n keys: formatting happens here.
 */
export function useHealthFormat() {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  /** 550 → "9 h 10"; 20 → "20 min". */
  const duration = useCallback(
    (minutes: number) => {
      const rounded = Math.round(minutes);
      if (rounded < 60) return t('units.minutes', { count: rounded });
      const h = Math.floor(rounded / 60);
      const m = String(rounded % 60).padStart(2, '0');
      return t('units.durationHm', { h, m });
    },
    [t],
  );

  /** Number and unit apart (big value of a detail screen). */
  const valueParts = useCallback(
    (value: number, unit: MetricUnit | null): { value: string; unit: string } => {
      if (unit === 'minutes') return { value: duration(value), unit: '' };
      const number = formatNumber(value, language);
      if (!unit) return { value: number, unit: '' };
      return { value: number, unit: t(`units.${unit}`) };
    },
    [duration, language, t],
  );

  /** "98 %", "36,7 °C", "6 240 pas", "9 h 10" (en: "98%"). */
  const value = useCallback(
    (amount: number, unit: MetricUnit | null) => {
      const parts = valueParts(amount, unit);
      if (!parts.unit) return parts.value;
      if (unit === 'percent' && language !== 'fr') return `${parts.value}${parts.unit}`;
      return `${parts.value} ${parts.unit}`;
    },
    [language, valueParts],
  );

  /** Short value for a chip or a row: never shown for a measure the watch cannot take. */
  const metricValue = useCallback(
    (metric: Metric) => (metric.value === null ? t('health.statusLabel.unmeasured') : value(metric.value, metric.unit)),
    [t, value],
  );

  /** "Sa plage : 82 à 95" / "Sa plage : 8 h 30 à 9 h 30". */
  const range = useCallback(
    (metric: Metric) => {
      if (!metric.usualRange) return null;
      const [min, max] = metric.usualRange;
      const bound = (amount: number) => (metric.unit === 'minutes' ? duration(amount) : formatNumber(amount, language));
      return t('health.usualRange', { min: bound(min), max: bound(max) });
    },
    [duration, language, t],
  );

  /** "Habituel", "Bonne nuit", "Plus courte que d'habitude", "78 % de l'objectif", "Non mesuré". */
  const statusLabel = useCallback(
    (metric: Metric, goalPercent?: number | null) => {
      if (metric.status === 'unmeasured') return t('health.statusLabel.unmeasured');
      if (metric.key === 'activity' && goalPercent != null) {
        return t('health.goalPercent', { percent: formatNumber(goalPercent, language) });
      }
      const label = t(`health.statusLabel.${metric.key}.${metric.direction ?? 'usual'}`);
      return label;
    },
    [language, t],
  );

  /** Text stored in the data as a key and parameters, with the child's name. */
  const text = useCallback(
    (item: I18nText | undefined, name: string) => {
      if (!item) return '';
      const params: Record<string, string | number> = { name };
      for (const [key, param] of Object.entries(item.params ?? {})) {
        if (typeof param === 'number') params[key] = key === 'count' ? param : formatNumber(param, language);
        else if ('time' in param) params[key] = formatTimeOfDay(param.time, language);
        else params[key] = duration(param.minutes);
      }
      // Keys come from the validated data; i18next returns the key itself if one is missing.
      return t(item.key as never, params as never) as unknown as string;
    },
    [duration, language, t],
  );

  /** Value of a statistic: "76 bpm", "20 h 55", "9 h 00", "1,2". */
  const stat = useCallback(
    (item: MetricStat['value']) => {
      if (item.kind === 'time') return formatTimeOfDay(item.time, language);
      if (item.kind === 'duration') return duration(item.minutes);
      return value(item.value, item.unit);
    },
    [duration, language, value],
  );

  const clock = useCallback((iso: string) => formatClock(iso, language), [language]);
  const timeOfDay = useCallback((hhmm: string) => formatTimeOfDay(hhmm, language), [language]);

  return useMemo(
    () => ({ language, duration, value, valueParts, metricValue, range, statusLabel, text, stat, clock, timeOfDay }),
    [language, duration, value, valueParts, metricValue, range, statusLabel, text, stat, clock, timeOfDay],
  );
}

export type HealthFormat = ReturnType<typeof useHealthFormat>;
