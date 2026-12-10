import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type ComponentRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { TextInput } from 'react-native';

import { DEV_SMS_CODE } from '@/shared/config/dev';
import { useErrorText } from '@/shared/i18n';
import {
  AppText,
  Button,
  CodeInput,
  Field,
  FormError,
  FormScreen,
  FormSubmitArea,
  PasswordField,
  ScreenHeading,
  TextLink,
} from '@/shared/ui';

import { useRequestPasswordReset, useResetPassword } from '../hooks';
import { resetPasswordFormSchema, resetPhoneFormSchema } from '../schemas';
import type { CodeChallenge, ResetPasswordFormInput, ResetPhoneFormInput } from '../types';

import { PasswordStrengthMeter } from './PasswordStrengthMeter';

export interface ForgotPasswordViewProps {
  /** Signed-in "Password and security" uses a different title. */
  mode?: 'forgot' | 'change';
  onBack: () => void;
  /** Password changed. */
  onDone: () => void;
}

/** Number → SMS code → new password (strength meter, typed twice). */
export function ForgotPasswordView({ mode = 'forgot', onBack, onDone }: ForgotPasswordViewProps) {
  const { t } = useTranslation();
  const [sent, setSent] = useState<{ phone: string; challenge: CodeChallenge } | null>(null);

  return (
    <FormScreen onBack={sent ? () => setSent(null) : onBack}>
      <ScreenHeading
        title={mode === 'forgot' ? t('forgotPassword.title') : t('forgotPassword.changeTitle')}
        subtitle={sent ? t('forgotPassword.codeSent', { phone: sent.challenge.phoneMasked }) : t('forgotPassword.subtitle')}
      />
      {sent ? (
        <ResetStep phone={sent.phone} codeLength={sent.challenge.codeLength} onEditPhone={() => setSent(null)} onDone={onDone} />
      ) : (
        <PhoneStep onSent={(phone, challenge) => setSent({ phone, challenge })} />
      )}
    </FormScreen>
  );
}

function PhoneStep({ onSent }: { onSent: (phone: string, challenge: CodeChallenge) => void }) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const request = useRequestPasswordReset();
  const { control, handleSubmit } = useForm<ResetPhoneFormInput>({
    resolver: zodResolver(resetPhoneFormSchema),
    defaultValues: { phone: '' },
    mode: 'onTouched',
  });
  const submit = handleSubmit((values) => {
    const { phone } = resetPhoneFormSchema.parse(values);
    request.mutate(phone, { onSuccess: (challenge) => onSent(phone, challenge) });
  });

  return (
    <>
      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <Field
            label={t('forgotPassword.phone')}
            prefix="+237"
            placeholder={t('common.phonePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            keyboardType="phone-pad"
            maxLength={12}
            returnKeyType="send"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      <FormSubmitArea>
        <FormError message={serverError(request.error)} />
        <Button label={t('forgotPassword.sendCode')} onPress={() => void submit()} loading={request.isPending} />
      </FormSubmitArea>
    </>
  );
}

function ResetStep({
  phone,
  codeLength,
  onEditPhone,
  onDone,
}: {
  phone: string;
  codeLength: number;
  onEditPhone: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const reset = useResetPassword();
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { control, handleSubmit } = useForm<ResetPasswordFormInput>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { code: '', password: '', confirm: '' },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' });
  const submit = handleSubmit(({ code, password: value }) =>
    reset.mutate({ phone, code, password: value }, { onSuccess: onDone }),
  );

  return (
    <>
      <Controller
        control={control}
        name="code"
        render={({ field, fieldState }) => (
          <>
            <CodeInput
              value={field.value}
              onChange={(code) => {
                if (reset.isError) reset.reset();
                field.onChange(code);
              }}
              length={codeLength}
              accessibilityLabel={t('forgotPassword.codeA11y', { count: codeLength })}
              hasError={Boolean(fieldState.error) || reset.isError}
              autoFocus
            />
            <FormError message={fieldError(fieldState.error?.message)} />
          </>
        )}
      />
      {DEV_SMS_CODE ? (
        <AppText variant="caption" color="textSecondary">
          {t('devHints.smsCode', { code: DEV_SMS_CODE })}
        </AppText>
      ) : null}
      <TextLink label={t('forgotPassword.editPhone')} onPress={onEditPhone} />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <PasswordField
            label={t('forgotPassword.newPassword')}
            placeholder={t('signUp.passwordPlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
          />
        )}
      />
      <PasswordStrengthMeter password={password} />
      <Controller
        control={control}
        name="confirm"
        render={({ field, fieldState }) => (
          <PasswordField
            ref={confirmRef}
            label={t('forgotPassword.confirm')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            returnKeyType="done"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      <FormSubmitArea>
        <FormError message={serverError(reset.error)} />
        <Button label={t('forgotPassword.submit')} onPress={() => void submit()} loading={reset.isPending} />
      </FormSubmitArea>
    </>
  );
}
