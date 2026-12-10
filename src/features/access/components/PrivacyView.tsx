import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useDeleteAccount } from '@/features/auth';
import { useHealthDataPolicy } from '@/features/health';
import { useClearLocationHistory } from '@/features/location';
import { useErrorText, useTimeText } from '@/shared/i18n';
import { colors, spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  FormError,
  FormScreen,
  Icon,
  ListRow,
  LoadingState,
  ScreenHeading,
  SegmentedControl,
  StatusBanner,
} from '@/shared/ui';
import { usePreferencesStore, type LocationRetentionDays } from '@/store';

import { useLocationViews, useRequestDataExport } from '../hooks';

export interface PrivacyViewProps {
  onBack: () => void;
}

const RETENTION: readonly LocationRetentionDays[] = [7, 30, 90];
type Pending = 'clearHistory' | 'deleteAccount' | null;

/** Privacy and data: retention, export, erase, who viewed the position, account deletion. */
export function PrivacyView({ onBack }: PrivacyViewProps) {
  const { t } = useTranslation();
  const { dayAndClock } = useTimeText();
  const { serverError } = useErrorText();
  const retention = usePreferencesStore((state) => state.locationRetentionDays);
  const setRetention = usePreferencesStore((state) => state.setLocationRetention);
  const views = useLocationViews();
  const healthPolicy = useHealthDataPolicy();
  const exportData = useRequestDataExport();
  const clearHistory = useClearLocationHistory();
  const deleteAccount = useDeleteAccount();
  const [pending, setPending] = useState<Pending>(null);

  let log;
  if (views.isPending) log = <LoadingState />;
  else if (views.isError) log = <ErrorState onRetry={() => void views.refetch()} />;
  else if (views.data.length === 0) {
    log = (
      <View style={styles.padded}>
        <AppText variant="body" color="textSecondary">
          {t('privacy.noViews')}
        </AppText>
      </View>
    );
  } else {
    log = views.data.map((view, index) => (
      <ListRow
        key={view.id}
        title={t('privacy.viewed', { member: view.memberName, child: view.childName })}
        subtitle={dayAndClock(view.viewedAt)}
        showChevron={false}
        divider={index < views.data.length - 1}
      />
    ));
  }

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('privacy.title')} />

      <View style={styles.noListening}>
        <Icon name="eye-outline" color="primaryDark" />
        <AppText variant="body" color="text" style={styles.flex}>
          {t('privacy.noListening')}
        </AppText>
      </View>

      <View style={styles.group}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('privacy.retention')}
        </AppText>
        <SegmentedControl
          options={RETENTION.map((days) => ({ value: String(days), label: t('privacy.days', { count: days }) }))}
          value={String(retention)}
          onChange={(value) => {
            const days = RETENTION.find((item) => String(item) === value);
            if (days) setRetention(days);
          }}
          accessibilityLabel={t('privacy.retention')}
        />
        <AppText variant="small" color="textSecondary">
          {t('privacy.retentionHint', { count: retention })}
        </AppText>
        <Card padding="none">
          <ListRow
            title={t('privacy.healthData')}
            subtitle={t('privacy.healthMetrics')}
            leading={<Icon name="heart-outline" color="primary" />}
            trailing={
              healthPolicy.data ? (
                <AppText variant="bodyStrong" color="text">
                  {t('privacy.days', { count: healthPolicy.data.retentionDays })}
                </AppText>
              ) : undefined
            }
            showChevron={false}
          />
        </Card>
      </View>

      <View style={styles.group}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('privacy.data')}
        </AppText>
        {exportData.isSuccess ? <StatusBanner tone="safe" message={t('privacy.exportRequested')} /> : null}
        {clearHistory.isSuccess ? <StatusBanner tone="safe" message={t('privacy.historyCleared')} /> : null}
        <FormError message={serverError(exportData.error ?? clearHistory.error)} />
        <Button
          label={t('privacy.export')}
          icon="download-outline"
          variant="secondary"
          onPress={() => exportData.mutate()}
          loading={exportData.isPending}
        />
        <Button label={t('privacy.clearHistory')} icon="trash-outline" variant="outline" onPress={() => setPending('clearHistory')} />
      </View>

      <View style={styles.group}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('privacy.whoViewed')}
        </AppText>
        <Card padding="none">{log}</Card>
        <AppText variant="small" color="textSecondary">
          {t('privacy.simulatedLog')}
        </AppText>
      </View>

      <FormError message={serverError(deleteAccount.error)} />
      <Button label={t('privacy.deleteAccount')} icon="person-remove-outline" variant="danger" onPress={() => setPending('deleteAccount')} />

      <ConfirmDialog
        visible={pending === 'clearHistory'}
        tone="danger"
        title={t('privacy.clearTitle')}
        message={t('privacy.clearMessage')}
        confirmLabel={t('privacy.clearConfirm')}
        cancelLabel={t('common.cancel')}
        loading={clearHistory.isPending}
        onCancel={() => setPending(null)}
        onConfirm={() => clearHistory.mutate(undefined, { onSettled: () => setPending(null) })}
      />
      <ConfirmDialog
        visible={pending === 'deleteAccount'}
        tone="danger"
        title={t('privacy.deleteTitle')}
        message={t('privacy.deleteMessage')}
        confirmLabel={t('privacy.deleteConfirm')}
        cancelLabel={t('common.cancel')}
        loading={deleteAccount.isPending}
        typeToConfirm={{ word: t('privacy.deleteWord'), label: t('privacy.deleteTypeLabel', { word: t('privacy.deleteWord') }) }}
        onCancel={() => setPending(null)}
        // Signed out on success: the root layout opens the welcome screen.
        onConfirm={() => deleteAccount.mutate(undefined, { onError: () => setPending(null) })}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: spacing.sm },
  padded: { padding: spacing.lg },
  noListening: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
    padding: spacing.lg,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
  },
});
