import type { BillingPeriod } from '@/lib/public-config';

interface PricingPeriodToggleProps {
  period: BillingPeriod;
  onChange: (period: BillingPeriod) => void;
}

export default function PricingPeriodToggle({
  period,
  onChange,
}: PricingPeriodToggleProps) {
  return (
    <div className="flex items-center justify-center gap-3 mb-10">
      <button
        type="button"
        onClick={() => onChange('monthly')}
        aria-pressed={period === 'monthly'}
        className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${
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
        className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${
          period === 'yearly'
            ? 'bg-primary text-primary-foreground'
            : 'bg-surface/60 text-foreground-muted hover:text-foreground border border-border/50'
        }`}
      >
        Yearly
        <span className="ml-2 text-xs font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
          Save 17%
        </span>
      </button>
    </div>
  );
}
