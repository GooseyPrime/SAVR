/**
 * Shared public-page constants and formatting helpers for SAVR web.
 *
 * Single source of truth for:
 *  - Support contact email and mailto URI
 *  - Plan price display amounts (mirroring the canonical USD Stripe amounts
 *    documented in lib/billing.ts: Basic $4.99/mo or $49.99/yr; Pro $9.99/mo or $99.99/yr)
 *  - Trial length and money-back guarantee copy helpers
 */

export const SUPPORT_EMAIL = 'support@savr.cam' as const;
export const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}` as const;

export const TRIAL_PERIOD_DAYS = 5 as const;
export const REFUND_GUARANTEE_DAYS = 30 as const;
export const YEARLY_DISCOUNT_PERCENT = '17%' as const;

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

export function getBillingPeriodLabel(period: BillingPeriod): string {
  return period === 'monthly' ? '/ month' : '/ year';
}

export function getBillingPeriodUnit(period: BillingPeriod): string {
  return period === 'monthly' ? 'month' : 'year';
}

export function getPlanBillingDetail(period: BillingPeriod): string {
  return period === 'monthly'
    ? `Monthly billing. Switch to yearly to save ${YEARLY_DISCOUNT_PERCENT}.`
    : `Billed annually — save ${YEARLY_DISCOUNT_PERCENT}`;
}

export function getAfterTrialChargeLine(tier: PlanTier, period: BillingPeriod): string {
  const price = formatPlanPrice(tier, period);
  const unit = getBillingPeriodUnit(period);
  return `After your ${TRIAL_PERIOD_DAYS}-day free trial, you'll be charged ${price}/${unit} unless you cancel.`;
}

/**
 * Honest disclosure for /sign-up matching the active Stripe checkout code in
 * lib/stripe-billing.ts (`payment_method_collection: 'if_required'` and
 * `trial_period_days: 5`).
 */
export function getSignupTrialDisclosure(): string {
  const monthlyStart = formatPlanPrice('basic', 'monthly');
  const yearlyStart = formatPlanPrice('basic', 'yearly');
  return `Plans start at ${monthlyStart}/month or ${yearlyStart}/year. Checkout only asks for a card when an amount is due (not when $0 is due for your ${TRIAL_PERIOD_DAYS}-day free trial); your first charge happens after the ${TRIAL_PERIOD_DAYS}-day trial ends unless you cancel.`;
}
