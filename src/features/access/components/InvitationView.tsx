import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useErrorText } from '@/shared/i18n';
import { isAppError } from '@/shared/lib/errors';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FormError,
  FormScreen,
  FormSubmitArea,
  Icon,
  LoadingState,
  ScreenHeading,
  StatusBanner,
} from '@/shared/ui';

import { useInvitation, useRespondToInvitation } from '../hooks';
import type { Invitation } from '../types';

export interface InvitationViewProps {
  token: string | undefined;
  onBack: () => void;
  /** Accepted: sign-up if the guest has no account yet, otherwise the map (decided by the route). */
  onAccepted: () => void;
  onDeclined: () => void;
}

const RIGHTS = {
  parent: ['location', 'alerts', 'messages'],
  viewer: ['location', 'sosOnly'],
} as const;

/** Invitation received by another adult (lewoo://invitation/<token>). */
export function InvitationView({ token, onBack, onAccepted, onDeclined }: InvitationViewProps) {
  const { t } = useTranslation();
  const invitation = useInvitation(token);

  let body;
  if (invitation.data) {
    return <InvitationDetails invitation={invitation.data} onBack={onBack} onAccepted={onAccepted} onDeclined={onDeclined} />;
  }
  if (!token || (isAppError(invitation.error) && invitation.error.code === 'not_found')) {
    body = <EmptyState title={t('invitation.notFound')} icon="mail-unread-outline" />;
  } else if (invitation.isError) body = <ErrorState onRetry={() => void invitation.refetch()} />;
  else body = <LoadingState />;
  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('invitation.title')} />
      {body}
    </FormScreen>
  );
}

function InvitationDetails({
  invitation,
  onBack,
  onAccepted,
  onDeclined,
}: {
  invitation: Invitation;
  onBack: () => void;
  onAccepted: () => void;
  onDeclined: () => void;
}) {
  const { t } = useTranslation();
  const { serverError } = useErrorText();
  const respond = useRespondToInvitation();
  const [confirmDecline, setConfirmDecline] = useState(false);
  const children = joinNames(invitation.childNames, t('invitation.and'));
  const pending = invitation.status === 'pending';
  const answer = (accept: boolean) =>
    respond.mutate(
      { token: invitation.token, accept },
      { onSuccess: accept ? onAccepted : onDeclined, onSettled: () => setConfirmDecline(false) },
    );

  return (
    <FormScreen onBack={onBack}>
      <View style={styles.avatars} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Avatar name={invitation.inviterName} size={64} tone="primary" decorative />
        <Icon name="arrow-forward" size={22} color="textSecondary" />
        <Avatar name={invitation.childNames[0] ?? ''} size={64} tone="peach" decorative />
      </View>
      <ScreenHeading title={t('invitation.message', { name: invitation.inviterName, children })} />
      <View style={styles.role}>
        <Badge label={t('invitation.role', { role: t(`invite.roles.${invitation.role}`) })} tone="info" />
      </View>

      <Card style={styles.rights}>
        <AppText variant="label" color="textStrong" accessibilityRole="header">
          {t('invitation.rightsTitle')}
        </AppText>
        {RIGHTS[invitation.role].map((right) => (
          <View key={right} style={styles.right}>
            <Icon name="checkmark-circle" size={18} color="safe" />
            <AppText variant="body" color="text" style={styles.flex}>
              {t(`invitation.rights.${right}`)}
            </AppText>
          </View>
        ))}
      </Card>
      <StatusBanner tone="info" message={t('invitation.leave')} />
      {pending ? null : <StatusBanner tone="warning" message={t('invitation.answered')} />}

      <FormSubmitArea>
        <FormError message={serverError(respond.error)} />
        <Button
          label={t('invitation.accept')}
          icon="checkmark"
          onPress={() => answer(true)}
          loading={respond.isPending && !confirmDecline}
          disabled={!pending}
        />
        <Button
          label={t('invitation.decline')}
          variant="outline"
          onPress={() => setConfirmDecline(true)}
          disabled={!pending || respond.isPending}
        />
      </FormSubmitArea>

      <ConfirmDialog
        visible={confirmDecline}
        tone="danger"
        title={t('invitation.declineTitle')}
        message={t('invitation.declineMessage', { name: invitation.inviterName })}
        confirmLabel={t('invitation.decline')}
        cancelLabel={t('common.cancel')}
        loading={respond.isPending}
        onCancel={() => setConfirmDecline(false)}
        onConfirm={() => answer(false)}
      />
    </FormScreen>
  );
}

/** "Nathan", "Nathan et Grâce", "Nathan, Grâce et Léa". */
function joinNames(names: readonly string[], and: string): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`;
}

const styles = StyleSheet.create({
  avatars: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md, marginTop: spacing.lg },
  role: { flexDirection: 'row' },
  rights: { gap: spacing.sm },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
