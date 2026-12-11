import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Geofence } from '@/features/geofences';
import type { Position } from '@/features/location';
import type { Watch } from '@/features/watches';
import { useTimeText } from '@/shared/i18n';
import { isInsideCircle } from '@/shared/lib/distances';
import { formatPercent } from '@/shared/lib/formatting';
import { healthColors, metricColors, usePlatformTokens } from '@/shared/theme';

import { DemoBadge, HealthText } from './HealthUi';

/** "Santé" (30 px iOS, 26 px Android) + Démo, then the round bell and settings buttons. */
export function HealthTitleBar({
  unreadCount,
  onOpenNotifications,
  onOpenSettings,
}: {
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
}) {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  return (
    <View style={styles.titleBar}>
      <View style={styles.titleLeft}>
        <HealthText size={tokens.isAndroid ? 26 : 30} weight="extraBold" tracking={-0.4} accessibilityRole="header">
          {t('health.title')}
        </HealthText>
        <DemoBadge />
      </View>
      <View style={styles.titleRight}>
        <RoundButton
          icon="notifications-outline"
          label={unreadCount > 0 ? t('mapTab.notificationsUnread', { count: unreadCount }) : t('health.a11y.notifications')}
          onPress={onOpenNotifications}
          dot={unreadCount > 0}
        />
        <RoundButton icon="settings-outline" label={t('health.a11y.settings')} onPress={onOpenSettings} />
      </View>
    </View>
  );
}

function RoundButton({
  icon,
  label,
  onPress,
  dot = false,
}: {
  icon: 'notifications-outline' | 'settings-outline';
  label: string;
  onPress: () => void;
  dot?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.round, pressed ? styles.pressed : null]}
    >
      <Ionicons name={icon} size={20} color={healthColors.ink} accessible={false} />
      {dot ? <View style={styles.dot} pointerEvents="none" /> : null}
    </Pressable>
  );
}

/**
 * "En sécurité · École · il y a 2 min … Batterie 76 %" (green dot), or
 * "Montre hors ligne depuis 14 h 12 … Batterie 8 %" (orange). From the watch, its last position and its zones.
 */
export function SafetyLine({
  watch,
  position,
  zones,
  onPress,
}: {
  watch: Watch;
  position: Position | undefined;
  zones: readonly Geofence[];
  onPress: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { clock, ago } = useTimeText();

  const offline = !watch.online;
  let text: string;
  if (offline) {
    text = t('health.safety.offline', { time: clock(watch.lastSeenAt) });
  } else if (position) {
    const here = position;
    const zone = zones.find((item) => item.enabled && isInsideCircle(here, item.center, item.radiusM));
    const at = here.recordedAt;
    text = !zone
      ? t('health.safety.atPlace', { place: here.placeLabel, ago: ago(at) })
      : zone.kind === 'home'
        ? t('health.safety.atHome', { ago: ago(at) })
        : zone.kind === 'school'
          ? t('health.safety.atSchool', { ago: ago(at) })
          : t('health.safety.inZone', { zone: zone.name, ago: ago(at) });
  } else {
    text = ago(watch.lastSeenAt);
  }
  const battery = t('health.safety.battery', { percent: formatPercent(watch.battery, i18n.language) });
  const color = offline ? healthColors.watch : healthColors.muted;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${text}. ${battery}`}
      accessibilityHint={t('health.safety.hint', { name: watch.childName })}
      hitSlop={10}
      style={({ pressed }) => [styles.safety, pressed ? styles.pressed : null]}
    >
      <View style={[styles.safetyDot, offline ? styles.offlineDot : styles.safeDot]} />
      <HealthText size={13} weight={offline ? 'bold' : 'semiBold'} color={color} style={styles.flex} numberOfLines={2}>
        {text}
      </HealthText>
      <HealthText size={13} weight={offline ? 'bold' : 'semiBold'} color={color}>
        {battery}
      </HealthText>
      <Ionicons
        name="chevron-forward"
        size={15}
        color={offline ? healthColors.offlineChevron : healthColors.chevron}
        accessible={false}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  titleBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  titleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  titleRight: { flexDirection: 'row', gap: 8 },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: healthColors.surface,
    shadowColor: healthColors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  dot: {
    position: 'absolute',
    right: 10,
    top: 9,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: healthColors.surface,
    backgroundColor: metricColors.heart.strong,
  },
  safety: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
  safetyDot: { width: 8, height: 8, borderRadius: 4, borderWidth: 0 },
  safeDot: {
    backgroundColor: healthColors.safeDot,
    shadowColor: healthColors.safeDot,
    shadowOpacity: 0.6,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  offlineDot: {
    backgroundColor: healthColors.offlineDot,
    shadowColor: healthColors.offlineDot,
    shadowOpacity: 0.6,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
});
