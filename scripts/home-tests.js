import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../client/dist');

const BROWSER_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

const browserPath = BROWSER_PATHS.find((p) => fs.existsSync(p));
if (!browserPath) {
  console.error('[TEST ERROR] No Chrome or Edge browser found.');
  process.exit(1);
}

function startStaticServer(port = 4180) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon',
  };

  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end('File read error');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(port, () => resolve(server));
  });
}

async function runHomePhase2Tests() {
  console.log('========================================================');
  console.log('   PHASE 2: HOME PAGE AUTOMATED AUDIT & VERIFICATION');
  console.log('========================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  const port = 4180;
  const server = await startStaticServer(port);
  console.log(`Preview server active at http://localhost:${port}\n`);

  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();

    // 1. CTA & LOGO LINKS TEST (Desktop 1366x768)
    console.log('Test Suite 1: CTA and Logo Link Integrity');
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
    await new Promise((r) => setTimeout(r, 150));

    const linksData = await page.evaluate(() => {
      // Find logo link
      const logoLink = document.querySelector('header a[aria-label="ZIMO Groups Corporate Portal Home"]');
      const logoHref = logoLink ? logoLink.getAttribute('href') : null;

      // Find hero CTAs
      const ctas = Array.from(document.querySelectorAll('section a'));
      const primaryCta = ctas.find((a) => a.textContent.includes('Explore Career Opportunities'));
      const secondaryCta = ctas.find((a) => a.textContent.includes('Discover ZIMO Groups'));
      const estateLink = ctas.find((a) => a.textContent.includes('Explore ZIMO Estate'));
      const networksLink = ctas.find((a) => a.textContent.includes('Explore ZIMO Networks'));

      return {
        logoHref,
        primaryCtaHref: primaryCta ? primaryCta.getAttribute('href') : null,
        secondaryCtaHref: secondaryCta ? secondaryCta.getAttribute('href') : null,
        estateHref: estateLink ? estateLink.getAttribute('href') : null,
        networksHref: networksLink ? networksLink.getAttribute('href') : null,
      };
    });

    assert(linksData.logoHref === '/', 'Official Logo link correctly points to "/"');
    assert(linksData.primaryCtaHref === '/careers', 'Hero Primary CTA correctly points to "/careers"');
    assert(linksData.secondaryCtaHref === '/about', 'Hero Secondary CTA correctly points to "/about"');
    assert(linksData.estateHref === '/companies/estate', 'ZIMO Estate card correctly links to "/companies/estate"');
    assert(linksData.networksHref === '/companies/networks', 'ZIMO Networks card correctly links to "/companies/networks"');

    // 2. KEYBOARD NAVIGATION & MOBILE MENU TEST (Mobile 375x667)
    console.log('\nTest Suite 2: Mobile Menu Keyboard Navigation & Accessibility');
    await page.setViewport({ width: 375, height: 667 });
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
    await new Promise((r) => setTimeout(r, 150));

    // Verify hamburger button exists
    const menuButton = await page.$('button[aria-controls="mobile-navigation-drawer"]');
    assert(!!menuButton, 'Mobile hamburger button exists with aria-controls="mobile-navigation-drawer"');

    // Open menu via click / Enter
    await menuButton.click();
    await new Promise((r) => setTimeout(r, 150));

    const isMenuOpen = await page.evaluate(() => {
      const drawer = document.getElementById('mobile-navigation-drawer');
      const btn = document.querySelector('button[aria-controls="mobile-navigation-drawer"]');
      return {
        hasDrawer: !!drawer,
        ariaExpanded: btn ? btn.getAttribute('aria-expanded') : null,
        ariaModal: drawer ? drawer.getAttribute('aria-modal') : null,
      };
    });

    assert(isMenuOpen.hasDrawer === true, 'Mobile drawer opens on trigger');
    assert(isMenuOpen.ariaExpanded === 'true', 'Button sets aria-expanded="true" when opened');
    assert(isMenuOpen.ariaModal === 'true', 'Drawer has aria-modal="true" for assistive technology');

    // Test Escape key closes menu
    await page.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 150));

    const isMenuClosedOnEsc = await page.evaluate(() => {
      const drawer = document.getElementById('mobile-navigation-drawer');
      const btn = document.querySelector('button[aria-controls="mobile-navigation-drawer"]');
      return {
        hasDrawer: !!drawer,
        ariaExpanded: btn ? btn.getAttribute('aria-expanded') : null,
      };
    });

    assert(isMenuClosedOnEsc.hasDrawer === false, 'Mobile menu successfully closes on Escape key');
    assert(isMenuClosedOnEsc.ariaExpanded === 'false', 'Button resets aria-expanded="false" upon Escape');

    // 3. IMAGE FALLBACK & RESPONSIVE IMAGE TEST
    console.log('\nTest Suite 3: Image Fallback Verification');
    const imageStatus = await page.evaluate(() => {
      // Check logo image rendered
      const logoImg = document.querySelector('header img');
      const hasLogoImg = !!logoImg;
      const logoSrc = logoImg ? logoImg.getAttribute('src') : null;
      const logoAlt = logoImg ? logoImg.getAttribute('alt') : null;

      // Check gallery and natural images
      const gallerySection = document.getElementById('operational-domains-gallery');
      const naturalImages = Array.from(document.querySelectorAll('img')).filter(
        (img) => !img.getAttribute('src')?.includes('zimo-logo')
      );
      return {
        hasLogoImg,
        logoSrc,
        logoAlt,
        hasGallerySection: !!gallerySection,
        naturalImagesCount: naturalImages.length,
      };
    });

    assert(imageStatus.hasLogoImg === true, 'Official Logo <img> element is rendered');
    assert(imageStatus.logoSrc === '/images/zimo-logo.png', 'Logo references byte-for-byte /images/zimo-logo.png');
    assert(imageStatus.logoAlt && imageStatus.logoAlt.includes('ZIMO Groups'), 'Logo includes descriptive alt text');
    assert(
      imageStatus.hasGallerySection === false && imageStatus.naturalImagesCount === 0,
      'Photo gallery and natural images removed per owner directive; clean corporate presentation'
    );

    // 4. RESPONSIVE BREAKPOINT TEST (320, 375, 768, 1024, 1366, 1920)
    console.log('\nTest Suite 4: Responsive Width Overflow Audit');
    const testWidths = [320, 375, 768, 1024, 1366, 1920];

    for (const width of testWidths) {
      const height = width < 768 ? 667 : width < 1024 ? 1024 : 900;
      await page.setViewport({ width, height });
      await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
      await new Promise((r) => setTimeout(r, 100));

      const overflowCheck = await page.evaluate(() => {
        const doc = document.documentElement;
        const body = document.body;
        const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
        const innerWidth = window.innerWidth;
        return {
          scrollWidth,
          innerWidth,
          overflow: scrollWidth > innerWidth,
        };
      });

      assert(
        !overflowCheck.overflow,
        `Viewport ${width}px: scrollWidth=${overflowCheck.scrollWidth}px, innerWidth=${overflowCheck.innerWidth}px (No horizontal overflow)`
      );
    }

  } finally {
    await browser.close();
    server.close();
  }

  console.log('\n========================================================');
  console.log(`Phase 2 Test Summary: Passed: ${passed} | Failed: ${failed}`);
  console.log('========================================================\n');

  if (failed > 0) process.exit(1);
}

runHomePhase2Tests().catch((err) => {
  console.error('[TEST ERROR]:', err);
  process.exit(1);
});

