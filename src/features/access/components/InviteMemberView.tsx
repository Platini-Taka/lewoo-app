import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useWatches, type Watch } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import { colors, radius, spacing, usePlatformTokens } from '@/shared/theme';
import {
  AppText,
  Button,
  Checkbox,
  EmptyState,
  ErrorState,
  Field,
  FormError,
  FormScreen,
  FormSubmitArea,
  Icon,
  LoadingState,
  ScreenHeading,
} from '@/shared/ui';

import { useCurrentMember, useInviteMember, useMembers } from '../hooks';
import { inviteFormSchema } from '../schemas';
import type { InviteFormInput } from '../types';

export interface InviteMemberViewProps {
  onBack: () => void;
  /** Invitation sent: back to the Family tab, where the adult shows "Invitation sent". */
  onSent: () => void;
}

const INVITE_ROLES = ['parent', 'viewer'] as const;

/** Invite another adult (admin only): first name, number, role and children followed. */
export function InviteMemberView({ onBack, onSent }: InviteMemberViewProps) {
  const { t } = useTranslation();
  const members = useMembers();
  const me = useCurrentMember();
  const watches = useWatches();

  if (members.data && watches.data && me?.rights.manageMembers && watches.data.length > 0) {
    return <InviteForm watches={watches.data} onBack={onBack} onSent={onSent} />;
  }
  let body;
  if (members.isError || watches.isError) {
    body = (
      <ErrorState
        onRetry={() => {
          void members.refetch();
          void watches.refetch();
        }}
      />
    );
  } else if (members.isPending || watches.isPending) body = <LoadingState />;
  else if (!me?.rights.manageMembers) body = <EmptyState title={t('invite.adminOnly')} icon="lock-closed-outline" />;
  else body = <EmptyState title={t('family.noWatch')} icon="watch-outline" />;
  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('invite.title')} />
      {body}
    </FormScreen>
  );
}

function InviteForm({ watches, onBack, onSent }: { watches: Watch[]; onBack: () => void; onSent: () => void }) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const invite = useInviteMember();
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);

  const { control, handleSubmit } = useForm<InviteFormInput>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: { name: '', phone: '', role: 'parent', watchIds: watches.map((watch) => watch.id) },
    mode: 'onTouched',
  });

  const submit = handleSubmit((values) => {
    const data = inviteFormSchema.parse(values);
    invite.mutate(data, { onSuccess: onSent });
  });

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('invite.title')} subtitle={t('invite.subtitle')} />
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field
            label={t('invite.name')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            maxLength={20}
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
          />
        )}
      />
      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <Field
            ref={phoneRef}
            label={t('invite.phone')}
            prefix="+237"
            placeholder={t('common.phonePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            keyboardType="phone-pad"
            maxLength={12}
            returnKeyType="done"
          />
        )}
      />

      <Controller
        control={control}
        name="role"
        render={({ field }) => (
          <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={t('invite.role')}>
            <AppText variant="label" color="textStrong" accessibilityElementsHidden importantForAccessibility="no">
              {t('invite.role')}
            </AppText>
            {INVITE_ROLES.map((role) => (
              <RoleCard
                key={role}
                title={t(`invite.roles.${role}`)}
                description={t(`invite.roleDetails.${role}`)}
                selected={field.value === role}
                onPress={() => field.onChange(role)}
              />
            ))}
          </View>
        )}
      />

      <Controller
        control={control}
        name="watchIds"
        render={({ field, fieldState }) => (
          <View style={styles.group}>
            <AppText variant="label" color="textStrong" accessibilityRole="header">
              {t('invite.children')}
            </AppText>
            {watches.map((watch) => {
              const checked = field.value.includes(watch.id);
              return (
                <Checkbox
                  key={watch.id}
                  label={watch.childName}
                  checked={checked}
                  onChange={(next) =>
                    field.onChange(next ? [...field.value, watch.id] : field.value.filter((id) => id !== watch.id))
                  }
                />
              );
            })}
            <FormError message={fieldError(fieldState.error?.message)} />
          </View>
        )}
      />

      <FormSubmitArea>
        <FormError message={serverError(invite.error)} />
        <Button label={t('invite.send')} icon="paper-plane-outline" onPress={() => void submit()} loading={invite.isPending} />
      </FormSubmitArea>
    </FormScreen>
  );
}

function RoleCard({
  title,
  description,
  selected,
  onPress,
}: {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { minTouchTarget } = usePlatformTokens();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={title}
      accessibilityHint={description}
      style={({ pressed }) => [
        styles.role,
        { minHeight: minTouchTarget, opacity: pressed ? 0.7 : 1 },
        selected ? styles.roleSelected : null,
      ]}
    >
      <Icon name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? 'primary' : 'textSecondary'} />
      <View style={styles.flex}>
        <AppText variant="bodyStrong" color="text">
          {title}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {description}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  flex: { flex: 1 },
  role: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  roleSelected: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.primaryLight },
});
