import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useSession, useSignOut } from '@/features/auth';
import { useWatches } from '@/features/watches';
import { appVersion } from '@/shared/lib/appInfo';
import { colors, spacing } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  FormScreen,
  Icon,
  LanguageSwitch,
  ListRow,
  LoadingState,
  ScreenHeading,
  type IconName,
} from '@/shared/ui';

import { useCurrentMember, useMembers } from '../hooks';

export interface SettingsViewProps {
  onBack: () => void;
  onSecurity: () => void;
  onAdults: () => void;
  onMyWatches: () => void;
  onNotifications: () => void;
  onSubscription: () => void;
  onPrivacy: () => void;
  onHelp: () => void;
}

/** Account and app settings, sign-out at the bottom. */
export function SettingsView(props: SettingsViewProps) {
  const { t } = useTranslation();
  const session = useSession();
  const members = useMembers();
  const watches = useWatches();
  const me = useCurrentMember();
  const signOut = useSignOut();
  const [confirm, setConfirm] = useState(false);

  let profile;
  if (session.isPending) profile = <LoadingState />;
  else if (session.isError || !session.data) profile = <ErrorState onRetry={() => void session.refetch()} />;
  else {
    profile = (
      <Card style={styles.profile}>
        <Avatar name={session.data.name} size={56} decorative />
        <View style={styles.flex}>
          <AppText variant="subtitle" color="text">
            {session.data.name}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {session.data.phoneMasked}
          </AppText>
        </View>
        {me ? <Badge label={t(`family.roles.${me.role}`)} tone={me.role === 'admin' ? 'info' : 'neutral'} /> : null}
      </Card>
    );
  }

  const plan = session.data?.plan ?? 'free';

  return (
    <FormScreen onBack={props.onBack}>
      <ScreenHeading title={t('settings.title')} />
      {profile}

      <Group title={t('settings.account')}>
        <Row icon="lock-closed-outline" title={t('settings.security')} onPress={props.onSecurity} divider />
        <Row
          icon="people-outline"
          title={t('settings.adults')}
          subtitle={members.data ? t('settings.count', { count: members.data.length }) : undefined}
          onPress={props.onAdults}
          divider
        />
        <Row
          icon="watch-outline"
          title={t('settings.myWatches')}
          subtitle={watches.data ? t('settings.count', { count: watches.data.length }) : undefined}
          onPress={props.onMyWatches}
        />
      </Group>

      <Group title={t('settings.app')}>
        <Row icon="notifications-outline" title={t('settings.notifications')} onPress={props.onNotifications} divider />
        <ListRow
          title={t('settings.language')}
          leading={<RowIcon name="language-outline" />}
          trailing={<LanguageSwitch />}
          showChevron={false}
          divider
        />
        <Row icon="star-outline" title={t('settings.subscription')} subtitle={t(`settings.plans.${plan}`)} onPress={props.onSubscription} />
      </Group>

      <Group title={t('settings.helpPrivacy')}>
        <Row icon="shield-checkmark-outline" title={t('settings.privacy')} onPress={props.onPrivacy} divider />
        <Row icon="help-circle-outline" title={t('settings.help')} onPress={props.onHelp} />
      </Group>

      <Button label={t('settings.signOut')} icon="log-out-outline" variant="danger" onPress={() => setConfirm(true)} />
      <AppText variant="small" color="textSecondary" align="center">
        {t('settings.version', { version: appVersion() })}
      </AppText>

      <ConfirmDialog
        visible={confirm}
        tone="danger"
        title={t('settings.signOutTitle')}
        message={t('settings.signOutMessage')}
        confirmLabel={t('settings.signOut')}
        cancelLabel={t('common.cancel')}
        loading={signOut.isPending}
        onCancel={() => setConfirm(false)}
        // The root layout then sends the signed-out user to the welcome screen.
        onConfirm={() => signOut.mutate(undefined, { onSettled: () => setConfirm(false) })}
      />
    </FormScreen>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <AppText variant="overline" color="textSecondary" accessibilityRole="header">
        {title}
      </AppText>
      <Card padding="none">{children}</Card>
    </View>
  );
}

function RowIcon({ name }: { name: IconName }) {
  return (
    <View style={styles.icon}>
      <Icon name={name} size={20} color="primaryDark" />
    </View>
  );
}

function Row({
  icon,
  title,
  subtitle,
  onPress,
  divider = false,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  onPress: () => void;
  divider?: boolean;
}) {
  return <ListRow title={title} subtitle={subtitle} leading={<RowIcon name={icon} />} onPress={onPress} divider={divider} />;
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  group: { gap: spacing.sm },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
});
