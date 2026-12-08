import { expect, test } from '@playwright/test';

test.describe('public smoke coverage', () => {
  test('landing page renders the primary marketing CTA', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /cook smarter\./i })).toBeVisible();
    await expect(page.getByRole('link', { name: /get started/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /view pricing/i })).toBeVisible();
  });

  test('pricing page sends logged-out users to trial sign-up', async ({ page }) => {
    await page.goto('/pricing');

    await expect(page.getByRole('heading', { name: /simple, transparent/i })).toBeVisible();
    const startTrialBtn = page.getByRole('button', { name: /start 5-day free trial/i });
    await expect(startTrialBtn).toBeVisible();
    await startTrialBtn.click();
    await page.waitForURL(/\/sign-up\?redirect=%2Fpricing/);
  });

  test('pricing page keeps a sign-in link with pricing redirect', async ({ page }) => {
    await page.goto('/pricing');

    const signInLink = page.locator('a[href="/sign-in?redirect=%2Fpricing"]');
    await expect(signInLink).toBeVisible();
    await signInLink.click();
    await page.waitForURL(/\/sign-in\?redirect=%2Fpricing/);
  });

  test('pricing page toggle switches prices, helper text, after-trial line, and shows refund policy', async ({ page }) => {
    await page.goto('/pricing');

    const comparison = page.getByLabel('Plan comparison');
    await expect(comparison.getByRole('heading', { name: /^Basic$/i })).toBeVisible();
    await expect(comparison.getByRole('heading', { name: /^Pro$/i })).toBeVisible();

    const yearlyButton = page.getByRole('button', { name: /yearly/i });
    const monthlyButton = page.getByRole('button', { name: /^monthly$/i });

    // Yearly is selected by default and hides monthly card prices
    await expect(yearlyButton).toHaveAttribute('aria-pressed', 'true');
    await expect(monthlyButton).toHaveAttribute('aria-pressed', 'false');
    await expect(comparison.getByText('$49.99', { exact: true })).toBeVisible();
    await expect(comparison.getByText('$99.99', { exact: true })).toBeVisible();
    await expect(comparison.getByText(/After your 5-day free trial, you'll be charged \$49\.99\/year/i)).toBeVisible();
    await expect(comparison.getByText(/After your 5-day free trial, you'll be charged \$99\.99\/year/i)).toBeVisible();
    await expect(comparison.getByText(/\$4\.99/)).toHaveCount(0);
    await expect(comparison.getByText(/Monthly billing/i)).toHaveCount(0);

    // One trial button per plan card
    await expect(comparison.getByRole('button', { name: /start basic 5-day trial/i })).toHaveCount(1);
    await expect(comparison.getByRole('button', { name: /start pro 5-day trial/i })).toHaveCount(1);

    // Switching to Monthly displays monthly prices and after-trial lines and hides yearly prices
    await monthlyButton.click();
    await expect(monthlyButton).toHaveAttribute('aria-pressed', 'true');
    await expect(yearlyButton).toHaveAttribute('aria-pressed', 'false');
    await expect(comparison.getByText('$4.99', { exact: true })).toBeVisible();
    await expect(comparison.getByText('$9.99', { exact: true })).toBeVisible();
    await expect(comparison.getByText(/After your 5-day free trial, you'll be charged \$4\.99\/month/i)).toBeVisible();
    await expect(comparison.getByText(/After your 5-day free trial, you'll be charged \$9\.99\/month/i)).toBeVisible();
    await expect(comparison.getByText(/\$49\.99/)).toHaveCount(0);
    await expect(comparison.getByText(/Billed annually/i)).toHaveCount(0);

    // Refund guarantee note links to Terms policy
    const refundLink = page.getByRole('link', { name: /30-day money-back guarantee/i });
    await expect(refundLink).toBeVisible();
    await expect(refundLink).toHaveAttribute('href', '/terms#subscription-and-payment');
  });

  test('FAQ buttons expose aria-expanded and aria-controls on both /faq and /pricing', async ({ page }) => {
    for (const route of ['/faq', '/pricing']) {
      await page.goto(route);
      const refundQuestion = page.getByRole('button', { name: /can i get a refund\?/i });
      await expect(refundQuestion).toBeVisible();
      await expect(refundQuestion).toHaveAttribute('aria-expanded', 'false');

      const controlsId = await refundQuestion.getAttribute('aria-controls');
      expect(controlsId).toBeTruthy();

      const answerEl = page.locator(`#${controlsId}`);
      await expect(answerEl).toBeHidden();

      await refundQuestion.click();
      await expect(refundQuestion).toHaveAttribute('aria-expanded', 'true');
      await expect(answerEl).toBeVisible();

      const supportLink = answerEl.getByRole('link', { name: /contact our support team/i });
      await expect(supportLink).toHaveAttribute('href', 'mailto:support@savr.cam');
    }
  });

  test('FAQ page renders with page heading and first category', async ({ page }) => {
    await page.goto('/faq');

    await expect(page.getByRole('heading', { name: /frequently asked questions/i })).toBeVisible();
    await expect(page.getByText(/getting started/i)).toBeVisible();
  });

  test('Terms page renders canonical billing tier names and tappable support email', async ({ page }) => {
    await page.goto('/terms');

    await expect(page.getByRole('heading', { name: /terms and conditions/i })).toBeVisible();
    // Must reference current canonical tiers (Basic and Pro), not legacy names
    await expect(page.getByText(/\$4\.99\/month/i)).toBeVisible();
    await expect(page.getByText(/\$9\.99\/month/i)).toBeVisible();
    await expect(page.locator('a[href="mailto:support@savr.cam"]').first()).toBeVisible();
  });

  test('Privacy page renders without legacy Firebase references and links support email', async ({ page }) => {
    await page.goto('/privacy');

    await expect(page.getByRole('heading', { name: /privacy policy/i, level: 1 })).toBeVisible();
    // Must reference Supabase as the current data platform
    await expect(page.getByText(/supabase/i).first()).toBeVisible();
    await expect(page.locator('a[href="mailto:support@savr.cam"]').first()).toBeVisible();
  });

  test('sign-up page renders trial price disclosure, legal links, and accessible password toggles', async ({ page }) => {
    await page.goto('/sign-up');

    await expect(page.getByText(/Plans start at \$4\.99\/month or \$49\.99\/year/i)).toBeVisible();
    await expect(page.getByText(/By continuing you agree to the/i)).toBeVisible();
    await expect(page.locator('form ~ div ~ p a[href="/terms"], p a[href="/terms"]').first()).toBeVisible();
    await expect(page.locator('form ~ div ~ p a[href="/privacy"], p a[href="/privacy"]').first()).toBeVisible();

    const toggles = page.getByRole('button', { name: /show password/i });
    await expect(toggles).toHaveCount(2);

    const firstToggle = toggles.first();
    const box = await firstToggle.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);

    await firstToggle.click();
    await expect(page.getByRole('button', { name: /hide password/i })).toHaveCount(1);
    await expect(page.getByRole('button', { name: /hide password/i })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('mobile viewport smoke coverage', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('sign-in page exposes labeled email, password fields, and 44x44 password toggle', async ({ page }) => {
    await page.goto('/sign-in');

    await expect(page.getByRole('heading', { name: /sign in to your account/i })).toBeVisible();
    const emailField = page.getByLabel(/email address/i);
    const passwordField = page.getByLabel(/^password$/i);

    await expect(emailField).toBeVisible();
    await expect(passwordField).toBeVisible();
    await emailField.fill('chef@example.com');
    await passwordField.fill('test-password');
    await expect(emailField).toHaveValue('chef@example.com');
    await expect(passwordField).toHaveValue('test-password');

    const toggle = page.getByRole('button', { name: /show password/i });
    await expect(toggle).toBeVisible();
    const box = await toggle.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await toggle.click();
    await expect(page.getByRole('button', { name: /hide password/i })).toBeVisible();
    await expect(passwordField).toHaveAttribute('type', 'text');

    await expect(page.getByRole('button', { name: /^sign in$/i })).toBeVisible();
  });

  test('mobile nav exposes Contact mailto link and every public page renders shared footer without horizontal scroll', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /toggle navigation menu/i }).click();
    const navContact = page.locator('#savr-nav-menu a[href="mailto:support@savr.cam"]');
    await expect(navContact).toBeVisible();

    const publicRoutes = ['/', '/pricing', '/faq', '/sign-in', '/sign-up', '/forgot-password', '/terms', '/privacy'];
    for (const route of publicRoutes) {
      await page.goto(route);
      const footerNav = page.getByRole('navigation', { name: 'Footer' });
      await expect(footerNav).toBeVisible();
      await expect(footerNav.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
      await expect(footerNav.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
      await expect(footerNav.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', 'mailto:support@savr.cam');

      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(hasHorizontalOverflow, `${route} should not overflow horizontally at 360px`).toBe(false);
    }
  });
});
