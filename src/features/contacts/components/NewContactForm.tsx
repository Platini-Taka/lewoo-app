import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type ComponentRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, View } from 'react-native';

import { MissingWatchState, useWatch as useWatchQuery, type WatchCapabilities } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import { spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  ChoiceGroup,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  FormError,
  FormScreen,
  FormSubmitArea,
  ListRow,
  LoadingState,
  ScreenHeading,
  StatusBanner,
  Toggle,
} from '@/shared/ui';

import { useContacts, useCreateContact } from '../hooks';
import { firstFreeSosSlot } from '../rules';
import { contactFormSchema } from '../schemas';
import type { Contact, ContactFormInput, NewContact } from '../types';

export interface NewContactFormProps {
  watchId: string | undefined;
  onBack: () => void;
  onSaved: () => void;
}

/** New phone-book contact. Only saved contacts can call the watch. */
export function NewContactForm({ watchId, onBack, onSaved }: NewContactFormProps) {
  const { t } = useTranslation();
  const watch = useWatchQuery(watchId);
  const contacts = useContacts(watchId);

  if (watch.data && contacts.data) {
    return (
      <ContactForm
        watchId={watch.data.id}
        capabilities={watch.data.capabilities}
        contacts={contacts.data}
        onBack={onBack}
        onSaved={onSaved}
      />
    );
  }
  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('newContact.title')} />
      {!watchId ? (
        <MissingWatchState />
      ) : watch.isError || contacts.isError ? (
        <ErrorState
          onRetry={() => {
            void watch.refetch();
            void contacts.refetch();
          }}
        />
      ) : watch.isPending || contacts.isPending ? (
        <LoadingState />
      ) : (
        <EmptyState title={t('offline.noWatch')} icon="watch-outline" />
      )}
    </FormScreen>
  );
}

function ContactForm({
  watchId,
  capabilities,
  contacts,
  onBack,
  onSaved,
}: {
  watchId: string;
  capabilities: WatchCapabilities;
  contacts: Contact[];
  onBack: () => void;
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const create = useCreateContact();
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const sosContacts = contacts
    .filter((contact): contact is Contact & { sosOrder: NonNullable<Contact['sosOrder']> } => contact.sosOrder !== null)
    .sort((a, b) => a.sosOrder - b.sosOrder);
  const freeSlot = firstFreeSosSlot(contacts, capabilities);
  // Every SOS slot taken: by default the last number is replaced (as in the mockups).
  const [replaceId, setReplaceId] = useState<string | null>(sosContacts[sosContacts.length - 1]?.id ?? null);
  const [pending, setPending] = useState<NewContact | null>(null);
  const bookFull = contacts.length >= capabilities.maxContacts;

  const { control, handleSubmit } = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: '', phone: '', canCall: true, isSos: false },
    mode: 'onTouched',
  });
  const isSos = useWatch({ control, name: 'isSos' });
  const replaced = sosContacts.find((contact) => contact.id === replaceId);

  const send = (input: NewContact) => create.mutate(input, { onSuccess: onSaved, onSettled: () => setPending(null) });

  const submit = handleSubmit((values) => {
    const data = contactFormSchema.parse(values);
    const base = { watchId, name: data.name, phone: data.phone, canCall: data.canCall };
    if (!data.isSos) return send({ ...base, sosOrder: null });
    if (freeSlot !== null) return send({ ...base, sosOrder: freeSlot });
    if (!replaced) return undefined;
    // Replacing an SOS number changes who the watch calls in an emergency: ask first.
    setPending({ ...base, sosOrder: replaced.sosOrder, replacesSosContactId: replaced.id });
    return undefined;
  });

  const sosSubtitle = !isSos
    ? t('newContact.sosHint')
    : freeSlot !== null
      ? t('newContact.sosSlot', { order: freeSlot, max: capabilities.maxSosNumbers })
      : t('newContact.sosFull', { max: capabilities.maxSosNumbers });

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('newContact.title')} subtitle={t('newContact.subtitle')} />
      <View style={styles.counter} accessible>
        <AppText variant="label" color="textStrong">
          {t('newContact.book')}
        </AppText>
        <AppText variant="bodyStrong" color={bookFull ? 'warning' : 'primary'}>
          {t('newContact.count', { count: contacts.length, max: capabilities.maxContacts })}
        </AppText>
      </View>
      {bookFull ? <StatusBanner tone="warning" message={t('newContact.full', { max: capabilities.maxContacts })} /> : null}

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field
            label={t('newContact.name')}
            placeholder={t('newContact.namePlaceholder')}
            helper={t('newContact.nameHelper')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            maxLength={20}
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
            editable={!bookFull}
          />
        )}
      />
      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <Field
            ref={phoneRef}
            label={t('newContact.phone')}
            prefix="+237"
            placeholder={t('common.phonePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            keyboardType="phone-pad"
            maxLength={12}
            returnKeyType="done"
            editable={!bookFull}
          />
        )}
      />

      <Card padding="none" style={styles.toggles}>
        <Controller
          control={control}
          name="canCall"
          render={({ field }) => (
            <ListRow
              title={t('newContact.canCall')}
              subtitle={t('newContact.canCallHint')}
              showChevron={false}
              divider
              trailing={
                <Toggle value={field.value} onValueChange={field.onChange} accessibilityLabel={t('newContact.canCall')} />
              }
            />
          )}
        />
        <Controller
          control={control}
          name="isSos"
          render={({ field }) => (
            <ListRow
              title={t('newContact.sos')}
              subtitle={sosSubtitle}
              showChevron={false}
              trailing={
                <Toggle value={field.value} onValueChange={field.onChange} accessibilityLabel={t('newContact.sos')} />
              }
            />
          )}
        />
      </Card>
      {isSos && freeSlot === null && sosContacts.length > 0 ? (
        <ChoiceGroup
          label={t('newContact.replaceWhich')}
          options={sosContacts.map((contact) => ({
            value: contact.id,
            label: t('newContact.sosOption', { order: contact.sosOrder, name: contact.name }),
          }))}
          value={replaceId}
          onChange={setReplaceId}
          layout="pills"
          helper={replaced ? t('newContact.replaceHelper', { name: replaced.name }) : undefined}
        />
      ) : null}

      <FormSubmitArea>
        <FormError message={serverError(create.error)} />
        <Button
          label={t('newContact.save')}
          onPress={() => void submit()}
          loading={create.isPending && pending === null}
          disabled={bookFull}
        />
      </FormSubmitArea>

      <ConfirmDialog
        visible={pending !== null}
        tone="danger"
        title={t('newContact.confirmTitle', { name: replaced?.name ?? '' })}
        message={t('newContact.confirmMessage', { name: replaced?.name ?? '', order: replaced?.sosOrder ?? '' })}
        confirmLabel={t('newContact.confirm')}
        cancelLabel={t('common.cancel')}
        loading={create.isPending}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) send(pending);
        }}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  counter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggles: { paddingHorizontal: spacing.lg },
});
