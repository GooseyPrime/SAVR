import type { BillingPeriod, PlanTier } from '@/lib/public-config';
import { formatPlanPrice, getTrialChargeDescription } from '@/lib/public-config';

interface PlanPriceProps {
  tier: PlanTier;
  period: BillingPeriod;
}

export default function PlanPrice({ tier, period }: PlanPriceProps) {
  const periodLabel = period === 'monthly' ? '/ month' : '/ year';
  const detail =
    period === 'monthly'
      ? 'Monthly billing. Switch to yearly to save 17%.'
      : 'Billed annually — save 17%.';

  return (
    <div
      className="rounded-xl border px-4 py-3 transition-all duration-150 border-primary/40 bg-primary/5"
    >
      <div className="flex items-baseline gap-1 mb-1">
        <span className="text-3xl font-extrabold text-foreground">
          {formatPlanPrice(tier, period)}
        </span>
        <span className="text-foreground-muted text-sm">{periodLabel}</span>
      </div>
      <p className="text-sm text-foreground-muted">{detail}</p>
      <p className="mt-2 text-sm font-medium text-foreground">
        {getTrialChargeDescription(tier, period)}
      </p>
    </div>
  );
}
