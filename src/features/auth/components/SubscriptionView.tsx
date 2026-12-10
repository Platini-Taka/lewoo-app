import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { PAYMENT_METHODS, PLAN_LIMITS, type PlanId, PLUS_MONTHLY_PRICE_FCFA } from '@/shared/config/subscription';
import { useErrorText } from '@/shared/i18n';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Badge,
  Button,
  Card,
  ChoiceGroup,
  ConfirmDialog,
  ErrorState,
  Field,
  FormError,
  FormScreen,
  FormSubmitArea,
  Icon,
  LoadingState,
  ScreenHeading,
  StatusBanner,
} from '@/shared/ui';

import { useCancelPlus, useConfirmPlusPayment, useSession, useStartPlusPayment } from '../hooks';
import { paymentFormSchema } from '../schemas';
import type { PaymentFormInput, PaymentRequest, PendingPayment } from '../types';

export interface SubscriptionViewProps {
  onBack: () => void;
}

/** Free vs Lewoo Plus, simulated mobile-money payment. No real payment, no card details typed. */
export function SubscriptionView({ onBack }: SubscriptionViewProps) {
  const { t } = useTranslation();
  const session = useSession();
  const [pending, setPending] = useState<PendingPayment | null>(null);
  const [justPaid, setJustPaid] = useState(false);

  let body;
  if (session.isPending) body = <LoadingState />;
  else if (session.isError || !session.data) body = <ErrorState onRetry={() => void session.refetch()} />;
  else if (pending) {
    body = (
      <ApprovePayment
        payment={pending}
        onCancel={() => setPending(null)}
        onPaid={() => {
          setPending(null);
          setJustPaid(true);
        }}
      />
    );
  } else {
    const plan = session.data.plan;
    body = (
      <>
        {justPaid ? <StatusBanner tone="safe" message={t('subscription.paid')} /> : null}
        <PlanCard plan="free" current={plan === 'free'} />
        <PlanCard plan="plus" current={plan === 'plus'} />
        {plan === 'free' ? <PaymentForm onStarted={setPending} /> : <CancelPlus />}
        <AppText variant="small" color="textSecondary" align="center">
          {t('subscription.cancelAnytime')}
        </AppText>
      </>
    );
  }

  return (
    <FormScreen onBack={pending ? () => setPending(null) : onBack}>
      <ScreenHeading title={t('subscription.title')} subtitle={t('subscription.subtitle')} />
      {body}
    </FormScreen>
  );
}

function PlanCard({ plan, current }: { plan: PlanId; current: boolean }) {
  const { t } = useTranslation();
  const features =
    plan === 'free'
      ? [
          t('subscription.free.f1'),
          t('subscription.free.watches', { count: PLAN_LIMITS.free.maxWatches ?? 0 }),
          t('subscription.free.adults', { count: PLAN_LIMITS.free.maxAdults ?? 0 }),
        ]
      : [t('subscription.plus.f1'), t('subscription.plus.f2'), t('subscription.plus.f3')];
  return (
    <Card style={[styles.plan, plan === 'plus' ? styles.plus : null]}>
      <View style={styles.planHead}>
        <AppText variant="subtitle" color="text" style={styles.flex}>
          {t(`settings.plans.${plan}`)}
        </AppText>
        {current ? <Badge label={t('subscription.current')} tone="info" /> : null}
      </View>
      <AppText variant="bodyStrong" color={plan === 'plus' ? 'primaryDark' : 'textSecondary'}>
        {plan === 'free' ? t('subscription.free.price') : t('subscription.plus.price', { price: PLUS_MONTHLY_PRICE_FCFA })}
      </AppText>
      {features.map((feature) => (
        <View key={feature} style={styles.feature}>
          <Icon name="checkmark-circle" size={18} color={plan === 'plus' ? 'primary' : 'safe'} />
          <AppText variant="body" color="text" style={styles.flex}>
            {feature}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

function PaymentForm({ onStarted }: { onStarted: (payment: PendingPayment) => void }) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const start = useStartPlusPayment();
  const [confirm, setConfirm] = useState<PaymentRequest | null>(null);
  const { control, handleSubmit } = useForm<PaymentFormInput>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { method: 'orange_money', phone: '' },
    mode: 'onTouched',
  });
  const method = useWatch({ control, name: 'method' });

  // Paid action: always confirmed first.
  const submit = handleSubmit((values) => setConfirm(paymentFormSchema.parse(values)));

  return (
    <>
      <Controller
        control={control}
        name="method"
        render={({ field }) => (
          <ChoiceGroup
            label={t('subscription.method')}
            options={PAYMENT_METHODS.map((value) => ({ value, label: t(`subscription.methods.${value}`) }))}
            value={field.value}
            onChange={field.onChange}
            layout="pills"
          />
        )}
      />
      {method === 'card' ? (
        <View style={styles.note}>
          <Icon name="lock-closed-outline" size={18} color="textSecondary" />
          <AppText variant="small" color="textSecondary" style={styles.flex}>
            {t('subscription.cardNote')}
          </AppText>
        </View>
      ) : (
        <Controller
          control={control}
          name="phone"
          render={({ field, fieldState }) => (
            <Field
              label={t('subscription.momoNumber', { method: t(`subscription.methods.${method}`) })}
              prefix="+237"
              placeholder={t('common.phonePlaceholder')}
              value={field.value ?? ''}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldError(fieldState.error?.message)}
              keyboardType="phone-pad"
              maxLength={12}
            />
          )}
        />
      )}
      <FormSubmitArea>
        <FormError message={serverError(start.error)} />
        <Button label={t('subscription.pay')} icon="card-outline" onPress={() => void submit()} loading={start.isPending} />
      </FormSubmitArea>
      <ConfirmDialog
        visible={confirm !== null}
        title={t('subscription.confirmTitle')}
        message={t('subscription.confirmMessage', {
          price: PLUS_MONTHLY_PRICE_FCFA,
          method: confirm ? t(`subscription.methods.${confirm.method}`) : '',
        })}
        confirmLabel={t('subscription.pay')}
        cancelLabel={t('common.cancel')}
        loading={start.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;
          start.mutate(confirm, {
            onSuccess: onStarted,
            onSettled: () => setConfirm(null),
          });
        }}
      />
    </>
  );
}

function ApprovePayment({ payment, onCancel, onPaid }: { payment: PendingPayment; onCancel: () => void; onPaid: () => void }) {
  const { t } = useTranslation();
  const { serverError } = useErrorText();
  const confirm = useConfirmPlusPayment();
  return (
    <>
      <Card style={styles.approve}>
        <View style={styles.approveIcon}>
          <Icon name="phone-portrait-outline" size={32} color="primaryDark" />
        </View>
        <AppText variant="subtitle" color="text" align="center">
          {t('subscription.approveTitle')}
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          {payment.phoneMasked
            ? t('subscription.approveMomo', { phone: payment.phoneMasked, method: t(`subscription.methods.${payment.method}`) })
            : t('subscription.approveCard')}
        </AppText>
        <AppText variant="small" color="textSecondary" align="center">
          {t('subscription.simulated')}
        </AppText>
      </Card>
      <FormError message={serverError(confirm.error)} />
      <Button
        label={t('subscription.approved')}
        onPress={() => confirm.mutate(payment.reference, { onSuccess: onPaid })}
        loading={confirm.isPending}
      />
      <Button label={t('common.cancel')} variant="secondary" onPress={onCancel} disabled={confirm.isPending} />
    </>
  );
}

function CancelPlus() {
  const { t } = useTranslation();
  const { serverError } = useErrorText();
  const cancel = useCancelPlus();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <FormError message={serverError(cancel.error)} />
      <Button label={t('subscription.cancel')} variant="outline" onPress={() => setConfirm(true)} />
      <ConfirmDialog
        visible={confirm}
        tone="danger"
        title={t('subscription.cancelTitle')}
        message={t('subscription.cancelMessage')}
        confirmLabel={t('subscription.cancelConfirm')}
        cancelLabel={t('subscription.keep')}
        loading={cancel.isPending}
        onCancel={() => setConfirm(false)}
        onConfirm={() => cancel.mutate(undefined, { onSettled: () => setConfirm(false) })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  plan: { gap: spacing.sm },
  plus: { borderWidth: 2, borderColor: colors.primary },
  planHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  feature: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  approve: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl },
  approveIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
});
