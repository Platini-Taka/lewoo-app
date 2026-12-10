import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDuration } from '@/shared/lib/formatting';
import { useElapsedSeconds } from '@/shared/lib/useElapsedSeconds';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Avatar,
  EmptyState,
  ErrorState,
  FormScreen,
  Icon,
  IconButton,
  LoadingState,
  ScreenHeading,
} from '@/shared/ui';

import { useWatch } from '../hooks';
import { MissingWatchState } from './MissingWatchState';
import type { Watch } from '../types';

export interface VideoCallViewProps {
  watchId: string | undefined;
  onHangUp: () => void;
}

const CONTROL_SIZE = 60;

/**
 * Video call with the watch (simulated: no camera, no network).
 * The watch always rings and shows the call: there is no silent listening.
 */
export function VideoCallView({ watchId, onHangUp }: VideoCallViewProps) {
  const { t } = useTranslation();
  const watch = useWatch(watchId);

  if (watch.data && watch.data.online && watch.data.capabilities.videoCall) {
    return <CallScreen watch={watch.data} onHangUp={onHangUp} />;
  }

  let body;
  if (!watchId) body = <MissingWatchState />;
  else if (watch.isPending) body = <LoadingState />;
  else if (watch.isError) body = <ErrorState onRetry={() => void watch.refetch()} />;
  else if (!watch.data) body = <EmptyState title={t('offline.noWatch')} icon="watch-outline" />;
  else if (!watch.data.capabilities.videoCall) {
    body = <EmptyState title={t('call.unsupported')} icon="videocam-off-outline" />;
  } else {
    body = (
      <EmptyState title={t('call.offline', { name: watch.data.childName })} icon="cloud-offline-outline" />
    );
  }
  return (
    <FormScreen onBack={onHangUp}>
      <ScreenHeading title={t('screens.call')} />
      {body}
    </FormScreen>
  );
}

function CallScreen({ watch, onHangUp }: { watch: Watch; onHangUp: () => void }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const seconds = useElapsedSeconds();
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [speakerOn, setSpeakerOn] = useState(true);
  const network = t(`call.networks.${watch.network.type}`);

  return (
    // Scrolls only when the system text size is very large.
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.screen, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}
    >
      <StatusBar style="light" />
      <View style={styles.header} accessible accessibilityRole="header">
        <AppText variant="title" color="onCall">
          {watch.childName}
        </AppText>
        <AppText variant="caption" color="onCallMuted" accessibilityLabel={t('call.durationA11y', { duration: formatDuration(seconds), network })}>
          {t('call.status', { duration: formatDuration(seconds), network })}
        </AppText>
      </View>

      <View style={styles.video} accessible accessibilityLabel={t('call.childVideoA11y', { name: watch.childName })}>
        <Avatar name={watch.childName} size={128} tone="inverse" decorative />
        <AppText variant="caption" color="onCallMuted">
          {t('call.childVideo')}
        </AppText>
      </View>

      <View style={styles.selfTile} accessible accessibilityLabel={cameraOn ? t('call.selfA11y') : t('call.selfOffA11y')}>
        {cameraOn ? null : <Icon name="videocam-off-outline" size={20} color="onCallMuted" />}
        <AppText variant="small" color="onCall">
          {t('call.you')}
        </AppText>
      </View>

      <View style={styles.privacy}>
        <Icon name="eye-outline" size={16} color="onCallMuted" />
        <AppText variant="small" color="onCallMuted" style={styles.flex}>
          {t('call.visible', { name: watch.childName })}
        </AppText>
      </View>

      <View style={styles.controls}>
        <IconButton
          icon={micOn ? 'mic-outline' : 'mic-off-outline'}
          accessibilityLabel={micOn ? t('call.micOff') : t('call.micOn')}
          variant="onDark"
          size={CONTROL_SIZE}
          selected={!micOn}
          onPress={() => setMicOn((value) => !value)}
        />
        <IconButton
          icon={cameraOn ? 'videocam-outline' : 'videocam-off-outline'}
          accessibilityLabel={cameraOn ? t('call.cameraOff') : t('call.cameraOn')}
          variant="onDark"
          size={CONTROL_SIZE}
          selected={!cameraOn}
          onPress={() => setCameraOn((value) => !value)}
        />
        <IconButton
          icon={speakerOn ? 'volume-high-outline' : 'volume-low-outline'}
          accessibilityLabel={t('call.speaker')}
          variant="onDark"
          size={CONTROL_SIZE}
          selected={speakerOn}
          onPress={() => setSpeakerOn((value) => !value)}
        />
        <IconButton icon="call" accessibilityLabel={t('call.hangUp')} variant="hangUp" size={CONTROL_SIZE} onPress={onHangUp} />
      </View>
      <AppText variant="small" color="onCallMuted" align="center">
        {t('call.dataNote')}
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.callBackground },
  screen: { flexGrow: 1, gap: spacing.lg, paddingHorizontal: spacing.lg },
  header: { alignItems: 'center', gap: spacing.xs },
  video: {
    flex: 1,
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.callVideo,
  },
  selfTile: {
    position: 'absolute',
    right: spacing.xl,
    top: 140,
    width: 92,
    height: 124,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.callTileBorder,
    backgroundColor: colors.callTile,
  },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  controls: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' },
});
