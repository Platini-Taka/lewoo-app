import { useTranslation } from 'react-i18next';

import { SegmentedControl } from '@/shared/ui';

export type HealthPeriod = 'day' | 'week' | 'month' | 'sixMonths';

export const HEALTH_PERIODS: readonly HealthPeriod[] = ['day', 'week', 'month', 'sixMonths'];

/** Jour / Semaine / Mois / 6 mois. Only "Jour" has data for now: the screen says so for the others. */
export function PeriodSegment({
  value,
  onChange,
  accessibilityLabel,
}: {
  value: HealthPeriod;
  onChange: (period: HealthPeriod) => void;
  accessibilityLabel: string;
}) {
  const { t } = useTranslation();
  return (
    <SegmentedControl
      options={HEALTH_PERIODS.map((period) => ({ value: period, label: t(`health.period.${period}`) }))}
      value={value}
      onChange={onChange}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
