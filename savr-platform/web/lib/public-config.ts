export const SUPPORT_EMAIL = 'support@savr.cam';

export const PLAN_PRICES = {
  basic: {
    monthly: 499,
    yearly: 4999,
  },
  pro: {
    monthly: 999,
    yearly: 9999,
  },
} as const;

export type PlanTier = keyof typeof PLAN_PRICES;
export type BillingPeriod = keyof (typeof PLAN_PRICES)['basic'];

export function formatPlanPrice(tier: PlanTier, period: BillingPeriod): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(PLAN_PRICES[tier][period] / 100);
}

export function getTrialChargeDescription(
  tier: PlanTier,
  period: BillingPeriod
): string {
  const billingPeriod = period === 'monthly' ? 'monthly' : 'annually';
  return `After your 5-day trial, ${formatPlanPrice(tier, period)} will be charged ${billingPeriod}.`;
}

export function getSignupTrialDisclosure(): string {
  return `Plans start at ${formatPlanPrice('basic', 'monthly')}/month. Stripe Checkout collects a payment method only when required; billing starts after your 5-day free trial.`;
}
