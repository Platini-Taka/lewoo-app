import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTimeText } from '@/shared/i18n';
import { formatPercent } from '@/shared/lib/formatting';
import { colors, spacing, type ColorName } from '@/shared/theme';
import { AppText, Icon, type IconName } from '@/shared/ui';

import type { Alert } from '../types';

interface Look {
  icon: IconName;
  color: ColorName;
  background: string;
}

function lookOf(alert: Alert): Look {
  switch (alert.type) {
    case 'sos':
      return { icon: 'alert-circle-outline', color: 'sos', background: colors.sosBackground };
    case 'geofence_enter':
      return { icon: 'enter-outline', color: 'safeText', background: colors.safeBackground };
    case 'geofence_exit':
      return { icon: 'exit-outline', color: 'warning', background: colors.warningBackground };
    case 'low_battery':
      return { icon: 'battery-dead-outline', color: 'warning', background: colors.warningBackground };
    case 'offline':
      return { icon: 'cloud-offline-outline', color: 'textStrong', background: colors.surfaceMuted };
    case 'message':
      return {
        icon: alert.details.kind === 'voice' ? 'mic-outline' : 'chatbubble-outline',
        color: 'primary',
        background: colors.primaryLight,
      };
  }
}

export interface AlertRowProps {
  alert: Alert;
  childName: string;
  /** Who took charge of an SOS, if anyone. */
  handledByName?: string;
  onPress: () => void;
  divider: boolean;
}

/** One notification: coloured icon by type, text, time, indigo dot when unread. */
export function AlertRow({ alert, childName, handledByName, onPress, divider }: AlertRowProps) {
  const { t, i18n } = useTranslation();
  const { clock, dayAndClock } = useTimeText();
  const look = lookOf(alert);

  let title: string;
  let subtitle: string | undefined;
  switch (alert.type) {
    case 'sos':
      title = handledByName
        ? t('notifications.sosHandled', { name: childName, by: handledByName })
        : t('notifications.sos', { name: childName });
      subtitle = t('notifications.sosPlace', {
        place: alert.details.position.placeLabel,
        source: t(`sources.${alert.details.position.source}`),
        accuracy: Math.round(alert.details.position.accuracyM),
      });
      break;
    case 'geofence_enter':
      title = t('notifications.zoneEnter', { name: childName, zone: alert.details.geofenceName });
      subtitle = t('notifications.zone', { zone: alert.details.geofenceName });
      break;
    case 'geofence_exit':
      title = t('notifications.zoneExit', { name: childName, zone: alert.details.geofenceName });
      subtitle = t('notifications.zone', { zone: alert.details.geofenceName });
      break;
    case 'low_battery':
      title = t('notifications.battery', { name: childName });
      subtitle = t('notifications.batteryLeft', { percent: formatPercent(alert.details.batteryLevel, i18n.language) });
      break;
    case 'offline':
      title = t('notifications.offline', { name: childName });
      subtitle = t('notifications.lastSeen', { time: dayAndClock(alert.details.lastSeenAt) });
      break;
    case 'message':
      title =
        alert.details.kind === 'voice'
          ? t('notifications.voice', { name: childName })
          : t('notifications.text', { name: childName });
      subtitle = undefined;
      break;
  }

  const time = clock(alert.createdAt);
  const label = [title, subtitle, time, alert.read ? undefined : t('notifications.unread')].filter(Boolean).join(', ');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, divider ? styles.divider : null, pressed ? styles.pressed : null]}
    >
      <View style={[styles.icon, { backgroundColor: look.background }]}>
        <Icon name={look.icon} size={20} color={look.color} />
      </View>
      <View style={styles.text}>
        <AppText variant={alert.read ? 'body' : 'bodyStrong'}>{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={styles.meta}>
        <AppText variant="small" color="textSecondary">
          {time}
        </AppText>
        {alert.read ? null : <View style={styles.dot} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingVertical: spacing.md, minHeight: 56 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth * 2, borderBottomColor: colors.divider },
  pressed: { opacity: 0.7 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  meta: { alignItems: 'flex-end', gap: spacing.sm },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary },
});
