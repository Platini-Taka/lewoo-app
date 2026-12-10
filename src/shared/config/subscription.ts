/**
 * Subscription offer: the single place to set the price and the plan limits.
 * Replace PLUS_MONTHLY_PRICE_FCFA with the real price before release.
 */
export const PLUS_MONTHLY_PRICE_FCFA = '[VOTRE PRIX]';

export type PlanId = 'free' | 'plus';

export interface PlanLimits {
  /** null: unlimited. */
  maxWatches: number | null;
  maxAdults: number | null;
}

export const PLAN_LIMITS: Record<PlanId, PlanLimits> = {
  free: { maxWatches: 1, maxAdults: 2 },
  plus: { maxWatches: null, maxAdults: null },
};

/** Payment methods offered (Cameroon). Card details are never typed in the app. */
export const PAYMENT_METHODS = ['orange_money', 'mtn_momo', 'card'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
