import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, type ComponentRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput } from 'react-native';

import { useErrorText } from '@/shared/i18n';
import { fontFamily } from '@/shared/theme';
import { AppText, Button, Checkbox, Field, FormError, PasswordField, ScreenHeading, StepScreen } from '@/shared/ui';

import { useOnboardingProgress, useSignUp } from '../hooks';
import { signUpSchema } from '../schemas';
import type { SignUpInput } from '../types';

import { PasswordStrengthMeter } from './PasswordStrengthMeter';

export interface SignUpStepProps {
  onBack: () => void;
  /** The SMS code was sent: go to step 2. */
  onCodeSent: () => void;
}

/** Step 1: account. The password goes to the (simulated) server only: it is never stored on the phone. */
export function SignUpStep({ onBack, onCodeSent }: SignUpStepProps) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const progress = useOnboardingProgress('sign-up');
  const signUp = useSignUp();
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { control, handleSubmit } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    // acceptedTerms starts unset (unchecked): the schema only accepts true.
    defaultValues: { name: '', phone: '', email: '', password: '' },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' });
  const busy = signUp.isPending;

  const submit = handleSubmit((values) => signUp.mutate(values, { onSuccess: onCodeSent }));

  return (
    <StepScreen
      {...progress}
      onBack={onBack}
      footer={
        <>
          <FormError message={serverError(signUp.error)} />
          <Button label={t('signUp.submit')} onPress={() => void submit()} loading={busy} />
        </>
      }
    >
      <ScreenHeading title={t('signUp.title')} subtitle={t('signUp.subtitle')} />
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field
            label={t('signUp.name')}
            placeholder={t('signUp.namePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            onSubmitEditing={() => phoneRef.current?.focus()}
            editable={!busy}
          />
        )}
      />
      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <Field
            ref={phoneRef}
            label={t('signUp.phone')}
            prefix="+237"
            placeholder={t('common.phonePlaceholder')}
            helper={t('signUp.phoneHelper')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            keyboardType="phone-pad"
            autoComplete="tel-national"
            textContentType="telephoneNumber"
            maxLength={12}
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            editable={!busy}
          />
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <Field
            ref={emailRef}
            label={t('signUp.email')}
            placeholder={t('signUp.emailPlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            editable={!busy}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <PasswordField
            ref={passwordRef}
            label={t('signUp.password')}
            placeholder={t('signUp.passwordPlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            editable={!busy}
          />
        )}
      />
      <PasswordStrengthMeter password={password} />
      <Controller
        control={control}
        name="acceptedTerms"
        render={({ field, fieldState }) => (
          <Checkbox
            checked={field.value === true}
            onChange={(checked) => {
              field.onChange(checked);
              field.onBlur();
            }}
            accessibilityLabel={t('signUp.termsA11y')}
            error={fieldError(fieldState.error?.message)}
            label={
              <AppText variant="caption" color="textStrong">
                {t('signUp.termsBefore')}
                <AppText variant="caption" color="primary" style={styles.bold}>
                  {t('signUp.terms')}
                </AppText>
                {t('signUp.termsAnd')}
                <AppText variant="caption" color="primary" style={styles.bold}>
                  {t('signUp.privacy')}
                </AppText>
                {t('signUp.termsAfter')}
              </AppText>
            }
          />
        )}
      />
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  bold: { fontFamily: fontFamily.bold },
});
