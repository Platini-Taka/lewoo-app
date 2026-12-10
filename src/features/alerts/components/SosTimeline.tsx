import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useTimeText } from '@/shared/i18n';
import { colors, spacing } from '@/shared/theme';
import { AppText, Card } from '@/shared/ui';

import type { SosEvent } from '../types';

const DOT: Record<string, string> = {
  pressed: colors.sos,
  alert_sent: colors.sos,
  sms_fallback: colors.textSecondary,
  no_answer: colors.warning,
  in_progress: colors.primary,
  answered: colors.safe,
  handled: colors.safe,
};

export interface SosTimelineProps {
  events: readonly SosEvent[];
  /** Name of an adult from its member id ("Papa"), or "You". */
  memberName: (memberId: string) => string;
  currentMemberId: string | undefined;
}

/** Time-stamped steps of an SOS: button, alert, calls, who took charge. */
export function SosTimeline({ events, memberName, currentMemberId }: SosTimelineProps) {
  const { t } = useTranslation();
  const { clock } = useTimeText();

  const text = (event: SosEvent): string => {
    switch (event.kind) {
      case 'pressed':
        return t('sos.events.pressed', { source: t(`sources.${event.source}`) });
      case 'alert_sent':
        return t('sos.events.alertSent', { count: event.recipientCount });
      case 'sms_fallback':
        return t('sos.events.smsFallback');
      case 'call':
        return t(`sos.events.call.${event.status}`, { name: event.contactName });
      case 'handled':
        return event.memberId === currentMemberId
          ? t('sos.events.handledByYou')
          : t('sos.events.handled', { name: memberName(event.memberId) });
    }
  };

  return (
    <Card style={styles.card}>
      <AppText variant="overline" color="textSecondary" accessibilityRole="header">
        {t('sos.timeline')}
      </AppText>
      {events.map((event, index) => (
        <View key={`${event.kind}-${index}`} style={styles.row} accessible>
          <View
            style={[styles.dot, { backgroundColor: DOT[event.kind === 'call' ? event.status : event.kind] }]}
          />
          <AppText variant="caption" color="textSecondary" style={styles.time}>
            {clock(event.at)}
          </AppText>
          <AppText variant="caption" color="text" style={styles.text}>
            {text(event)}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  time: { width: 64 },
  text: { flex: 1 },
});
