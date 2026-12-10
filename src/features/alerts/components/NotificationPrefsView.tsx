import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { AppText, Card, FormScreen, Icon, ListRow, ScreenHeading, Toggle } from '@/shared/ui';
import { usePreferencesStore, type NotificationPreference } from '@/store';

export interface NotificationPrefsViewProps {
  onBack: () => void;
}

const ALERTS: readonly NotificationPreference[] = ['zones', 'lowBattery', 'offline', 'messages'];
const DELIVERY: readonly NotificationPreference[] = ['quietHours', 'smsFallback', 'eveningSummary'];

/** Which alerts reach this phone. SOS is always on. Saved on the phone, kept after a restart. */
export function NotificationPrefsView({ onBack }: NotificationPrefsViewProps) {
  const { t } = useTranslation();
  const notifications = usePreferencesStore((state) => state.notifications);
  const setNotification = usePreferencesStore((state) => state.setNotification);

  const row = (key: NotificationPreference, index: number, list: readonly NotificationPreference[]) => (
    <ListRow
      key={key}
      title={t(`notificationPrefs.items.${key}.title`)}
      subtitle={t(`notificationPrefs.items.${key}.hint`)}
      showChevron={false}
      divider={index < list.length - 1}
      trailing={
        <Toggle
          value={notifications[key]}
          onValueChange={(value) => setNotification(key, value)}
          accessibilityLabel={t(`notificationPrefs.items.${key}.title`)}
        />
      }
    />
  );

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('notificationPrefs.title')} subtitle={t('notificationPrefs.subtitle')} />

      <Card style={styles.sos} accessibilityLabel={`${t('notificationPrefs.sosTitle')}. ${t('notificationPrefs.sosLocked')}`}>
        <View style={styles.sosIcon}>
          <Icon name="alert-circle" color="sos" />
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong" color="text">
            {t('notificationPrefs.sosTitle')}
          </AppText>
          <AppText variant="small" color="textSecondary">
            {t('notificationPrefs.sosLocked')}
          </AppText>
        </View>
        <Icon name="lock-closed" size={20} color="textSecondary" />
      </Card>

      <View style={styles.group}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('notificationPrefs.alerts')}
        </AppText>
        <Card padding="none" style={styles.list}>
          {ALERTS.map(row)}
        </Card>
      </View>
      <View style={styles.group}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('notificationPrefs.delivery')}
        </AppText>
        <Card padding="none" style={styles.list}>
          {DELIVERY.map(row)}
        </Card>
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  sos: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderColor: colors.sosBorder },
  sosIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sosBackground,
  },
  flex: { flex: 1 },
  group: { gap: spacing.sm },
  list: { paddingHorizontal: spacing.lg },
});
