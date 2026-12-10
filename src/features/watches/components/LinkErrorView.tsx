import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { AppText, Button, Card, FormScreen, Icon, ScreenHeading, TextLink } from '@/shared/ui';

export interface LinkErrorViewProps {
  onBack: () => void;
  onRetryScan: () => void;
  onEnterCode: () => void;
  onContactSupport: () => void;
}

const CAUSES = ['otherApp', 'alreadyLinked', 'blurry'] as const;
type Cause = (typeof CAUSES)[number];

/** The scanned or typed code matches no watch: the 3 usual causes and what to do. */
export function LinkErrorView({ onBack, onRetryScan, onEnterCode, onContactSupport }: LinkErrorViewProps) {
  const { t } = useTranslation();

  const text = (cause: Cause) => {
    switch (cause) {
      case 'otherApp':
        return { title: t('linkError.causes.otherApp.title'), fix: t('linkError.causes.otherApp.fix') };
      case 'alreadyLinked':
        return { title: t('linkError.causes.alreadyLinked.title'), fix: t('linkError.causes.alreadyLinked.fix') };
      case 'blurry':
        return { title: t('linkError.causes.blurry.title'), fix: t('linkError.causes.blurry.fix') };
    }
  };

  return (
    <FormScreen onBack={onBack}>
      <View style={styles.icon}>
        <Icon name="qr-code-outline" size={32} color="warning" />
      </View>
      <ScreenHeading title={t('linkError.title')} subtitle={t('linkError.subtitle')} />
      <Card padding="none">
        {CAUSES.map((cause, index) => {
          const { title, fix } = text(cause);
          return (
            <View
              key={cause}
              style={[styles.cause, index < CAUSES.length - 1 ? styles.divider : null]}
              accessible
              accessibilityLabel={`${index + 1}. ${title}. ${fix}`}
            >
              <View style={styles.number}>
                <AppText variant="label" color="primaryDark">
                  {String(index + 1)}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="bodyStrong" color="text">
                  {title}
                </AppText>
                <AppText variant="small" color="textSecondary">
                  {fix}
                </AppText>
              </View>
            </View>
          );
        })}
      </Card>
      <View style={styles.actions}>
        <Button label={t('linkError.retryScan')} icon="scan-outline" onPress={onRetryScan} />
        <Button label={t('linkError.enterCode')} variant="outline" icon="keypad-outline" onPress={onEnterCode} />
        <View style={styles.support}>
          <TextLink label={t('linkError.support')} onPress={onContactSupport} />
        </View>
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.warningBackground,
  },
  cause: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  number: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  flex: { flex: 1, gap: 2 },
  actions: { gap: spacing.sm },
  support: { alignItems: 'center' },
});
