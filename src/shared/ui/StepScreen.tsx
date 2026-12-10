import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { FormScreen } from './FormScreen';

export interface StepScreenProps {
  /** 1-based. */
  step: number;
  totalSteps: number;
  onBack?: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

/** Form screen of a multi-step flow: progress bar and "Step X of Y" in the top bar. */
export function StepScreen({ step, totalSteps, onBack, footer, children }: StepScreenProps) {
  const { t } = useTranslation();
  const label = t('common.stepOf', { current: step, total: totalSteps });
  return (
    <FormScreen
      onBack={onBack}
      footer={footer}
      headerAccessory={
        <View
          style={styles.progress}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={label}
          accessibilityValue={{ min: 0, max: totalSteps, now: step }}
        >
          <View style={styles.bars}>
            {Array.from({ length: totalSteps }, (_, index) => (
              <View
                key={index}
                style={[styles.bar, { backgroundColor: index < step ? colors.primary : colors.border }]}
              />
            ))}
          </View>
          <AppText variant="label" color="textSecondary">
            {label}
          </AppText>
        </View>
      }
    >
      {children}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  progress: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginLeft: spacing.md },
  bars: { flex: 1, maxWidth: 200, flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 5, borderRadius: 3 },
});
