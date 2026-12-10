import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { spacing } from '@/shared/theme';
import { Button, Card, Checkbox, ChoiceGroup, ScreenHeading, StepScreen, type ChoiceOption } from '@/shared/ui';

import type { MobileOperator } from '../types';

const CHECKLIST = ['sim', 'data', 'callerId', 'power'] as const;
type ChecklistItem = (typeof CHECKLIST)[number];

export interface PrepareWatchStepProps {
  step: number;
  totalSteps: number;
  initialOperator: MobileOperator | null;
  onBack?: () => void;
  onReady: (operator: MobileOperator) => void;
}

/** Step 3: SIM operator and a checklist. "All set" stays disabled until everything is done. */
export function PrepareWatchStep({ step, totalSteps, initialOperator, onBack, onReady }: PrepareWatchStepProps) {
  const { t } = useTranslation();
  const [operator, setOperator] = useState<MobileOperator | null>(initialOperator);
  const [done, setDone] = useState<ReadonlySet<ChecklistItem>>(() => new Set());
  const remaining = CHECKLIST.length - done.size + (operator ? 0 : 1);

  const operators: ChoiceOption<MobileOperator>[] = [
    { value: 'orange', label: t('prepareWatch.operators.orange') },
    { value: 'mtn', label: t('prepareWatch.operators.mtn') },
    { value: 'camtel', label: t('prepareWatch.operators.camtel') },
  ];

  const toggle = (item: ChecklistItem, checked: boolean) =>
    setDone((current) => {
      const next = new Set(current);
      if (checked) next.add(item);
      else next.delete(item);
      return next;
    });

  return (
    <StepScreen
      step={step}
      totalSteps={totalSteps}
      onBack={onBack}
      footer={
        <Button
          label={t('prepareWatch.submit')}
          disabled={remaining > 0}
          accessibilityHint={remaining > 0 ? t('prepareWatch.remaining', { count: remaining }) : undefined}
          onPress={() => {
            if (operator && remaining === 0) onReady(operator);
          }}
        />
      }
    >
      <ScreenHeading title={t('prepareWatch.title')} subtitle={t('prepareWatch.subtitle')} />
      <ChoiceGroup
        label={t('prepareWatch.operator')}
        options={operators}
        value={operator}
        onChange={setOperator}
        helper={t('prepareWatch.apn')}
      />
      <Card padding="none" style={styles.list}>
        {CHECKLIST.map((item) => (
          <Checkbox
            key={item}
            shape="round"
            checked={done.has(item)}
            onChange={(checked) => toggle(item, checked)}
            label={t(`prepareWatch.checklist.${item}.title`)}
            description={t(`prepareWatch.checklist.${item}.description`)}
          />
        ))}
      </Card>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xxs },
});
