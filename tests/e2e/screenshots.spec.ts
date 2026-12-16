import { test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'test-results', 'responsive-screenshots');

const SCREENSHOT_VIEWPORTS = [
  { name: 'mobile-360x800', width: 360, height: 800 },
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
  { name: 'laptop-1366x768', width: 1366, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
];

const KEY_PAGES = [
  { slug: 'home', route: '/' },
  { slug: 'estate', route: '/companies/estate' },
  { slug: 'networks', route: '/companies/networks' },
  { slug: 'properties', route: '/estate/properties' },
  { slug: 'land-plots', route: '/estate/land-plots' },
  { slug: 'internships', route: '/careers/internships' },
  { slug: 'contact', route: '/contact' },
];

test.describe('Responsive Visual Screenshots', () => {
  test('Generate screenshots across mobile, tablet, laptop, and desktop sizes', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Screenshots generated once under Chromium');

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    for (const vp of SCREENSHOT_VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const item of KEY_PAGES) {
        await page.goto(item.route, { waitUntil: 'domcontentloaded' });
        await page.locator('h1').first().waitFor({ state: 'visible', timeout: 10_000 });
        await page.waitForLoadState('networkidle').catch(() => {});

        const fileName = `${item.slug}-${vp.name}.png`;
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, fileName),
          fullPage: false,
        });
      }
    }
  });
});
