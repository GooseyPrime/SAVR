import {
  formatPlanPrice,
  getAfterTrialChargeLine,
  getBillingPeriodLabel,
  getPlanBillingDetail,
  type BillingPeriod,
  type PlanTier,
} from '@/lib/public-config';

interface PlanPriceProps {
  tier: PlanTier;
  period: BillingPeriod;
}

export default function PlanPrice({ tier, period }: PlanPriceProps) {
  const price = formatPlanPrice(tier, period);
  const periodLabel = getBillingPeriodLabel(period);
  const detail = getPlanBillingDetail(period);
  const afterTrialLine = getAfterTrialChargeLine(tier, period);

  return (
    <div className="mb-4 rounded-xl border border-primary/40 bg-primary/5 px-4 py-3">
      <div className="flex items-baseline gap-1 mb-1">
        <span className="text-3xl font-extrabold text-foreground">{price}</span>
        <span className="text-foreground-muted text-sm">{periodLabel}</span>
      </div>
      <p className="text-sm text-foreground-muted">{detail}</p>
      <p className="mt-2 text-xs leading-relaxed text-foreground-secondary">
        {afterTrialLine}
      </p>
    </div>
  );
}
