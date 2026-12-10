import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { DEV_SMS_CODE } from '@/shared/config/dev';
import { useErrorText } from '@/shared/i18n';
import { useSecondsLeft } from '@/shared/lib/useSecondsLeft';
import { fontFamily, spacing } from '@/shared/theme';
import { AppText, Button, CodeInput, EmptyState, FormError, ScreenHeading, StepScreen, TextLink } from '@/shared/ui';

import { useAuthState, useEditPhone, useOnboardingProgress, useResendCode, useVerifyCode } from '../hooks';
import { codeFormSchema } from '../schemas';
import type { CodeFormInput, PendingVerification } from '../types';

export interface VerifyCodeStepProps {
  onBack: () => void;
  /** Code accepted: go to step 3. */
  onVerified: () => void;
  /** Back to step 1 to change the number. */
  onEditPhone: () => void;
}

function formatCountdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Step 2: SMS code. In this phase no SMS is sent; in development builds the valid code is 123456. */
export function VerifyCodeStep(props: VerifyCodeStepProps) {
  const { verification } = useAuthState();
  // A successful check clears the pending verification: keep the form mounted until the screen
  // leaves, otherwise the success callback (navigation) would never run.
  const [initial] = useState(verification);
  const current = verification ?? initial;
  if (!current) return <NoPendingCode {...props} />;
  return <VerifyCodeForm {...props} verification={current} />;
}

/** Opened without a pending code (e.g. the app was closed before the SMS step): back to the number. */
function NoPendingCode({ onBack, onEditPhone }: VerifyCodeStepProps) {
  const { t } = useTranslation();
  const progress = useOnboardingProgress('verify-code');
  return (
    <StepScreen {...progress} onBack={onBack}>
      <ScreenHeading title={t('verifyCode.title')} />
      <EmptyState
        title={t('verifyCode.missing')}
        icon="chatbox-ellipses-outline"
        action={{ label: t('verifyCode.editPhone'), onPress: onEditPhone }}
      />
    </StepScreen>
  );
}

function VerifyCodeForm({
  onBack,
  onVerified,
  onEditPhone,
  verification,
}: VerifyCodeStepProps & { verification: PendingVerification }) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const progress = useOnboardingProgress('verify-code');
  const verify = useVerifyCode();
  const resend = useResendCode();
  const editPhone = useEditPhone();
  const secondsLeft = useSecondsLeft(verification.resendAvailableAt);
  const { control, handleSubmit, setValue } = useForm<CodeFormInput>({
    resolver: zodResolver(codeFormSchema),
    defaultValues: { code: '' },
  });

  const submit = handleSubmit(({ code }) =>
    verify.mutate({ phone: verification.phone, code }, { onSuccess: onVerified }),
  );

  const resendCode = () => {
    verify.reset();
    setValue('code', '');
    resend.mutate(verification.phone);
  };

  return (
    <StepScreen
      {...progress}
      onBack={onBack}
      footer={<Button label={t('verifyCode.submit')} onPress={() => void submit()} loading={verify.isPending} />}
    >
      <ScreenHeading
        title={t('verifyCode.title')}
        subtitle={t('verifyCode.subtitle', { length: verification.codeLength, phone: verification.phoneMasked })}
      />
      <Controller
        control={control}
        name="code"
        render={({ field, fieldState }) => (
          <View style={styles.code}>
            <CodeInput
              value={field.value}
              onChange={(code) => {
                if (verify.isError) verify.reset();
                field.onChange(code);
              }}
              length={verification.codeLength}
              accessibilityLabel={t('verifyCode.codeLabel', { length: verification.codeLength })}
              hasError={Boolean(fieldState.error) || verify.isError}
              editable={!verify.isPending}
              autoFocus
              onSubmit={() => void submit()}
            />
            {fieldState.error ? (
              <AppText variant="small" color="warning" accessibilityLiveRegion="polite">
                {fieldError(fieldState.error.message)}
              </AppText>
            ) : null}
          </View>
        )}
      />
      <FormError message={serverError(verify.error) ?? serverError(resend.error)} />
      {DEV_SMS_CODE ? (
        <AppText variant="caption" color="textSecondary">
          {t('devHints.smsCode', { code: DEV_SMS_CODE })}
        </AppText>
      ) : null}
      <View style={styles.links}>
        {secondsLeft > 0 ? (
          <AppText variant="caption" color="textSecondary" accessibilityLiveRegion="none">
            {t('verifyCode.resendIn', { time: '' })}
            <AppText variant="caption" style={styles.strong}>
              {formatCountdown(secondsLeft)}
            </AppText>
          </AppText>
        ) : (
          <TextLink
            label={t('verifyCode.resend')}
            onPress={resendCode}
            variant="caption"
            accessibilityHint={resend.isSuccess ? t('verifyCode.resent') : undefined}
          />
        )}
        {resend.isSuccess && secondsLeft > 0 ? (
          <AppText variant="caption" color="safeText" accessibilityLiveRegion="polite">
            {t('verifyCode.resent')}
          </AppText>
        ) : null}
        <TextLink
          label={t('verifyCode.editPhone')}
          onPress={() => {
            editPhone();
            onEditPhone();
          }}
          variant="caption"
        />
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  code: { gap: spacing.sm, marginTop: spacing.sm },
  links: { gap: spacing.xs, alignItems: 'flex-start' },
  strong: { fontFamily: fontFamily.bold },
});
