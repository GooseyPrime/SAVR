'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import FAQItem from '@/components/FAQItem';
import PlanPrice from '@/components/PlanPrice';
import PricingPeriodToggle from '@/components/PricingPeriodToggle';
import SiteFooter from '@/components/SiteFooter';
import SupportEmailLink from '@/components/SupportEmailLink';
import { callApi } from '@/lib/api';
import { hasProAccess, isSubscriptionActive } from '@/lib/billing';
import {
  REFUND_GUARANTEE_DAYS,
  TRIAL_PERIOD_DAYS,
  type BillingPeriod,
} from '@/lib/public-config';

type Plan = 'basic_monthly' | 'basic_yearly' | 'pro_monthly' | 'pro_yearly';

function planKey(tier: 'basic' | 'pro', period: BillingPeriod): Plan {
  return `${tier}_${period}` as Plan;
}

export default function PricingPage() {
  const { user, userData } = useAuth();
  const router = useRouter();
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<Plan | null>(null);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState<BillingPeriod>('yearly');
  const [couponCode, setCouponCode] = useState('');

  const hasActiveSub = isSubscriptionActive(userData?.subscription_status);
  const isPro = hasProAccess(userData);

  // If a logged-out user returns with stripeSuccess, redirect to sign-in
  useEffect(() => {
    if (!user) {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('stripeSuccess') === 'true') {
        router.push('/sign-in?redirect=' + encodeURIComponent('/dashboard?stripeSuccess=true'));
      }
    }
  }, [user, router]);

  async function handleManageBilling() {
    if (!user) { router.push('/sign-in'); return; }
    setLoadingPortal(true);
    setError('');
    try {
      const result = await callApi('/stripe/portal', {}) as { success: boolean; url: string };
      if (!result.success) throw new Error('Portal creation failed');
      window.location.href = result.url;
    } catch (err) {
      console.error('Error opening billing portal:', err);
      setError('Failed to open billing portal. Please try again.');
      setLoadingPortal(false);
    }
  }

  async function handleSubscribe(tier: 'basic' | 'pro') {
    if (!user) {
      router.push('/sign-up?redirect=%2Fpricing');
      return;
    }
    const plan = planKey(tier, period);
    setLoadingPlan(plan);
    setError('');
    try {
      const trimmedCoupon = couponCode.trim();
      const result = await callApi('/stripe/checkout', {
        plan,
        ...(trimmedCoupon ? { promotionCode: trimmedCoupon } : {}),
      }) as { url?: string; error?: string };
      if (!result.url) throw new Error(result.error ?? 'No checkout URL returned');
      window.location.href = result.url;
    } catch (err) {
      console.error('Error starting checkout:', err);
      setError(err instanceof Error ? err.message : 'Failed to start checkout. Please try again.');
      setLoadingPlan(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        {/* Onboarding banner for new users */}
        {user && userData?.subscription_status === 'pending' && (
          <div className="max-w-2xl mx-auto mb-10 rounded-xl px-6 py-5 text-center" style={{ background: 'rgba(0, 212, 255, 0.06)', border: '1px solid rgba(0, 212, 255, 0.2)' }}>
            <h3 className="text-lg font-semibold text-foreground mb-2">Choose a plan to get started</h3>
            <p className="text-sm text-foreground-muted">
              Select a plan below to begin your {TRIAL_PERIOD_DAYS}-day free trial. Checkout only asks for a card when an amount is due, and you will not be charged until the trial ends. Cancel anytime.
            </p>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">Pricing</h2>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4 leading-tight">
            Simple, transparent<br />
            <span className="gradient-text">pricing</span>
          </h1>
          <p className="text-lg max-w-xl mx-auto text-foreground-muted">
            Try any plan free for {TRIAL_PERIOD_DAYS} days. Checkout only asks for a card when an amount is due, and you are not charged until the trial ends.
          </p>
          {!user && (
            <div className="mt-8">
              <button
                type="button"
                onClick={() => router.push('/sign-up?redirect=%2Fpricing')}
                className="inline-flex items-center rounded-lg bg-primary text-primary-foreground font-semibold px-8 py-3 text-sm hover:bg-primary-hover transition-all duration-200"
              >
                Start 5-day free trial
              </button>
            </div>
          )}
        </div>

        {user && !hasActiveSub && (
          <div className="max-w-md mx-auto mb-10">
            <label
              htmlFor="coupon-code"
              className="block text-sm font-medium text-foreground-muted mb-2 text-center"
            >
              Have a coupon code? Enter it before choosing a plan.
            </label>
            <input
              id="coupon-code"
              type="text"
              value={couponCode}
              onChange={(event) => setCouponCode(event.target.value)}
              maxLength={64}
              autoComplete="off"
              spellCheck={false}
              placeholder="Coupon code (optional)"
              className="w-full rounded-lg bg-transparent border border-border px-4 py-2.5 text-sm text-foreground text-center tracking-wide uppercase placeholder:normal-case placeholder:tracking-normal placeholder:text-foreground-muted focus:outline-none focus:border-primary transition-colors"
            />
            <p className="mt-2 text-xs text-center text-foreground-muted">
              A code that makes your plan permanently free skips the card entirely. Every other
              code still requires a card to cover any amount due now or in the future.
            </p>
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto mb-8 px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#f87171' }}>
            {error}
          </div>
        )}

        {/* Existing Subscriber */}
        {hasActiveSub ? (
          <div className="max-w-2xl mx-auto">
            <div className="rounded-2xl p-8 text-center bg-surface/70 border border-primary/25">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 bg-primary/10">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">
                You&apos;re on the {isPro ? 'Pro' : 'Basic'} plan
              </h3>
              <p className="text-foreground-muted mb-6">
                {isPro
                  ? 'You have access to unlimited recipes, meal plans, AI chat, and more.'
                  : 'Enjoying your subscription. Upgrade to Pro for unlimited access and AI chat.'}
              </p>
              <button
                type="button"
                onClick={handleManageBilling}
                disabled={loadingPortal}
                className="inline-flex items-center rounded-lg bg-primary text-primary-foreground font-semibold px-8 py-3 text-sm hover:bg-primary-hover disabled:opacity-50 transition-all duration-200"
              >
                {loadingPortal ? 'Opening portal...' : 'Manage subscription & billing'}
              </button>
              <p className="text-xs text-[#6b7294] mt-4">
                Update payment method, view invoices, or change plans
              </p>
            </div>
          </div>
        ) : (
          /* New Subscriber */
          <div className="max-w-4xl mx-auto">
            {/* Billing period toggle */}
            <PricingPeriodToggle period={period} onChange={setPeriod} />

            {/* Plan cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10" aria-label="Plan comparison">
              {/* Basic */}
              <div className="rounded-2xl p-8 bg-surface/60 border border-border/60 flex flex-col">
                <h3 className="text-xl font-bold text-foreground mb-2">Basic</h3>
                <PlanPrice tier="basic" period={period} />
                <ul className="space-y-2 text-sm text-foreground-muted mb-6 flex-1">
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> Pantry &amp; inventory tracking</li>
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> AI recipe generation</li>
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> Meal planning</li>
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> Grocery lists</li>
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> 5-day free trial</li>
                </ul>
                {user ? (
                  <button
                    type="button"
                    onClick={() => handleSubscribe('basic')}
                    disabled={loadingPlan !== null}
                    className="w-full rounded-lg bg-secondary text-secondary-foreground font-semibold px-6 py-3 text-sm hover:bg-secondary-hover disabled:opacity-50 transition-all duration-200"
                  >
                    {loadingPlan === planKey('basic', period) ? 'Redirecting…' : 'Start Basic 5-day trial'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => router.push('/sign-up?redirect=%2Fpricing')}
                    className="w-full rounded-lg bg-secondary text-secondary-foreground font-semibold px-6 py-3 text-sm hover:bg-secondary-hover transition-all duration-200"
                  >
                    Start Basic 5-day trial
                  </button>
                )}
              </div>

              {/* Pro */}
              <div className="rounded-2xl p-8 bg-surface/60 border border-primary/40 relative flex flex-col">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">Most popular</div>
                <h3 className="text-xl font-bold text-foreground mb-2">Pro</h3>
                <PlanPrice tier="pro" period={period} />
                <ul className="space-y-2 text-sm text-foreground-muted mb-6 flex-1">
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> Everything in Basic</li>
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> AI Chef chat (unlimited)</li>
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> Advanced meal planning</li>
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> Priority support</li>
                  <li className="flex items-center gap-2"><span className="text-primary">✓</span> 5-day free trial</li>
                </ul>
                {user ? (
                  <button
                    type="button"
                    onClick={() => handleSubscribe('pro')}
                    disabled={loadingPlan !== null}
                    className="w-full rounded-lg bg-primary text-primary-foreground font-semibold px-6 py-3 text-sm hover:bg-primary-hover disabled:opacity-50 transition-all duration-200"
                  >
                    {loadingPlan === planKey('pro', period) ? 'Redirecting…' : 'Start Pro 5-day trial'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => router.push('/sign-up?redirect=%2Fpricing')}
                    className="w-full rounded-lg bg-primary text-primary-foreground font-semibold px-6 py-3 text-sm hover:bg-primary-hover transition-all duration-200"
                  >
                    Start Pro 5-day trial
                  </button>
                )}
              </div>
            </div>

            <p className="text-center text-sm text-foreground-muted mb-4">
              Backed by our{' '}
              <Link href="/terms#subscription-and-payment" className="text-primary hover:underline">
                {REFUND_GUARANTEE_DAYS}-day money-back guarantee
              </Link>{' '}
              for new subscriptions — email <SupportEmailLink /> for a full refund.
            </p>

            {!user && (
              <p className="text-center text-sm text-foreground-muted">
                Already have an account?{' '}
                <Link href="/sign-in?redirect=%2Fpricing" className="text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            )}

            <p className="text-center text-xs text-foreground-muted mt-4">
              Checkout only asks for a card when an amount is due (not when $0 is due for your {TRIAL_PERIOD_DAYS}-day free trial or a permanently free coupon).
            </p>
          </div>
        )}

        {/* FAQ Section */}
        <div className="mt-24 max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-primary mb-4">FAQ</h2>
            <p className="text-3xl md:text-4xl font-bold text-foreground">Frequently asked questions</p>
          </div>
          <div className="space-y-4">
            <FAQItem
              variant="pricing"
              question="How does the 5-day free trial work?"
              answer="Every plan starts with a 5-day free trial. You'll get full access to all features in your chosen plan. Checkout only asks for a card when an amount is due, and you won't be charged until the trial ends. Cancel anytime during the trial and you won't be billed."
            />
            <FAQItem
              variant="pricing"
              question="Can I use a coupon code?"
              answer="Yes. Enter your code in the coupon field above before choosing a plan, and the discount is applied to your checkout. If the code makes your plan permanently free, we skip collecting a card because there is nothing to bill. Any other code still requires a card to cover any amount due now or in the future."
            />
            <FAQItem
              variant="pricing"
              question="Can I switch plans anytime?"
              answer="Yes! You can upgrade or downgrade your subscription through the billing portal. Changes are prorated and take effect immediately. You can cancel anytime and retain access until the end of your billing period."
            />
            <FAQItem
              variant="pricing"
              question="What payment methods do you accept?"
              answer="We accept all major credit cards including Visa, Mastercard, American Express, and Discover through our secure Stripe payment processor."
            />
            <FAQItem
              variant="pricing"
              question="Is my data secure?"
              answer="We use industry-standard encryption and security practices. We use Supabase for secure data storage, Stripe to process payments, and AI providers to generate recipe and planning features. We do not sell your personal data."
            />
            <FAQItem
              variant="pricing"
              question="Can I get a refund?"
              answer={
                <>
                  We offer a {REFUND_GUARANTEE_DAYS}-day money-back guarantee. If you&apos;re not satisfied,{' '}
                  <SupportEmailLink>contact our support team</SupportEmailLink> for a full refund.
                </>
              }
            />
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
