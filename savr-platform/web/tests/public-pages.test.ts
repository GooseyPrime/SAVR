import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import FAQItem from '../components/FAQItem';
import PasswordVisibilityButton from '../components/PasswordVisibilityButton';
import PlanPrice from '../components/PlanPrice';
import PricingPeriodToggle from '../components/PricingPeriodToggle';
import SupportEmailLink from '../components/SupportEmailLink';
import {
  PLAN_PRICES,
  REFUND_GUARANTEE_DAYS,
  SUPPORT_EMAIL,
  SUPPORT_MAILTO,
  TRIAL_PERIOD_DAYS,
  formatPlanPrice,
  getAfterTrialChargeLine,
  getPlanBillingDetail,
  getSignupTrialDisclosure,
} from '../lib/public-config';
import { buildCheckoutSessionParams, TRIAL_PERIOD_DAYS as STRIPE_TRIAL_DAYS } from '../lib/stripe-billing';

const WEB_ROOT = path.resolve(import.meta.dirname, '..');

function readWebFile(relativePath: string): string {
  return fs.readFileSync(path.join(WEB_ROOT, relativePath), 'utf8');
}

// ──────────────────────────────────────────
// 1. Pricing page clarity (SAVR-QA-001, 010)
// ──────────────────────────────────────────

test('PLAN_PRICES formats canonical Basic and Pro prices for both billing periods', () => {
  assert.equal(PLAN_PRICES.basic.monthly, 499);
  assert.equal(PLAN_PRICES.basic.yearly, 4999);
  assert.equal(PLAN_PRICES.pro.monthly, 999);
  assert.equal(PLAN_PRICES.pro.yearly, 9999);

  assert.equal(formatPlanPrice('basic', 'monthly'), '$4.99');
  assert.equal(formatPlanPrice('basic', 'yearly'), '$49.99');
  assert.equal(formatPlanPrice('pro', 'monthly'), '$9.99');
  assert.equal(formatPlanPrice('pro', 'yearly'), '$99.99');
});

test('PricingPeriodToggle marks only the active billing period as pressed', () => {
  const yearlyHtml = renderToStaticMarkup(
    React.createElement(PricingPeriodToggle, { period: 'yearly', onChange: () => {} })
  );
  assert.match(yearlyHtml, /aria-pressed="false"[^>]*>Monthly</);
  assert.match(yearlyHtml, /aria-pressed="true"[^>]*>Yearly/);

  const monthlyHtml = renderToStaticMarkup(
    React.createElement(PricingPeriodToggle, { period: 'monthly', onChange: () => {} })
  );
  assert.match(monthlyHtml, /aria-pressed="true"[^>]*>Monthly</);
  assert.match(monthlyHtml, /aria-pressed="false"[^>]*>Yearly/);
});

test('PlanPrice renders only the selected period price, helper detail, and after-trial line', () => {
  assert.equal(
    getAfterTrialChargeLine('basic', 'yearly'),
    "After your 5-day free trial, you'll be charged $49.99/year unless you cancel."
  );
  assert.equal(
    getAfterTrialChargeLine('basic', 'monthly'),
    "After your 5-day free trial, you'll be charged $4.99/month unless you cancel."
  );
  assert.equal(
    getAfterTrialChargeLine('pro', 'yearly'),
    "After your 5-day free trial, you'll be charged $99.99/year unless you cancel."
  );
  assert.equal(
    getAfterTrialChargeLine('pro', 'monthly'),
    "After your 5-day free trial, you'll be charged $9.99/month unless you cancel."
  );

  const basicYearly = renderToStaticMarkup(
    React.createElement(PlanPrice, { tier: 'basic', period: 'yearly' })
  );
  assert.match(basicYearly, /\$49\.99/);
  assert.match(basicYearly, /\/ year/);
  assert.ok(basicYearly.includes(getPlanBillingDetail('yearly')));
  assert.match(
    basicYearly,
    /After your 5-day free trial, you(?:&#x27;|')ll be charged \$49\.99\/year unless you cancel\./
  );
  assert.doesNotMatch(basicYearly, /\$4\.99/);
  assert.doesNotMatch(basicYearly, /Monthly billing/);

  const basicMonthly = renderToStaticMarkup(
    React.createElement(PlanPrice, { tier: 'basic', period: 'monthly' })
  );
  assert.match(basicMonthly, /\$4\.99/);
  assert.match(basicMonthly, /\/ month/);
  assert.ok(basicMonthly.includes(getPlanBillingDetail('monthly')));
  assert.match(
    basicMonthly,
    /After your 5-day free trial, you(?:&#x27;|')ll be charged \$4\.99\/month unless you cancel\./
  );
  assert.doesNotMatch(basicMonthly, /\$49\.99/);
  assert.doesNotMatch(basicMonthly, /Billed annually/);

  const proYearly = renderToStaticMarkup(
    React.createElement(PlanPrice, { tier: 'pro', period: 'yearly' })
  );
  assert.match(proYearly, /\$99\.99/);
  assert.match(
    proYearly,
    /After your 5-day free trial, you(?:&#x27;|')ll be charged \$99\.99\/year unless you cancel\./
  );
  assert.doesNotMatch(proYearly, /\$9\.99/);

  const proMonthly = renderToStaticMarkup(
    React.createElement(PlanPrice, { tier: 'pro', period: 'monthly' })
  );
  assert.match(proMonthly, /\$9\.99/);
  assert.match(
    proMonthly,
    /After your 5-day free trial, you(?:&#x27;|')ll be charged \$9\.99\/month unless you cancel\./
  );
  assert.doesNotMatch(proMonthly, /\$99\.99/);
});

test('pricing and terms pages read prices from the single shared definition and pricing links to refund policy', () => {
  const pricingSource = readWebFile('app/pricing/page.tsx');
  const termsSource = readWebFile('app/terms/page.tsx');
  const signUpSource = readWebFile('app/sign-up/page.tsx');

  for (const [label, source] of [
    ['app/pricing/page.tsx', pricingSource],
    ['app/terms/page.tsx', termsSource],
    ['app/sign-up/page.tsx', signUpSource],
  ] as const) {
    assert.doesNotMatch(
      source,
      /\$4\.99|\$49\.99|\$9\.99|\$99\.99/,
      `${label} must not hardcode a second copy of plan prices`
    );
  }

  assert.match(pricingSource, /<PlanPrice tier="basic" period=\{period\} \/>/);
  assert.match(pricingSource, /<PlanPrice tier="pro" period=\{period\} \/>/);
  assert.match(pricingSource, /href="\/terms#subscription-and-payment"/);
  assert.match(termsSource, /id="subscription-and-payment"/);
  assert.equal(REFUND_GUARANTEE_DAYS, 30);
});

// ──────────────────────────────────────────
// 2. Contact path (SAVR-QA-002)
// ──────────────────────────────────────────

test('SupportEmailLink renders a tappable mailto link from the single support email definition', () => {
  assert.equal(SUPPORT_EMAIL, 'support@savr.cam');
  assert.equal(SUPPORT_MAILTO, 'mailto:support@savr.cam');

  const defaultHtml = renderToStaticMarkup(React.createElement(SupportEmailLink));
  assert.match(defaultHtml, /href="mailto:support@savr\.cam"/);
  assert.match(defaultHtml, />support@savr\.cam<\/a>/);

  const customHtml = renderToStaticMarkup(
    React.createElement(SupportEmailLink, null, 'contact our support team')
  );
  assert.match(customHtml, /href="mailto:support@savr\.cam"/);
  assert.match(customHtml, />contact our support team<\/a>/);
});

test('support@savr.cam is defined once and used across nav, footer, FAQ, pricing, terms, privacy, and delete route', () => {
  const filesUsingSharedEmail = [
    'components/Navbar.tsx',
    'components/SiteFooter.tsx',
    'app/faq/page.tsx',
    'app/pricing/page.tsx',
    'app/terms/page.tsx',
    'app/privacy/page.tsx',
    'app/api/account/delete/route.ts',
  ];

  for (const file of filesUsingSharedEmail) {
    const source = readWebFile(file);
    assert.doesNotMatch(
      source,
      /support@savr\.cam/,
      `${file} must import SUPPORT_EMAIL/SUPPORT_MAILTO or SupportEmailLink rather than duplicating support@savr.cam`
    );
  }

  const navbarSource = readWebFile('components/Navbar.tsx');
  assert.match(navbarSource, /SUPPORT_MAILTO/);
  assert.match(navbarSource, /label:\s*'Contact'/);

  const footerSource = readWebFile('components/SiteFooter.tsx');
  assert.match(footerSource, /href=\{SUPPORT_MAILTO\}/);
  assert.match(footerSource, />[\s\n]*Contact[\s\n]*<\/a>/);

  const faqSource = readWebFile('app/faq/page.tsx');
  assert.match(faqSource, /<SupportEmailLink>contact our support team<\/SupportEmailLink>/);
  const plainSupportMatches = faqSource.match(/contact our support team/g) ?? [];
  const linkedSupportMatches =
    faqSource.match(/<SupportEmailLink>contact our support team<\/SupportEmailLink>/g) ?? [];
  assert.equal(plainSupportMatches.length, linkedSupportMatches.length);

  const pricingSource = readWebFile('app/pricing/page.tsx');
  assert.match(pricingSource, /<SupportEmailLink>contact our support team<\/SupportEmailLink>/);

  assert.match(readWebFile('app/terms/page.tsx'), /<SupportEmailLink \/>/);
  assert.match(readWebFile('app/privacy/page.tsx'), /<SupportEmailLink \/>/);
});

// ──────────────────────────────────────────
// 3. Password show/hide button (SAVR-QA-003)
// ──────────────────────────────────────────

test('PasswordVisibilityButton has a 44x44 touch area and switches label and pressed state', () => {
  const hiddenHtml = renderToStaticMarkup(
    React.createElement(PasswordVisibilityButton, {
      show: false,
      onToggle: () => {},
      controlsId: 'password',
    })
  );
  assert.match(hiddenHtml, /type="button"/);
  assert.match(hiddenHtml, /aria-label="Show password"/);
  assert.match(hiddenHtml, /aria-pressed="false"/);
  assert.match(hiddenHtml, /aria-controls="password"/);
  assert.match(hiddenHtml, /\bh-11\b/);
  assert.match(hiddenHtml, /\bw-11\b/);
  assert.doesNotMatch(hiddenHtml, /tabindex="-1"/i);

  const shownHtml = renderToStaticMarkup(
    React.createElement(PasswordVisibilityButton, {
      show: true,
      onToggle: () => {},
      controlsId: 'password',
    })
  );
  assert.match(shownHtml, /aria-label="Hide password"/);
  assert.match(shownHtml, /aria-pressed="true"/);

  const signInSource = readWebFile('app/sign-in/page.tsx');
  assert.equal((signInSource.match(/<PasswordVisibilityButton/g) ?? []).length, 1);

  const signUpSource = readWebFile('app/sign-up/page.tsx');
  assert.equal((signUpSource.match(/<PasswordVisibilityButton/g) ?? []).length, 2);
});

// ──────────────────────────────────────────
// 4. FAQ open/closed state (SAVR-QA-004)
// ──────────────────────────────────────────

test('FAQItem exposes aria-expanded and aria-controls matching the answer element id', () => {
  for (const variant of ['default', 'pricing'] as const) {
    const collapsedHtml = renderToStaticMarkup(
      React.createElement(FAQItem, {
        question: 'Can I get a refund?',
        answer: 'Yes, within 30 days.',
        variant,
        defaultOpen: false,
      })
    );
    assert.match(collapsedHtml, /aria-expanded="false"/);
    const collapsedControls = collapsedHtml.match(/aria-controls="([^"]+)"/)?.[1];
    assert.ok(collapsedControls, `Expected aria-controls on ${variant} FAQItem`);
    assert.ok(
      collapsedHtml.includes(`id="${collapsedControls}"`),
      `Expected answer container id="${collapsedControls}" to exist when collapsed`
    );
    assert.match(collapsedHtml, new RegExp(`id="${collapsedControls}"[^>]*hidden`));

    const openHtml = renderToStaticMarkup(
      React.createElement(FAQItem, {
        question: 'Can I get a refund?',
        answer: 'Yes, within 30 days.',
        variant,
        defaultOpen: true,
      })
    );
    assert.match(openHtml, /aria-expanded="true"/);
    const openControls = openHtml.match(/aria-controls="([^"]+)"/)?.[1];
    assert.ok(openControls);
    assert.doesNotMatch(openHtml, new RegExp(`id="${openControls}"[^>]*hidden`));
  }

  const faqSource = readWebFile('app/faq/page.tsx');
  const pricingSource = readWebFile('app/pricing/page.tsx');
  assert.match(faqSource, /import FAQItem from '@\/components\/FAQItem'/);
  assert.doesNotMatch(faqSource, /function FAQItem/);
  assert.match(pricingSource, /import FAQItem from '@\/components\/FAQItem'/);
  assert.doesNotMatch(pricingSource, /function FAQItem/);
});

// ──────────────────────────────────────────
// 5. Sign-up honesty (SAVR-QA-009)
// ──────────────────────────────────────────

test('getSignupTrialDisclosure matches active Stripe checkout behavior and shared pricing', () => {
  assert.equal(TRIAL_PERIOD_DAYS, STRIPE_TRIAL_DAYS);
  const checkoutParams = buildCheckoutSessionParams({
    priceId: 'price_test',
    userId: 'user_1',
    origin: 'https://www.savr.cam',
    includeTrial: true,
  });
  assert.equal(checkoutParams.payment_method_collection, 'if_required');
  assert.equal(
    (checkoutParams.subscription_data as { trial_period_days?: number }).trial_period_days,
    TRIAL_PERIOD_DAYS
  );

  const disclosure = getSignupTrialDisclosure();
  assert.ok(disclosure.includes(formatPlanPrice('basic', 'monthly')));
  assert.ok(disclosure.includes(formatPlanPrice('basic', 'yearly')));
  assert.match(disclosure, /5-day free trial/i);
  assert.match(disclosure, /card/i);
  assert.match(disclosure, /after the 5-day trial ends/i);

  const signUpSource = readWebFile('app/sign-up/page.tsx');
  assert.match(signUpSource, /getSignupTrialDisclosure\(\)/);
  assert.match(signUpSource, /By continuing you agree to the/);
  assert.match(signUpSource, /href="\/terms"/);
  assert.match(signUpSource, /href="\/privacy"/);
});

// ──────────────────────────────────────────
// 6. Footer on every public page (SAVR-QA-011, 016)
// ──────────────────────────────────────────

test('every public page renders the shared SiteFooter', () => {
  const publicPages = [
    'app/page.tsx',
    'app/pricing/page.tsx',
    'app/faq/page.tsx',
    'app/sign-in/page.tsx',
    'app/sign-up/page.tsx',
    'app/forgot-password/page.tsx',
    'app/terms/page.tsx',
    'app/privacy/page.tsx',
  ];

  for (const pageFile of publicPages) {
    const source = readWebFile(pageFile);
    assert.match(
      source,
      /import SiteFooter from '@\/components\/SiteFooter'/,
      `${pageFile} must import SiteFooter`
    );
    assert.match(source, /<SiteFooter \/>/, `${pageFile} must render <SiteFooter />`);
  }
});
