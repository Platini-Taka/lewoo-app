import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useTimeText } from '@/shared/i18n';
import { formatPercent } from '@/shared/lib/formatting';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FormScreen,
  Icon,
  ListRow,
  LoadingState,
  ScreenHeading,
} from '@/shared/ui';

import { useWatches } from '../hooks';
import type { Watch } from '../types';

export interface MyWatchesViewProps {
  /** Only the account administrator adds watches. undefined while the role is loading. */
  isAdmin: boolean | undefined;
  onBack: () => void;
  onOpenWatch: (watch: Watch) => void;
  onAddWatch: () => void;
}

/** Below this level the battery is shown as a warning. */
const LOW_BATTERY = 20;

/** One card per child watch: status, battery, model and firmware. */
export function MyWatchesView({ isAdmin, onBack, onOpenWatch, onAddWatch }: MyWatchesViewProps) {
  const { t } = useTranslation();
  const watches = useWatches();

  let body;
  if (watches.isPending) body = <LoadingState />;
  else if (watches.isError) body = <ErrorState onRetry={() => void watches.refetch()} />;
  else if (watches.data.length === 0) {
    body = <EmptyState title={t('myWatches.empty')} icon="watch-outline" />;
  } else {
    body = watches.data.map((watch) => <WatchCard key={watch.id} watch={watch} onPress={() => onOpenWatch(watch)} />);
  }

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('myWatches.title')} subtitle={t('myWatches.subtitle')} />
      {body}
      <Button label={t('myWatches.add')} icon="add" variant="outline" onPress={onAddWatch} disabled={isAdmin !== true} />
      {isAdmin === undefined ? null : (
        <View style={styles.note}>
          <Icon name="shield-checkmark-outline" size={18} color="textSecondary" />
          <AppText variant="small" color="textSecondary" style={styles.flex}>
            {isAdmin ? t('myWatches.adminNote') : t('myWatches.notAdminNote')}
          </AppText>
        </View>
      )}
    </FormScreen>
  );
}

function WatchCard({ watch, onPress }: { watch: Watch; onPress: () => void }) {
  const { t, i18n } = useTranslation();
  const { clock } = useTimeText();
  const battery = formatPercent(watch.battery, i18n.language);
  const status = watch.online ? t('myWatches.online') : t('myWatches.offlineSince', { time: clock(watch.lastSeenAt) });
  const details = t('myWatches.details', { model: watch.model, firmware: watch.firmware });

  return (
    <Card padding="none">
      <ListRow
        title={watch.childName}
        subtitle={details}
        leading={<Avatar name={watch.childName} decorative tone={watch.online ? 'primary' : 'neutral'} />}
        trailing={
          <View style={styles.trailing}>
            <Badge label={status} tone={watch.online ? 'safe' : 'warning'} />
            <AppText variant="small" color={watch.battery <= LOW_BATTERY ? 'warning' : 'textSecondary'}>
              {t('myWatches.battery', { value: battery })}
            </AppText>
          </View>
        }
        onPress={onPress}
        accessibilityLabel={`${watch.childName}, ${status}, ${t('myWatches.battery', { value: battery })}, ${details}`}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  trailing: { alignItems: 'flex-end', gap: spacing.xs },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
});
