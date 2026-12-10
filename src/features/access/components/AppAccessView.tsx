import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useErrorText } from '@/shared/i18n';
import { colors, spacing } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  FormError,
  FormScreen,
  ListRow,
  LoadingState,
  ScreenHeading,
  TextLink,
  type AvatarTone,
  type BadgeTone,
} from '@/shared/ui';

import { useCurrentMember, useMembers, useRemoveMember, useTransferAdmin } from '../hooks';
import type { Member, MemberRole } from '../types';

export interface AppAccessViewProps {
  onBack: () => void;
  onInvite: () => void;
}

const ROLE_STYLE: Record<MemberRole, { badge: BadgeTone; avatar: AvatarTone }> = {
  admin: { badge: 'info', avatar: 'primary' },
  parent: { badge: 'safe', avatar: 'neutral' },
  viewer: { badge: 'warning', avatar: 'peach' },
};

/** Settings › App access: the adults who can follow the children, their role and rights. */
export function AppAccessView({ onBack, onInvite }: AppAccessViewProps) {
  const { t } = useTranslation();
  const members = useMembers();
  const me = useCurrentMember();

  let body;
  if (members.isPending) body = <LoadingState />;
  else if (members.isError) body = <ErrorState onRetry={() => void members.refetch()} />;
  else {
    body = (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <AppText variant="overline" color="textSecondary" accessibilityRole="header" style={styles.flex}>
            {t('family.adultsTitle')}
          </AppText>
          {me?.rights.manageMembers ? <TextLink label={t('family.invite')} onPress={onInvite} /> : null}
        </View>
        <Card padding="none">
          {members.data.map((member, index, all) => (
            <MemberRow
              key={member.id}
              member={member}
              isMe={member.id === me?.id}
              manageable={me?.role === 'admin' && member.id !== me.id && member.role !== 'admin'}
              divider={index < all.length - 1}
            />
          ))}
        </Card>
      </View>
    );
  }

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('settings.adults')} subtitle={t('appAccess.subtitle')} />
      {body}
    </FormScreen>
  );
}

function MemberRow({
  member,
  isMe,
  manageable,
  divider,
}: {
  member: Member;
  isMe: boolean;
  /** The admin can remove this adult or hand over the admin role. */
  manageable: boolean;
  divider: boolean;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const role = t(`family.roles.${member.role}`);
  const rights = t(`family.rights.${member.role}`);
  const name = isMe ? t('family.me', { name: member.name }) : member.name;
  return (
    <>
      <ListRow
        title={name}
        subtitle={member.status === 'invited' ? t('family.invited') : rights}
        leading={<Avatar name={member.name} size={36} tone={ROLE_STYLE[member.role].avatar} decorative />}
        trailing={<Badge label={role} tone={ROLE_STYLE[member.role].badge} />}
        showChevron={false}
        divider={divider && !open}
        onPress={manageable ? () => setOpen((value) => !value) : undefined}
        accessibilityLabel={manageable ? t('memberActions.manage', { name: member.name }) : undefined}
      />
      {manageable && open ? <MemberActions member={member} divider={divider} /> : null}
    </>
  );
}

/** Admin actions on another adult, each confirmed first. */
function MemberActions({ member, divider }: { member: Member; divider: boolean }) {
  const { t } = useTranslation();
  const { serverError } = useErrorText();
  const remove = useRemoveMember();
  const transfer = useTransferAdmin();
  const [confirm, setConfirm] = useState<'remove' | 'transfer' | null>(null);
  const invited = member.status === 'invited';
  const params = { name: member.name };

  return (
    <View style={[styles.actions, divider ? styles.actionsDivider : null]}>
      <FormError message={serverError(remove.error ?? transfer.error)} />
      {invited ? null : (
        <Button
          label={t('memberActions.transfer')}
          icon="swap-horizontal-outline"
          variant="outline"
          onPress={() => setConfirm('transfer')}
        />
      )}
      <Button
        label={invited ? t('memberActions.cancelInvite') : t('memberActions.remove')}
        icon="person-remove-outline"
        variant="danger"
        onPress={() => setConfirm('remove')}
      />
      <ConfirmDialog
        visible={confirm === 'remove'}
        tone="danger"
        title={t('memberActions.removeTitle', params)}
        message={t('memberActions.removeMessage', params)}
        confirmLabel={invited ? t('memberActions.cancelInvite') : t('memberActions.remove')}
        cancelLabel={t('common.cancel')}
        loading={remove.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => remove.mutate(member.id, { onSettled: () => setConfirm(null) })}
      />
      <ConfirmDialog
        visible={confirm === 'transfer'}
        tone="danger"
        title={t('memberActions.transferTitle', params)}
        message={t('memberActions.transferMessage', params)}
        confirmLabel={t('memberActions.transferConfirm')}
        cancelLabel={t('common.cancel')}
        loading={transfer.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => transfer.mutate(member.id, { onSettled: () => setConfirm(null) })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  actions: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  actionsDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
});
