import { test, expect, type Page } from '@playwright/test';

interface ViewportSpec {
  label: string;
  width: number;
  height: number;
  category: 'mobile' | 'mobile-landscape' | 'tablet' | 'laptop' | 'desktop' | 'large-display';
}

const VIEWPORTS: ViewportSpec[] = [
  { label: 'small-mobile-360', width: 360, height: 800, category: 'mobile' },
  { label: 'standard-mobile-390', width: 390, height: 844, category: 'mobile' },
  { label: 'large-mobile-430', width: 430, height: 932, category: 'mobile' },
  { label: 'mobile-landscape-800', width: 800, height: 360, category: 'mobile-landscape' },
  { label: 'tablet-portrait-768', width: 768, height: 1024, category: 'tablet' },
  { label: 'tablet-landscape-1024', width: 1024, height: 768, category: 'tablet' },
  { label: 'laptop-1366', width: 1366, height: 768, category: 'laptop' },
  { label: 'desktop-1440', width: 1440, height: 900, category: 'desktop' },
  { label: 'fullhd-1920', width: 1920, height: 1080, category: 'desktop' },
  { label: 'ultrawide-2560', width: 2560, height: 1440, category: 'large-display' },
];

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/companies',
  '/companies/estate',
  '/companies/networks',
  '/estate/properties',
  '/estate/properties/DEMO-PROP-001',
  '/estate/land-plots',
  '/estate/land-plots/LND-SG-003',
  '/careers',
  '/careers/internships',
  '/careers/internships/INT-FSD-001',
  '/contact',
  '/privacy',
];

async function collectLayoutDiagnostics(page: Page, route: string) {
  return page.evaluate((currentRoute) => {
    const docEl = document.documentElement;
    const body = document.body;
    const innerWidth = window.innerWidth;
    const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);

    const h1 = document.querySelector('h1');
    const h1Rect = h1 ? h1.getBoundingClientRect() : null;
    const h1Text = h1 ? (h1.textContent || '').trim() : '';

    const header = document.querySelector('header');
    const nav = document.querySelector('header nav');
    const footer = document.querySelector('footer');
    const hamburger = document.querySelector('button[aria-controls="mobile-navigation-drawer"]');

    // Check elements extending beyond horizontal viewport bounds
    const overflowingElements: string[] = [];
    const checkedSelectors = 'h1, h2, h3, p, a, button, input, select, textarea, img, section > div';
    const els = document.querySelectorAll(checkedSelectors);
    els.forEach((el) => {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      // Exclude elements intentionally scrolling horizontally inside overflow-x-auto wrappers
      let parent: HTMLElement | null = el.parentElement;
      let insideScrollWrapper = false;
      while (parent) {
        const pStyle = window.getComputedStyle(parent);
        if (pStyle.overflowX === 'auto' || pStyle.overflowX === 'scroll') {
          insideScrollWrapper = true;
          break;
        }
        parent = parent.parentElement;
      }
      if (insideScrollWrapper) return;
      if (rect.right > innerWidth + 2 || rect.left < -2) {
        overflowingElements.push(
          `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ').slice(0, 2).join('.') : ''} [left=${Math.round(rect.left)}, right=${Math.round(rect.right)} > ${innerWidth}]`
        );
      }
    });

    // Verify local/origin images loaded properly and all images have alt text
    const badImages: string[] = [];
    document.querySelectorAll('img').forEach((img) => {
      const style = window.getComputedStyle(img);
      if (style.display === 'none' || style.visibility === 'hidden') return;
      const alt = img.getAttribute('alt');
      if (alt === null || alt.trim() === '') {
        badImages.push(`Missing alt on ${img.src}`);
      }
      const isLocal = img.src.startsWith(window.location.origin) || img.src.startsWith('/');
      if (isLocal && img.complete && img.naturalWidth === 0) {
        badImages.push(`Broken local image ${img.src}`);
      }
    });

    // Verify header nav links do not overlap on desktop (lg+)
    const overlappingNavItems: string[] = [];
    if (innerWidth >= 1024 && nav) {
      const visibleItems = Array.from(nav.querySelectorAll('a, button')).filter((el) => {
        const s = window.getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      });
      for (let i = 0; i < visibleItems.length - 1; i++) {
        const a = visibleItems[i].getBoundingClientRect();
        const b = visibleItems[i + 1].getBoundingClientRect();
        // Same row check
        if (Math.abs(a.top - b.top) < 12 && a.right > b.left + 1) {
          overlappingNavItems.push(
            `"${visibleItems[i].textContent?.trim()}" overlaps "${visibleItems[i + 1].textContent?.trim()}"`
          );
        }
      }
    }

    // Touch target size check on hamburger when mobile/tablet portrait (< 1024px)
    let hamburgerBox = null;
    if (hamburger) {
      const s = window.getComputedStyle(hamburger);
      if (s.display !== 'none' && s.visibility !== 'hidden') {
        const r = hamburger.getBoundingClientRect();
        hamburgerBox = { width: Math.round(r.width), height: Math.round(r.height) };
      }
    }

    return {
      route: currentRoute,
      innerWidth,
      scrollWidth,
      hasHorizontalOverflow: scrollWidth > innerWidth,
      hasHeader: Boolean(header),
      hasFooter: Boolean(footer),
      h1Text,
      h1Visible: Boolean(h1Rect && h1Rect.width > 0 && h1Rect.height > 0),
      overflowingElements: overflowingElements.slice(0, 8),
      badImages,
      overlappingNavItems,
      hamburgerBox,
    };
  }, route);
}

test.describe('Multi-Viewport Responsive Layout Matrix', () => {
  for (const vp of VIEWPORTS) {
    test(`${vp.label} (${vp.width}x${vp.height}) renders all public routes cleanly`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const failedCriticalRequests: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          const text = msg.text();
          // Ignore third-party Unsplash network hiccups if offline
          if (!text.includes('images.unsplash.com')) {
            consoleErrors.push(text);
          }
        }
      });
      page.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });
      page.on('response', (res) => {
        const url = res.url();
        const isSameOrigin = url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost');
        if (isSameOrigin && res.status() >= 400 && !url.includes('does-not-exist')) {
          failedCriticalRequests.push(`${res.status()} ${url}`);
        }
      });

      for (const route of PUBLIC_ROUTES) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await page.locator('h1').first().waitFor({ state: 'visible', timeout: 10_000 });
        // Let lazy chunks & API data settle briefly
        await page.waitForLoadState('networkidle').catch(() => {});

        const diag = await collectLayoutDiagnostics(page, route);

        expect(diag.hasHeader, `${vp.label} ${route}: header visible`).toBe(true);
        expect(diag.hasFooter, `${vp.label} ${route}: footer visible`).toBe(true);
        expect(diag.h1Visible, `${vp.label} ${route}: h1 visible`).toBe(true);
        expect(diag.h1Text.length, `${vp.label} ${route}: h1 non-empty`).toBeGreaterThan(0);
        expect(
          diag.hasHorizontalOverflow,
          `${vp.label} ${route}: scrollWidth (${diag.scrollWidth}) <= innerWidth (${diag.innerWidth})`
        ).toBe(false);
        expect(
          diag.overflowingElements,
          `${vp.label} ${route}: clipped/overflowing elements`
        ).toEqual([]);
        expect(diag.badImages, `${vp.label} ${route}: invalid or broken local images`).toEqual([]);
        expect(
          diag.overlappingNavItems,
          `${vp.label} ${route}: overlapping desktop nav items`
        ).toEqual([]);

        if (vp.width < 1024 && diag.hamburgerBox) {
          expect(
            diag.hamburgerBox.width >= 44 && diag.hamburgerBox.height >= 44,
            `${vp.label} ${route}: hamburger touch target >= 44x44 (got ${diag.hamburgerBox.width}x${diag.hamburgerBox.height})`
          ).toBe(true);
        }
      }

      expect(consoleErrors, `${vp.label}: console errors`).toEqual([]);
      expect(pageErrors, `${vp.label}: uncaught page errors`).toEqual([]);
      expect(failedCriticalRequests, `${vp.label}: failed same-origin requests`).toEqual([]);
    });
  }
});
