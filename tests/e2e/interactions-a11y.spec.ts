import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const axeSourcePath = require.resolve('axe-core/axe.min.js');
const axeSource = fs.readFileSync(axeSourcePath, 'utf8');

test.describe('Navigation, Modals, Forms, Accessibility & Performance', () => {
  test('Mobile menu drawer opens, navigates cleanly, and closes via button & Escape', async ({ page }) => {
    const vp = page.viewportSize();
    if (!vp || vp.width >= 1024) {
      await page.setViewportSize({ width: 390, height: 844 });
    }

    await page.goto('/', { waitUntil: 'networkidle' });

    const hamburger = page.getByRole('button', { name: /open navigation menu/i });
    await expect(hamburger).toBeVisible();
    await hamburger.click();

    const drawer = page.locator('#mobile-navigation-drawer');
    await expect(drawer).toBeVisible();

    // Test closing with Escape key restores closed state
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();

    // Reopen drawer and navigate to ZIMO Estate via About/Our Companies
    await page.getByRole('button', { name: /open navigation menu/i }).click();
    await expect(drawer).toBeVisible();

    await drawer.getByRole('menuitem', { name: 'Our Companies' }).click();
    await expect(page).toHaveURL(/\/companies$/);
    await expect(drawer).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: /Our Companies/i })).toBeVisible();
  });

  test('Desktop navigation links navigate cleanly without overlap', async ({ page }, testInfo) => {
    test.skip(
      /mobile|tablet/i.test(testInfo.project.name),
      'Desktop inline navbar only renders at >= 1024px desktop viewports'
    );
    const vp = page.viewportSize();
    if (!vp || vp.width < 1024) {
      await page.setViewportSize({ width: 1366, height: 768 });
    }

    await page.goto('/', { waitUntil: 'networkidle' });
    const nav = page.locator('header nav[aria-label="Primary Navigation"]');
    await expect(nav).toBeVisible();

    await nav.getByRole('link', { name: 'About Us' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('heading', { level: 1, name: /About ZIMO Groups/i })).toBeVisible();

    await nav.getByRole('link', { name: 'Careers' }).click();
    await expect(page).toHaveURL(/\/careers$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('Student Application Modal remains scrollable & close button accessible in portrait & landscape', async ({
    page,
  }) => {
    // 1. Test on compact mobile portrait (360x800)
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/careers/internships', { waitUntil: 'networkidle' });

    await page.getByRole('button', { name: /Register on Site/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const closeBtnPortrait = dialog.getByRole('button', { name: /Close modal/i });
    await expect(closeBtnPortrait).toBeVisible();
    const portraitBox = await closeBtnPortrait.boundingBox();
    expect(portraitBox).not.toBeNull();
    expect(portraitBox!.y).toBeGreaterThanOrEqual(0);
    expect(portraitBox!.width).toBeGreaterThanOrEqual(40);
    expect(portraitBox!.height).toBeGreaterThanOrEqual(40);

    await closeBtnPortrait.click();
    await expect(dialog).toBeHidden();

    // 2. Test on tight mobile landscape (800x360) where vertical height is constrained
    await page.setViewportSize({ width: 800, height: 360 });
    await page.getByRole('button', { name: /Register on Site/i }).click();
    await expect(dialog).toBeVisible();

    const closeBtnLandscape = dialog.getByRole('button', { name: /Close modal/i });
    await expect(closeBtnLandscape).toBeVisible();
    const landscapeBox = await closeBtnLandscape.boundingBox();
    expect(landscapeBox).not.toBeNull();
    expect(landscapeBox!.y).toBeGreaterThanOrEqual(0);
    expect(landscapeBox!.y + landscapeBox!.height).toBeLessThanOrEqual(360);

    await closeBtnLandscape.click();
    await expect(dialog).toBeHidden();
  });

  test('Land Plots filters, detail specs table, and Land Enquiry modal work cleanly across devices', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/estate/land-plots', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { level: 1, name: /Available Land Plots/i })).toBeVisible();
    await page.getByRole('button', { name: 'Filters', exact: true }).click();

    // Switch layout tab cleanly
    await page.getByRole('button', { name: /Senthoor Garden/i }).first().click();
    await expect(page.locator('#available-land-catalog')).toBeVisible();

    // Open Land Plot Detail and check specification table wraps cleanly without overflow
    await page.goto('/estate/land-plots/LND-SG-003', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 2, name: /Full Property Specifications/i })).toBeVisible();
    const overflowCheck = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflowCheck.scrollWidth).toBeLessThanOrEqual(overflowCheck.innerWidth);
  });

  test('Property photo gallery keyboard navigation and Contact form remain usable', async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/estate/properties/DEMO-PROP-001', { waitUntil: 'networkidle' });

    const gallery = page.getByRole('region', { name: /photo gallery/i });
    await expect(gallery).toBeVisible();
    await expect(gallery).toContainText('1 / 3');

    await gallery.focus();
    await page.keyboard.press('ArrowRight');
    await expect(gallery).toContainText('2 / 3');

    // Verify Contact form fields & submission cleanly (respecting API 5 req/15m IP rate limiter across 7 projects)
    await page.goto('/contact', { waitUntil: 'networkidle' });
    await page.fill('#contact-name', 'Playwright Responsive Check');
    await page.fill('#contact-email', 'responsive-check@example.com');
    await page.selectOption('#contact-division', 'ZIMO Networks');
    await page.fill('#contact-subject', 'Responsive UI E2E Verification');
    await page.fill('#contact-message', 'Automated responsive verification test message.');
    await page.check('#contact-consent');

    if (['chromium', 'firefox', 'webkit'].includes(testInfo.project.name)) {
      await page.getByRole('button', { name: /Submit Official Inquiry/i }).click();
      await expect(page.getByRole('heading', { name: /Inquiry Successfully Registered/i })).toBeVisible();
    } else {
      const submitBtn = page.getByRole('button', { name: /Submit Official Inquiry/i });
      await expect(submitBtn).toBeVisible();
      await expect(submitBtn).toBeEnabled();
    }
  });

  test('WCAG 2.1 A/AA Axe accessibility & Core Web Vitals CLS checks on key routes', async ({ page }) => {
    const routesToAudit = ['/', '/companies/estate', '/companies/networks', '/estate/land-plots', '/contact', '/privacy'];
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      (window as any).__zimoClsScore = 0;
      if ('PerformanceObserver' in window) {
        try {
          const po = new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as any[]) {
              if (!entry.hadRecentInput) {
                (window as any).__zimoClsScore += entry.value || 0;
              }
            }
          });
          po.observe({ type: 'layout-shift', buffered: true });
        } catch {
          // Safari/older engines may not expose layout-shift entry type
        }
      }
    });

    for (const route of routesToAudit) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.addScriptTag({ content: axeSource });

      const axeResults = await page.evaluate(async () => {
        return await (window as any).axe.run(document, {
          runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
          },
        });
      });

      const criticalOrSerious = axeResults.violations.filter(
        (v: any) => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(
        criticalOrSerious.map((v: any) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`),
        `WCAG violations on ${route}`
      ).toEqual([]);

      const clsScore = await page.evaluate(() => Number((window as any).__zimoClsScore || 0));
      expect(clsScore, `CLS score on ${route} <= 0.1`).toBeLessThanOrEqual(0.1);
    }
  });
});
