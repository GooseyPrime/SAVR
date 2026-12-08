import {
  YEARLY_DISCOUNT_PERCENT,
  type BillingPeriod,
} from '@/lib/public-config';

interface PricingPeriodToggleProps {
  period: BillingPeriod;
  onChange: (period: BillingPeriod) => void;
}

export default function PricingPeriodToggle({
  period,
  onChange,
}: PricingPeriodToggleProps) {
  return (
    <div
      role="group"
      aria-label="Billing period"
      className="flex flex-wrap items-center justify-center gap-3 mb-10"
    >
      <button
        type="button"
        onClick={() => onChange('monthly')}
        aria-pressed={period === 'monthly'}
        className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 ${
          period === 'monthly'
            ? 'bg-primary text-primary-foreground'
            : 'bg-surface/60 text-foreground-muted hover:text-foreground border border-border/50'
        }`}
      >
        Monthly
      </button>
      <button
        type="button"
        onClick={() => onChange('yearly')}
        aria-pressed={period === 'yearly'}
        className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 ${
          period === 'yearly'
            ? 'bg-primary text-primary-foreground'
            : 'bg-surface/60 text-foreground-muted hover:text-foreground border border-border/50'
        }`}
      >
        Yearly
        <span
          className={`ml-2 text-xs font-bold px-1.5 py-0.5 rounded ${
            period === 'yearly'
              ? 'bg-primary-foreground/15 text-primary-foreground'
              : 'text-primary bg-primary/10'
          }`}
        >
          Save {YEARLY_DISCOUNT_PERCENT}
        </span>
      </button>
    </div>
  );
}
