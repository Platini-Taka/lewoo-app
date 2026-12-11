import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useActiveSos } from '@/features/alerts';
import { useAuthState, useResetOnboarding, useSignOut } from '@/features/auth';
import { useSelectWatch, useSelectedWatch } from '@/features/watches';
import { spacing, usePlatformTokens } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Card,
  EmptyState,
  ErrorState,
  Icon,
  IconButton,
  ListRow,
  LoadingState,
} from '@/shared/ui';
import { SCENARIOS, useScenario } from '@/store';

/**
 * Hidden developer menu (long press on the map title or the catalog title): simulated scenario and selected child.
 * In a production build __DEV__ is false: the route only redirects and DevMenuScreen is dropped by the minifier.
 */
function DevMenuScreen() {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const [scenario, setScenario] = useScenario();
  const { watch, watches, isPending, isError, refetch } = useSelectedWatch();
  const selectWatch = useSelectWatch();
  const auth = useAuthState();
  const signOut = useSignOut();
  const resetOnboarding = useResetOnboarding();
  const activeSos = useActiveSos({ enabled: auth.status === 'signedIn' });

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: tokens.background }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.flex}>
            <AppText variant={tokens.header.titleVariant} accessibilityRole="header">
              {t('dev.title')}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {t('dev.devOnly')}
            </AppText>
          </View>
          <IconButton icon="close" accessibilityLabel={t('dev.close')} onPress={() => router.back()} />
        </View>

        <Card padding="none" style={styles.list}>
          <ListRow
            title={t('dev.catalog.title')}
            subtitle={t('dev.catalog.description')}
            leading={<Icon name="grid-outline" color="primary" />}
            onPress={() => router.push('/catalog')}
            divider
          />
          <ListRow
            title={t('healthGallery.title')}
            subtitle={t('healthGallery.description')}
            leading={<Icon name="fitness-outline" color="primary" />}
            onPress={() => router.push('/health-components')}
          />
        </Card>

        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('devScreens.title')}
        </AppText>
        <Card padding="none" style={styles.list}>
          <ListRow
            title={t('devScreens.notifications')}
            leading={<Icon name="notifications-outline" color="primary" />}
            onPress={() => router.push('/notifications')}
            divider
          />
          <ListRow
            title={t('devScreens.sos')}
            subtitle={activeSos ? undefined : t('devScreens.sosHint')}
            leading={<Icon name="alert-circle-outline" color="sos" />}
            onPress={
              activeSos
                ? () => router.push({ pathname: '/sos/[alertId]', params: { alertId: activeSos.id } })
                : undefined
            }
            divider
          />
          <ListRow
            title={t('devScreens.offline')}
            subtitle={t('devScreens.offlineHint')}
            leading={<Icon name="cloud-offline-outline" color="primary" />}
            onPress={() => router.push('/watch/offline')}
            divider
          />
          <ListRow
            title={t('devScreens.newGeofence')}
            leading={<Icon name="locate-outline" color="primary" />}
            onPress={() => router.push('/watch/new-geofence')}
            divider
          />
          <ListRow
            title={t('devScreens.newContact')}
            leading={<Icon name="person-add-outline" color="primary" />}
            onPress={() => router.push('/watch/new-contact')}
            divider
          />
          <ListRow
            title={t('devScreens.history')}
            leading={<Icon name="time-outline" color="primary" />}
            onPress={() => router.push('/position/history')}
            divider
          />
          <ListRow
            title={t('devScreens.call')}
            leading={<Icon name="videocam-outline" color="primary" />}
            onPress={() => router.push('/call')}
            divider
          />
          <ListRow
            title={t('devScreens.activity')}
            leading={<Icon name="walk-outline" color="primary" />}
            onPress={() => router.push('/watch/activity')}
            divider
          />
          <ListRow
            title={t('devScreens.myWatches')}
            leading={<Icon name="watch-outline" color="primary" />}
            onPress={() => router.push('/watch/my-watches')}
            divider
          />
          <ListRow
            title={t('devScreens.linkError')}
            leading={<Icon name="qr-code-outline" color="primary" />}
            onPress={() => router.push('/watch/link-error')}
            divider
          />
          <ListRow
            title={t('devScreens.invitation')}
            subtitle="lewoo://invitation/demo-invitation"
            leading={<Icon name="mail-open-outline" color="primary" />}
            onPress={() => router.push({ pathname: '/invitation/[token]', params: { token: 'demo-invitation' } })}
            divider
          />
          <ListRow
            title={t('devScreens.healthConsent')}
            leading={<Icon name="heart-outline" color="primary" />}
            onPress={() => router.push('/health-consent')}
          />
        </Card>

        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('devSession.title')}
        </AppText>
        <Card padding="none" style={styles.list}>
          <ListRow
            title={t('devSession.status', { status: t(`devSession.statuses.${auth.status}`) })}
            subtitle={auth.step ? t('devSession.step', { step: auth.step }) : undefined}
            leading={<Icon name="person-circle-outline" color="primary" />}
            showChevron={false}
            divider
          />
          <ListRow
            title={t('devSession.signOut')}
            subtitle={t('devSession.signOutHint')}
            leading={<Icon name="log-out-outline" color="primary" />}
            showChevron={false}
            onPress={() => {
              signOut.mutate();
              router.back();
            }}
            divider
          />
          <ListRow
            title={t('devSession.resetOnboarding')}
            subtitle={t('devSession.resetOnboardingHint')}
            leading={<Icon name="refresh-outline" color="primary" />}
            showChevron={false}
            onPress={() => {
              resetOnboarding();
              router.back();
            }}
          />
        </Card>

        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('dev.scenario')}
        </AppText>
        <Card padding="none" style={styles.list}>
          {SCENARIOS.map((name, index) => (
            <ListRow
              key={name}
              title={t(`dev.scenarios.${name}.title`)}
              subtitle={t(`dev.scenarios.${name}.description`)}
              selected={name === scenario}
              showChevron={false}
              trailing={name === scenario ? <Icon name="checkmark-circle" color="primary" /> : null}
              onPress={() => setScenario(name)}
              divider={index < SCENARIOS.length - 1}
            />
          ))}
        </Card>

        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('dev.child')}
        </AppText>
        <Card padding="none" style={styles.list}>
          {isPending ? (
            <LoadingState />
          ) : isError ? (
            <ErrorState onRetry={() => void refetch()} />
          ) : watches.length === 0 ? (
            <EmptyState title={t('dev.noWatch')} icon="watch-outline" />
          ) : (
            watches.map((item, index) => (
              <ListRow
                key={item.id}
                title={item.childName}
                leading={<Avatar name={item.childName} size={36} tone={index === 0 ? 'primary' : 'peach'} decorative />}
                selected={item.id === watch?.id}
                showChevron={false}
                trailing={item.id === watch?.id ? <Icon name="checkmark-circle" color="primary" /> : null}
                onPress={() => selectWatch(item.id)}
                divider={index < watches.length - 1}
              />
            ))
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function DevMenuUnavailable() {
  return <Redirect href="/" />;
}

export default __DEV__ ? DevMenuScreen : DevMenuUnavailable;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xxxl },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.sm },
  flex: { flex: 1 },
  list: { paddingHorizontal: spacing.lg },
});
