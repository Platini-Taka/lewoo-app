import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput } from 'react-native';

import { useErrorText } from '@/shared/i18n';
import { Button, Field, FormError, FormSubmitArea, PasswordField, TextLink } from '@/shared/ui';

import { useSignIn } from '../hooks';
import { signInSchema } from '../schemas';
import type { SignInInput } from '../types';

export interface SignInFormProps {
  onForgotPassword: () => void;
}

/** Phone-or-e-mail + password. On success the root layout opens the map. */
export function SignInForm({ onForgotPassword }: SignInFormProps) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const signIn = useSignIn();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { control, handleSubmit } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { identifier: '', password: '' },
    mode: 'onTouched',
  });

  const submit = handleSubmit((values) => signIn.mutate(values));

  return (
    <>
      <Controller
        control={control}
        name="identifier"
        render={({ field, fieldState }) => (
          <Field
            label={t('signIn.identifier')}
            placeholder={t('signIn.identifierPlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            autoCapitalize="none"
            autoComplete="username"
            textContentType="username"
            keyboardType="email-address"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            editable={!signIn.isPending}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <PasswordField
            ref={passwordRef}
            label={t('signIn.password')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
            editable={!signIn.isPending}
          />
        )}
      />
      <TextLink label={t('signIn.forgotPassword')} onPress={onForgotPassword} style={styles.forgot} />
      <FormSubmitArea>
        <FormError message={serverError(signIn.error)} />
        <Button label={t('signIn.submit')} onPress={() => void submit()} loading={signIn.isPending} />
      </FormSubmitArea>
    </>
  );
}

const styles = StyleSheet.create({
  forgot: { alignSelf: 'flex-end', marginTop: -6 },
});
