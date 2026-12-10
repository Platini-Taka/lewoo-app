import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useErrorText, useTimeText } from '@/shared/i18n';
import { minutesBetween } from '@/shared/lib/dates';
import { formatDistance, formatPercent } from '@/shared/lib/formatting';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FormError,
  FormScreen,
  Icon,
  LoadingState,
  ProgressRing,
  ScreenHeading,
  StatusBanner,
} from '@/shared/ui';

import { useSendReward, useWatch, useWatchActivity } from '../hooks';
import { MissingWatchState } from './MissingWatchState';
import type { Watch, WatchActivity } from '../types';

export interface ActivityViewProps {
  watchId: string | undefined;
  onBack: () => void;
}

const CHART_HEIGHT = 96;

/** Steps, distance, exercise, the week and last night's sleep. Indicative, not medical. */
export function ActivityView({ watchId, onBack }: ActivityViewProps) {
  const { t } = useTranslation();
  const watch = useWatch(watchId);
  const activity = useWatchActivity(watchId);
  const name = watch.data?.childName;

  let body;
  if (!watchId) body = <MissingWatchState />;
  else if (watch.isPending || activity.isPending) body = <LoadingState />;
  else if (watch.isError || activity.isError) {
    body = (
      <ErrorState
        onRetry={() => {
          void watch.refetch();
          void activity.refetch();
        }}
      />
    );
  } else if (!watch.data) body = <EmptyState title={t('offline.noWatch')} icon="watch-outline" />;
  else if (!activity.data) {
    body = <EmptyState title={t('activity.empty', { name: watch.data.childName })} icon="walk-outline" />;
  } else body = <ActivityDetails watch={watch.data} activity={activity.data} />;

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={name ? t('activity.title', { name }) : t('screens.activity')} subtitle={t('activity.disclaimer')} />
      {body}
    </FormScreen>
  );
}

function ActivityDetails({ watch, activity }: { watch: Watch; activity: WatchActivity }) {
  const { t, i18n } = useTranslation();
  const { clock } = useTimeText();
  const { serverError } = useErrorText();
  const reward = useSendReward();
  const number = (value: number) => value.toLocaleString(i18n.language);
  const progress = activity.steps / activity.stepGoal;
  const percent = formatPercent(Math.min(100, progress * 100), i18n.language);
  const sleepMin = activity.sleep ? minutesBetween(activity.sleep.bedtimeAt, activity.sleep.wakeUpAt) : 0;

  return (
    <>
      <Card style={styles.ringCard}>
        <ProgressRing progress={progress} accessibilityLabel={t('activity.ringA11y', { percent })}>
          <AppText variant="title" color="text">
            {percent}
          </AppText>
          <AppText variant="bodyStrong" color="textStrong">
            {t('activity.steps', { count: activity.steps, value: number(activity.steps) })}
          </AppText>
          <AppText variant="small" color="textSecondary">
            {t('activity.goal', { value: number(activity.stepGoal) })}
          </AppText>
        </ProgressRing>
      </Card>

      <View style={styles.figures}>
        <Card style={styles.figure} accessibilityLabel={`${formatDistance(activity.distanceM, i18n.language)} ${t('activity.distance')}`}>
          <AppText variant="headline" color="text">
            {formatDistance(activity.distanceM, i18n.language)}
          </AppText>
          <AppText variant="small" color="textSecondary">
            {t('activity.distance')}
          </AppText>
        </Card>
        <Card style={styles.figure} accessibilityLabel={t('activity.exerciseA11y', { count: activity.exerciseMin })}>
          <AppText variant="headline" color="text">
            {t('activity.minutes', { count: activity.exerciseMin })}
          </AppText>
          <AppText variant="small" color="textSecondary">
            {t('activity.exercise')}
          </AppText>
        </Card>
      </View>

      <WeekChart week={activity.week} number={number} />

      <Card style={styles.sleep}>
        <View style={styles.sleepIcon}>
          <Icon name="moon-outline" color="primaryDark" />
        </View>
        <View style={styles.flex}>
          <AppText variant="label" color="textSecondary">
            {t('activity.sleep')}
          </AppText>
          {activity.sleep ? (
            <>
              <AppText variant="headline" color="text">
                {t('activity.sleepDuration', { hours: Math.floor(sleepMin / 60), minutes: String(sleepMin % 60).padStart(2, '0') })}
              </AppText>
              <AppText variant="small" color="textSecondary">
                {t('activity.sleepRange', { bedtime: clock(activity.sleep.bedtimeAt), wakeUp: clock(activity.sleep.wakeUpAt) })}
              </AppText>
            </>
          ) : (
            <AppText variant="body" color="textSecondary">
              {t('activity.noSleep')}
            </AppText>
          )}
        </View>
      </Card>

      {reward.isSuccess ? (
        <StatusBanner tone="safe" message={t('activity.rewardSent', { name: watch.childName })} />
      ) : null}
      <FormError message={serverError(reward.error)} />
      <Button
        label={t('activity.reward')}
        icon="star-outline"
        variant="secondary"
        onPress={() => reward.mutate({ watchId: watch.id, reward: 'star' })}
        loading={reward.isPending}
        disabled={!watch.online}
        accessibilityHint={watch.online ? t('activity.rewardHint', { name: watch.childName }) : t('activity.rewardOffline')}
      />
    </>
  );
}

/** One bar per day (single series: no legend). Today in the main colour, with its value. */
function WeekChart({ week, number }: { week: WatchActivity['week']; number: (value: number) => string }) {
  const { t, i18n } = useTranslation();
  const max = Math.max(1, ...week.map((item) => item.steps));
  const dayName = (day: string, weekday: 'narrow' | 'long') =>
    new Date(`${day}T12:00:00`).toLocaleDateString(i18n.language, { weekday });
  const summary = week.map((item) => `${dayName(item.day, 'long')} ${number(item.steps)}`).join(', ');

  return (
    <Card style={styles.week} accessibilityLabel={t('activity.weekA11y', { summary })}>
      <AppText variant="label" color="textSecondary">
        {t('activity.week')}
      </AppText>
      <View style={styles.bars}>
        {week.map((item, index) => {
          const today = index === week.length - 1;
          return (
            <View key={item.day} style={styles.barColumn}>
              <AppText variant="small" color="textSecondary" style={today ? null : styles.hidden}>
                {number(item.steps)}
              </AppText>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height: Math.max(4, (item.steps / max) * CHART_HEIGHT) },
                    { backgroundColor: today ? colors.primary : colors.chartBarMuted },
                  ]}
                />
              </View>
              <AppText variant="small" color={today ? 'text' : 'textSecondary'}>
                {dayName(item.day, 'narrow').toUpperCase()}
              </AppText>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  ringCard: { alignItems: 'center', paddingVertical: spacing.xl },
  figures: { flexDirection: 'row', gap: spacing.sm },
  figure: { flex: 1, gap: spacing.xs },
  week: { gap: spacing.md },
  bars: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.xs },
  barColumn: { flex: 1, alignItems: 'center', gap: spacing.xs },
  barTrack: { height: CHART_HEIGHT, justifyContent: 'flex-end' },
  // Rounded data end, flat on the baseline.
  bar: { width: 18, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  hidden: { opacity: 0 },
  sleep: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sleepIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  flex: { flex: 1 },
});
