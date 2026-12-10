import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useContacts, type Contact } from '@/features/contacts';
import { useSelectedWatch } from '@/features/watches';
import { colors, spacing } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FormError,
  ErrorState,
  Icon,
  ListRow,
  LoadingState,
  TabScreen,
  TextLink,
  type AvatarTone,
  type BadgeTone,
} from '@/shared/ui';

import { useErrorText } from '@/shared/i18n';

import { useCurrentMember, useMembers, useRemoveMember, useTransferAdmin } from '../hooks';
import type { Member, MemberRole } from '../types';

export interface FamilyViewProps {
  onInvite: () => void;
  onAddContact: () => void;
}

const ROLE_STYLE: Record<MemberRole, { badge: BadgeTone; avatar: AvatarTone }> = {
  admin: { badge: 'info', avatar: 'primary' },
  parent: { badge: 'safe', avatar: 'neutral' },
  viewer: { badge: 'warning', avatar: 'peach' },
};

/** Family tab: SOS numbers in call order, adults allowed in the app, the watch phone book. */
export function FamilyView({ onInvite, onAddContact }: FamilyViewProps) {
  const { t } = useTranslation();
  const selected = useSelectedWatch();
  const watch = selected.watch;
  const contacts = useContacts(watch?.id);
  const members = useMembers();
  const me = useCurrentMember();

  const refresh = () => {
    void contacts.refetch();
    void members.refetch();
  };

  let body;
  if (selected.isPending || (watch && contacts.isPending) || members.isPending) body = <LoadingState />;
  else if (selected.isError || contacts.isError || members.isError) body = <ErrorState onRetry={refresh} />;
  else if (!watch) body = <EmptyState title={t('family.noWatch')} icon="watch-outline" />;
  else {
    const list = contacts.data ?? [];
    const sos = list
      .filter((contact): contact is Contact & { sosOrder: 1 | 2 | 3 } => contact.sosOrder !== null)
      .sort((a, b) => a.sosOrder - b.sosOrder);
    const book = list.filter((contact) => contact.sosOrder === null);
    const max = watch.capabilities.maxContacts;
    const full = list.length >= max;
    const canManageContacts = me?.rights.manageContacts === true;

    body = (
      <>
        <Section
          title={t('family.sosTitle', { count: sos.length, max: watch.capabilities.maxSosNumbers })}
          aside={<AppText variant="small" color="textSecondary">{t('family.callOrder')}</AppText>}
        >
          {sos.length === 0 ? (
            <View style={styles.padded}>
              <AppText variant="body" color="textSecondary">
                {t('family.noSos')}
              </AppText>
            </View>
          ) : (
            sos.map((contact, index) => (
              <ListRow
                key={contact.id}
                title={contact.name}
                subtitle={contact.phoneMasked}
                leading={
                  <View style={styles.sosPill}>
                    <AppText variant="label" color="onSos">
                      {String(contact.sosOrder)}
                    </AppText>
                  </View>
                }
                showChevron={false}
                divider={index < sos.length - 1}
              />
            ))
          )}
        </Section>

        <Section
          title={t('family.adultsTitle')}
          aside={me?.rights.manageMembers ? <TextLink label={t('family.invite')} onPress={onInvite} /> : null}
        >
          {(members.data ?? []).map((member, index, all) => (
            <MemberRow
              key={member.id}
              member={member}
              isMe={member.id === me?.id}
              manageable={me?.role === 'admin' && member.id !== me.id && member.role !== 'admin'}
              divider={index < all.length - 1}
            />
          ))}
        </Section>

        <Section title={t('family.bookTitle', { count: list.length, max })}>
          {book.length === 0 ? (
            <View style={styles.padded}>
              <AppText variant="body" color="textSecondary">
                {t('family.emptyBook')}
              </AppText>
            </View>
          ) : (
            book.map((contact, index) => (
              <ListRow
                key={contact.id}
                title={contact.name}
                subtitle={contact.phoneMasked}
                leading={<Avatar name={contact.name} size={36} tone="neutral" decorative />}
                trailing={
                  contact.canCall ? (
                    <Badge label={t('family.canCall')} tone="safe" icon="call-outline" />
                  ) : (
                    <Badge label={t('family.cannotCall')} tone="neutral" />
                  )
                }
                showChevron={false}
                divider={index < book.length - 1}
              />
            ))
          )}
        </Section>
        <Button
          label={t('family.addContact')}
          icon="add"
          variant="outline"
          onPress={onAddContact}
          disabled={full || !canManageContacts}
        />
        {full || !canManageContacts ? (
          <View style={styles.note}>
            <Icon name="information-circle-outline" size={18} color="textSecondary" />
            <AppText variant="small" color="textSecondary" style={styles.flex}>
              {full ? t('family.bookFull', { max }) : t('family.noContactRight')}
            </AppText>
          </View>
        ) : null}
      </>
    );
  }

  return (
    <TabScreen title={t('tabs.family')} onRefresh={refresh}>
      {body}
    </TabScreen>
  );
}

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header" style={styles.flex}>
          {title}
        </AppText>
        {aside}
      </View>
      <Card padding="none">{children}</Card>
    </View>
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
  padded: { padding: spacing.lg },
  sosPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sos,
  },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  actions: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  actionsDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
});
