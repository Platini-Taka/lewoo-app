import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type ComponentRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, View } from 'react-native';

import { useErrorText } from '@/shared/i18n';
import { colors } from '@/shared/theme';
import {
  AppText,
  Avatar,
  Button,
  ChoiceGroup,
  EmptyState,
  Field,
  FormError,
  ScreenHeading,
  StatusBanner,
  StepScreen,
  type ChoiceOption,
} from '@/shared/ui';

import { useCreateWatch } from '../hooks';
import { childProfileSchema } from '../schemas';
import type { ChildProfileFormInput, GuardianRelation, MobileOperator, Watch } from '../types';

export interface ChildProfileStepProps {
  step: number;
  totalSteps: number;
  /** From steps 3 and 4. Missing: the watch must be linked first. */
  linkId: string | null;
  operator: MobileOperator | null;
  firstPositionAt: string | null;
  onBack?: () => void;
  /** Back to step 4 when the link is missing. */
  onLinkWatch: () => void;
  onCreated: (watch: Watch) => void;
}

/** Step 5: who wears the watch. "Finish" creates the (simulated) watch. */
export function ChildProfileStep({ linkId, operator, onLinkWatch, ...props }: ChildProfileStepProps) {
  const { t } = useTranslation();
  if (!linkId || !operator) {
    return (
      <StepScreen step={props.step} totalSteps={props.totalSteps} onBack={props.onBack}>
        <EmptyState
          title={t('childProfile.missingLink')}
          icon="watch-outline"
          action={{ label: t('linkWatch.submit'), onPress: onLinkWatch }}
        />
      </StepScreen>
    );
  }
  return <ChildProfileForm {...props} linkId={linkId} operator={operator} />;
}

function secondsSince(iso: string): number {
  return Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
}

function ChildProfileForm({
  step,
  totalSteps,
  linkId,
  operator,
  firstPositionAt,
  onBack,
  onCreated,
}: Omit<ChildProfileStepProps, 'linkId' | 'operator' | 'onLinkWatch'> & { linkId: string; operator: MobileOperator }) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const create = useCreateWatch();
  const simRef = useRef<ComponentRef<typeof TextInput>>(null);
  // Time since the first position, when the screen opens.
  const [secondsAgo] = useState(() => (firstPositionAt ? secondsSince(firstPositionAt) : null));
  const { control, handleSubmit } = useForm<ChildProfileFormInput>({
    resolver: zodResolver(childProfileSchema),
    defaultValues: { childName: '', simPhone: '' },
    mode: 'onTouched',
  });
  const childName = useWatch({ control, name: 'childName' }).trim();

  const relations: ChoiceOption<GuardianRelation>[] = [
    { value: 'mother', label: t('childProfile.relations.mother') },
    { value: 'father', label: t('childProfile.relations.father') },
    { value: 'guardian', label: t('childProfile.relations.guardian') },
  ];

  const submit = handleSubmit((values) => {
    const data = childProfileSchema.parse(values);
    create.mutate({ linkId, operator, ...data }, { onSuccess: onCreated });
  });

  return (
    <StepScreen
      step={step}
      totalSteps={totalSteps}
      onBack={onBack}
      footer={
        <>
          <FormError message={serverError(create.error)} />
          <Button label={t('childProfile.submit')} onPress={() => void submit()} loading={create.isPending} />
        </>
      }
    >
      <StatusBanner
        message={
          secondsAgo != null
            ? t('childProfile.connected', { seconds: secondsAgo })
            : t('childProfile.connectedNoTime')
        }
      />
      <ScreenHeading title={t('childProfile.title')} />
      {/* Optional photo: placeholder only, no gallery access in this phase. */}
      <View style={styles.photoRow}>
        <View style={styles.photo} accessible accessibilityLabel={t('childProfile.photoA11y')}>
          {childName ? (
            <Avatar name={childName} size={72} decorative />
          ) : (
            <AppText variant="label" color="primary">
              {t('childProfile.photo')}
            </AppText>
          )}
        </View>
        <AppText variant="caption" color="textSecondary" style={styles.photoText}>
          {t('childProfile.photoHelper')}
        </AppText>
      </View>
      <Controller
        control={control}
        name="childName"
        render={({ field, fieldState }) => (
          <Field
            label={t('childProfile.childName')}
            placeholder={t('childProfile.childNamePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            autoCapitalize="words"
            autoComplete="off"
            maxLength={20}
            returnKeyType="next"
            onSubmitEditing={() => simRef.current?.focus()}
            editable={!create.isPending}
          />
        )}
      />
      <Controller
        control={control}
        name="simPhone"
        render={({ field, fieldState }) => (
          <Field
            ref={simRef}
            label={t('childProfile.sim')}
            prefix="+237"
            placeholder={t('common.phonePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            keyboardType="phone-pad"
            autoComplete="off"
            maxLength={12}
            returnKeyType="done"
            editable={!create.isPending}
          />
        )}
      />
      <Controller
        control={control}
        name="relation"
        render={({ field, fieldState }) => (
          <ChoiceGroup
            label={t('childProfile.relation')}
            options={relations}
            value={field.value}
            onChange={field.onChange}
            layout="pills"
            error={fieldError(fieldState.error?.message)}
          />
        )}
      />
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoText: { flex: 1 },
});
