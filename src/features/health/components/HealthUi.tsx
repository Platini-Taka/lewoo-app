import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { fontFamily, healthColors, metricColors, withAlpha, type FontWeightName, type MetricKey } from '@/shared/theme';

import type { MetricStatus } from '../types';

/* Small building blocks of the health screens (mockup "Santé (nouveau)"). Light theme only. */

export interface HealthTextProps extends TextProps {
  size: number;
  weight?: FontWeightName;
  color?: string;
  /** Negative for the big figures (800 weight). */
  tracking?: number;
  align?: TextStyle['textAlign'];
  lineHeight?: number;
}

/** Text of the health screens: Plus Jakarta Sans, follows the system text size (up to 1.6×). */
export function HealthText({
  size,
  weight = 'medium',
  color = healthColors.ink,
  tracking,
  align,
  lineHeight,
  style,
  ...rest
}: HealthTextProps) {
  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.6}
      style={[
        {
          fontFamily: fontFamily[weight],
          fontSize: size,
          lineHeight: lineHeight ?? Math.round(size * 1.35),
          color,
          letterSpacing: tracking,
          textAlign: align,
        },
        style,
      ]}
      {...rest}
    />
  );
}

/** Ionicons used for each measure (one line-icon set in the whole app). */
export const METRIC_ICONS = {
  heart: 'heart-outline',
  oxygen: 'water-outline',
  temperature: 'thermometer-outline',
  sleep: 'moon-outline',
  activity: 'walk-outline',
} as const satisfies Record<MetricKey, string>;

export function MetricIcon({ metric, size = 20, color }: { metric: MetricKey; size?: number; color: string }) {
  return <Ionicons name={METRIC_ICONS[metric]} size={size} color={color} accessible={false} importantForAccessibility="no" />;
}

/** Top of every health screen: wash of the measure colour fading to the page, with a soft white halo. */
export function HealthBackground({
  metric,
  style,
  children,
}: {
  metric: MetricKey;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  return (
    <View style={style}>
      <LinearGradient
        colors={[metricColors[metric].wash, healthColors.page]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="halo" cx="50" cy="32" rx="70" ry="45" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={healthColors.surface} stopOpacity={0.85} />
            <Stop offset="0.7" stopColor={healthColors.surface} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#halo)" />
      </Svg>
      {children}
    </View>
  );
}

/** "Démo" pill: visible on every health screen while the data is simulated. */
export function DemoBadge() {
  const { t } = useTranslation();
  return (
    <View style={styles.demo}>
      <HealthText size={12} weight="extraBold" color={healthColors.demoInk} lineHeight={16}>
        {t('health.demo')}
      </HealthText>
    </View>
  );
}

/** White sheet overlapping the coloured top by 26 px. */
export function HealthSheet({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.sheet, style]}>{children}</View>;
}

/** "Mesures indicatives, pas un avis médical." at the bottom of every health screen. */
export function MedicalNote() {
  const { t } = useTranslation();
  return (
    <HealthText size={12} color={healthColors.muted} align="center" lineHeight={17}>
      {t('health.medicalNote')}
    </HealthText>
  );
}

const STATUS_COLOR: Record<Exclude<MetricStatus, 'unmeasured'>, string> = {
  usual: healthColors.ok,
  watch: healthColors.watch,
};

export function statusColor(status: MetricStatus): string {
  return status === 'unmeasured' ? healthColors.muted : STATUS_COLOR[status];
}

/** 14 px face in the status colour: smiling (usual) or straight mouth (to watch). */
export function StatusFace({
  status,
  size = 14,
  accessibilityLabel,
}: {
  status: Exclude<MetricStatus, 'unmeasured'>;
  size?: number;
  accessibilityLabel: string;
}) {
  const color = STATUS_COLOR[status];
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel} testID={`status-face-${status}`}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="11" fill={color} />
        <Circle cx="8.8" cy="9.8" r="1.4" fill={healthColors.surface} />
        <Circle cx="15.2" cy="9.8" r="1.4" fill={healthColors.surface} />
        <Path
          d={status === 'usual' ? 'M8.5 14.2c1.9 1.8 5.1 1.8 7 0' : 'M8.8 15h6.4'}
          fill="none"
          stroke={healthColors.surface}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

/** "À retenir": tinted card with a 4 px bar in the measure colour. */
export function Highlight({ metric, text }: { metric: MetricKey; text: string }) {
  const { t } = useTranslation();
  const ink = metricColors[metric].ink;
  return (
    <View style={[styles.highlight, { backgroundColor: withAlpha(ink, 0.07) }]} accessible>
      <View style={[styles.highlightBar, { backgroundColor: ink }]} />
      <View style={styles.flex}>
        <HealthText size={12.5} weight="extraBold" color={ink}>
          {t('health.highlightTitle')}
        </HealthText>
        <HealthText size={13.5} color={healthColors.ink} lineHeight={20}>
          {text}
        </HealthText>
      </View>
    </View>
  );
}

/** Three columns separated by thin lines: value (18 px, 800) and a grey label. */
export function StatsRow({ items }: { items: { value: string; label: string }[] }) {
  return (
    <View style={styles.stats}>
      {items.map((item, index) => (
        <View
          key={`${item.label}-${index}`}
          style={[styles.stat, index > 0 ? styles.statDivider : null]}
          accessible
          accessibilityLabel={`${item.value} ${item.label}`}
        >
          <HealthText size={18} weight="extraBold" tracking={-0.2}>
            {item.value}
          </HealthText>
          <HealthText size={12} color={healthColors.muted} lineHeight={16}>
            {item.label}
          </HealthText>
        </View>
      ))}
    </View>
  );
}

/** "À propos de cette mesure". */
export function AboutCard({ text }: { text: string }) {
  const { t } = useTranslation();
  return (
    <View style={styles.about} accessible>
      <Ionicons name="information-circle-outline" size={18} color={healthColors.muted} accessible={false} />
      <View style={styles.flex}>
        <HealthText size={13} weight="extraBold">
          {t('health.aboutTitle')}
        </HealthText>
        <HealthText size={13} color={healthColors.aboutText} lineHeight={19}>
          {text}
        </HealthText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  demo: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9,
    backgroundColor: healthColors.demoBg,
  },
  sheet: {
    flexGrow: 1,
    marginTop: -26,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: healthColors.surface,
    shadowColor: healthColors.shadow,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  highlight: { flexDirection: 'row', gap: 12, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16 },
  highlightBar: { width: 4, borderRadius: 2 },
  stats: { flexDirection: 'row', marginHorizontal: -12 },
  stat: { flex: 1, paddingHorizontal: 12 },
  statDivider: { borderLeftWidth: 1, borderLeftColor: healthColors.line },
  about: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: healthColors.aboutBg,
  },
});
