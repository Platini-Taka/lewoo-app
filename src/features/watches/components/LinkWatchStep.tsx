import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useErrorText } from '@/shared/i18n';
import { isAppError } from '@/shared/lib/errors';
import { Button, Field, FormError, ScreenHeading, StepScreen, TextDivider } from '@/shared/ui';

import { useLinkWatch } from '../hooks';
import { linkWatchInputSchema } from '../schemas';
import type { LinkWatchFormInput, WatchLink } from '../types';

import { ScanFrame } from './ScanFrame';

export interface LinkWatchStepProps {
  step: number;
  totalSteps: number;
  onBack?: () => void;
  onLinked: (link: WatchLink) => void;
  /** The code matches no watch. */
  onUnknownWatch: () => void;
  /** Opens with the keyboard on the registration code ("enter the code by hand"). */
  focusCode?: boolean;
}

/** Step 4: QR frame (no camera yet) or the 15-digit registration code. */
export function LinkWatchStep({ step, totalSteps, onBack, onLinked, onUnknownWatch, focusCode = false }: LinkWatchStepProps) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const link = useLinkWatch();
  const { control, handleSubmit } = useForm<LinkWatchFormInput>({
    resolver: zodResolver(linkWatchInputSchema),
    defaultValues: { registrationCode: '' },
    mode: 'onTouched',
  });

  const submit = handleSubmit(({ registrationCode }) =>
    link.mutate(registrationCode, {
      onSuccess: onLinked,
      onError: (error) => {
        if (isAppError(error) && error.code === 'not_found') onUnknownWatch();
      },
    }),
  );
  const unknownWatch = isAppError(link.error) && link.error.code === 'not_found';

  return (
    <StepScreen
      step={step}
      totalSteps={totalSteps}
      onBack={onBack}
      footer={
        <>
          <FormError message={unknownWatch ? undefined : serverError(link.error)} />
          <Button label={t('linkWatch.submit')} onPress={() => void submit()} loading={link.isPending} />
        </>
      }
    >
      <ScreenHeading title={t('linkWatch.title')} subtitle={t('linkWatch.subtitle')} />
      <ScanFrame />
      <TextDivider label={t('common.or')} />
      <Controller
        control={control}
        name="registrationCode"
        render={({ field, fieldState }) => (
          <Field
            label={t('linkWatch.regCode')}
            placeholder={t('linkWatch.regCodePlaceholder')}
            helper={t('linkWatch.regCodeHelper')}
            value={field.value}
            onChangeText={(text) => field.onChange(text.replace(/[^\d ]/g, ''))}
            onBlur={field.onBlur}
            error={fieldError(fieldState.error?.message)}
            keyboardType="number-pad"
            maxLength={19}
            returnKeyType="done"
            onSubmitEditing={() => void submit()}
            editable={!link.isPending}
            autoFocus={focusCode}
          />
        )}
      />
    </StepScreen>
  );
}
