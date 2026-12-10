import { useTranslation } from 'react-i18next';

import { SegmentedControl } from '@/shared/ui';

export type PositionView = 'map' | 'history' | 'zones';

export interface PositionSwitchProps {
  value: PositionView;
  onChange: (view: PositionView) => void;
}

const VIEWS: readonly PositionView[] = ['map', 'history', 'zones'];

/** Top of the Position tab: Map / Trips / Zones. */
export function PositionSwitch({ value, onChange }: PositionSwitchProps) {
  const { t } = useTranslation();
  return (
    <SegmentedControl
      options={VIEWS.map((view) => ({ value: view, label: t(`positionTab.${view}`) }))}
      value={value}
      onChange={(next) => {
        if (next !== value) onChange(next);
      }}
      accessibilityLabel={t('positionTab.switchA11y')}
    />
  );
}
