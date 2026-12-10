import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useCurrentMember } from '@/features/access';
import { ChildSwitcher, useSelectWatch, useSelectedWatch } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FormError,
  Icon,
  IconButton,
  ListRow,
  LoadingState,
  TabScreen,
  TextLink,
} from '@/shared/ui';

import { useContacts, useMoveSosContact } from '../hooks';
import type { Contact } from '../types';

export interface EmergencyContactsViewProps {
  onAddContact: () => void;
  onAddWatch: () => void;
}

type SosContact = Contact & { sosOrder: NonNullable<Contact['sosOrder']> };

/**
 * Contacts tab: the numbers the watch calls on SOS (in order), then the phone book.
 * Adults with access to the app are managed in Settings › App access.
 */
export function EmergencyContactsView({ onAddContact, onAddWatch }: EmergencyContactsViewProps) {
  const { t } = useTranslation();
  const { serverError } = useErrorText();
  const selected = useSelectedWatch();
  const selectWatch = useSelectWatch();
  const watch = selected.watch;
  const contacts = useContacts(watch?.id);
  const me = useCurrentMember();
  const move = useMoveSosContact();
  const [reordering, setReordering] = useState(false);

  const refresh = () => {
    void selected.refetch();
    void contacts.refetch();
  };

  let body;
  if (selected.isPending || (watch && contacts.isPending)) body = <LoadingState />;
  else if (selected.isError || contacts.isError) body = <ErrorState onRetry={refresh} />;
  else if (!watch) {
    body = (
      <EmptyState
        title={t('family.noWatch')}
        icon="watch-outline"
        action={{ label: t('myWatches.add'), onPress: onAddWatch }}
      />
    );
  } else {
    const list = contacts.data ?? [];
    const sos = list
      .filter((contact): contact is SosContact => contact.sosOrder !== null)
      .sort((a, b) => a.sosOrder - b.sosOrder);
    const book = list.filter((contact) => contact.sosOrder === null);
    const max = watch.capabilities.maxContacts;
    const full = list.length >= max;
    const canManage = me?.rights.manageContacts === true;

    body = (
      <>
        {selected.watches.length > 1 ? (
          <ChildSwitcher watches={selected.watches} selectedId={watch.id} onSelect={selectWatch} />
        ) : null}

        <View style={styles.sosInfo} accessible>
          <Icon name="call-outline" size={18} color="sosDark" />
          <AppText variant="caption" color="sosDark" style={styles.flex}>
            {t('contactsTab.sosInfo', { name: watch.childName })}
          </AppText>
        </View>

        <Section
          title={t('contactsTab.sosTitle', { count: sos.length, max: watch.capabilities.maxSosNumbers })}
          aside={
            canManage && sos.length > 1 ? (
              <TextLink
                label={reordering ? t('contactsTab.reorderDone') : t('contactsTab.reorder')}
                onPress={() => setReordering((value) => !value)}
              />
            ) : null
          }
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
                    <AppText variant="label" color="sos">
                      {String(contact.sosOrder)}
                    </AppText>
                  </View>
                }
                trailing={
                  reordering ? (
                    <View style={styles.moves}>
                      <IconButton
                        icon="arrow-up"
                        variant="tonal"
                        accessibilityLabel={t('contactsTab.moveUp', { name: contact.name })}
                        disabled={index === 0 || move.isPending}
                        onPress={() => move.mutate({ contactId: contact.id, direction: 'up' })}
                      />
                      <IconButton
                        icon="arrow-down"
                        variant="tonal"
                        accessibilityLabel={t('contactsTab.moveDown', { name: contact.name })}
                        disabled={index === sos.length - 1 || move.isPending}
                        onPress={() => move.mutate({ contactId: contact.id, direction: 'down' })}
                      />
                    </View>
                  ) : undefined
                }
                showChevron={false}
                divider={index < sos.length - 1}
              />
            ))
          )}
        </Section>
        <FormError message={serverError(move.error)} />

        <Section title={t('contactsTab.bookTitle', { count: list.length, max })}>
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
        <Button label={t('family.addContact')} icon="add" onPress={onAddContact} disabled={full || !canManage} />
        {full || !canManage ? (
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
    <TabScreen title={t('contactsTab.title')} onRefresh={refresh}>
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

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  padded: { padding: spacing.lg },
  sosInfo: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.sosBackground,
  },
  sosPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sosBackground,
  },
  moves: { flexDirection: 'row', gap: spacing.xs },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
});
