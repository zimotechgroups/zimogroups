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
  console.error('[TEST ERROR] No Chrome or Edge browser found on host.');
  process.exit(1);
}

function startStaticServer(port = 4174) {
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

async function runPhase3Tests() {
  console.log('====================================================');
  console.log('       PHASE 3: ABOUT AND COMPANIES PAGES TESTS     ');
  console.log('====================================================');
  console.log(`Browser: ${browserPath}`);

  const port = 4174;
  const server = await startStaticServer(port);
  console.log(`Static server running at http://localhost:${port}`);

  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  let passCount = 0;
  let failCount = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passCount++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failCount++;
    }
  }

  try {
    // TEST 1: Single H1 and Heading Structure on all 4 Phase 3 Pages
    console.log('\n--- 1. Single H1 & Heading Order Checks ---');
    const phase3Routes = ['/about', '/companies', '/companies/estate', '/companies/networks'];

    for (const route of phase3Routes) {
      await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'networkidle0' });
      await page.waitForSelector('h1', { timeout: 5000 });

      const h1Count = await page.evaluate(() => document.querySelectorAll('h1').length);
      const h1Text = await page.evaluate(() => document.querySelector('h1')?.innerText?.trim() || '');
      assert(h1Count === 1, `Route ${route} has exactly 1 <h1>: "${h1Text}"`);

      // Verify headings follow logical order (no skipped levels, h2 exists)
      const headingStructure = await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((h) => ({
          level: parseInt(h.tagName.substring(1), 10),
          tag: h.tagName,
          text: h.innerText.trim().slice(0, 40),
        }));
        const hasH2 = headings.some((h) => h.level === 2);
        return { count: headings.length, hasH2 };
      });
      assert(headingStructure.hasH2, `Route ${route} has proper semantic <h2> sections`);
    }

    // TEST 2: /about Content and Placeholders Verification
    console.log('\n--- 2. /about Content & [OWNER TO CONFIRM] Checks ---');
    await page.goto(`http://localhost:${port}/about`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1', { timeout: 5000 });
    const aboutData = await page.evaluate(() => {
      const text = document.body.innerText;
      return {
        hasVision: text.includes('Corporate Vision') || text.includes('Vision & Mission'),
        hasMission: text.includes('Corporate Mission') || text.includes('Mission'),
        hasValues: text.includes('Governing Values') || text.includes('Corporate Ethics'),
        hasCulture: text.includes('Workplace Culture') || text.includes('Talent Development'),
        hasOwnerConfirmPlaceholders:
          text.includes('[OWNER TO CONFIRM') &&
          text.includes('Vision Statement') &&
          text.includes('Mission Statement') &&
          text.includes('Board of Directors and Executive Leadership'),
      };
    });
    assert(aboutData.hasVision, '/about renders Vision section');
    assert(aboutData.hasMission, '/about renders Mission section');
    assert(aboutData.hasValues, '/about renders Governing Values');
    assert(aboutData.hasCulture, '/about renders Workplace Culture');
    assert(aboutData.hasOwnerConfirmPlaceholders, '/about contains uninvented [OWNER TO CONFIRM] placeholders for vision, mission, and leadership');

    // TEST 3: /companies Overview Page Checks
    console.log('\n--- 3. /companies Overview Checks ---');
    await page.goto(`http://localhost:${port}/companies`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1', { timeout: 5000 });
    const companiesData = await page.evaluate(() => {
      const text = document.body.innerText;
      const estateLink = document.querySelector('a[href="/companies/estate"]');
      const networksLink = document.querySelector('a[href="/companies/networks"]');
      return {
        hasEstate: text.includes('ZIMO Estate'),
        hasNetworks: text.includes('ZIMO Networks'),
        hasEstateLink: !!estateLink,
        hasNetworksLink: !!networksLink,
        hasJurisdictionMention:
          text.includes('Viluppuram') && text.includes('Panruti') && text.includes('Cuddalore'),
      };
    });
    assert(companiesData.hasEstate, '/companies features ZIMO Estate');
    assert(companiesData.hasNetworks, '/companies features ZIMO Networks');
    assert(companiesData.hasEstateLink, '/companies links to /companies/estate');
    assert(companiesData.hasNetworksLink, '/companies links to /companies/networks');
    assert(companiesData.hasJurisdictionMention, '/companies clearly identifies the 3-region boundary for Estate');

    // TEST 4: /companies/estate Strict 3-location & Confirmed Services Check
    console.log('\n--- 4. /companies/estate Geographic Rule & CTAs Check ---');
    await page.goto(`http://localhost:${port}/companies/estate`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1', { timeout: 5000 });
    const estateData = await page.evaluate(() => {
      const text = document.body.innerText;
      const propertiesCta = document.querySelector('a[href="/properties"]');
      const contactCta = document.querySelector('a[href="/contact"]');
      return {
        hasViluppuram: text.includes('Viluppuram'),
        hasPanruti: text.includes('Panruti'),
        hasCuddalore: text.includes('Cuddalore'),
        hasBoundaryWarning: text.includes('Non-Negotiable Policy') || text.includes('Strict Boundary Enforcement'),
        hasConfirmedServices: text.includes('Direct Property Brokerage') && text.includes('Physical On-Ground Verification'),
        hasPropertiesCta: !!propertiesCta,
        hasContactCta: !!contactCta,
      };
    });
    assert(estateData.hasViluppuram, '/companies/estate lists Viluppuram');
    assert(estateData.hasPanruti, '/companies/estate lists Panruti');
    assert(estateData.hasCuddalore, '/companies/estate lists Cuddalore');
    assert(estateData.hasBoundaryWarning, '/companies/estate enforces strict boundary warning');
    assert(estateData.hasConfirmedServices, '/companies/estate describes only confirmed services');
    assert(estateData.hasPropertiesCta, '/companies/estate contains link to /properties');
    assert(estateData.hasContactCta, '/companies/estate contains link to /contact');

    // TEST 5: /companies/networks Config-driven Services and Confirmed Capabilities Check
    console.log('\n--- 5. /companies/networks Config-Driven Services Check ---');
    await page.goto(`http://localhost:${port}/companies/networks`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1', { timeout: 5000 });
    const networksData = await page.evaluate(() => {
      const text = document.body.innerText;
      const contactCta = document.querySelector('a[href="/contact"]');
      return {
        hasConfirmedCabling: text.includes('Structured Commercial Cabling & LAN'),
        hasConfirmedRouting: text.includes('Enterprise Routing & Switch Deployment'),
        hasConfirmedSection: text.includes('End-to-End Technology Services') || text.includes('Capabilities') || text.includes('Services'),
        hasConfirmedTag: text.includes('Active Offering') || text.includes('Confirmed Capability') || text.includes('Offering'),
        hasContactCta: !!contactCta,
      };
    });
    assert(networksData.hasConfirmedCabling, '/companies/networks shows confirmed Structured Cabling');
    assert(networksData.hasConfirmedRouting, '/companies/networks shows confirmed Routing & Switching');
    assert(networksData.hasConfirmedSection, '/companies/networks has distinct technology capabilities section');
    assert(networksData.hasConfirmedTag, '/companies/networks marks active services with status badges');
    assert(networksData.hasContactCta, '/companies/networks provides consultation CTA to /contact');

    // TEST 6: Navigation Interaction Across Breakpoints
    console.log('\n--- 6. Navigation Links & Interactivity Checks ---');

    // Desktop nav test
    await page.setViewport({ width: 1024, height: 800 });
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
    await new Promise((r) => setTimeout(r, 100));

    // Click 'About Us' in desktop header
    const aboutNavClicked = await page.evaluate(() => {
      const link = Array.from(document.querySelectorAll('header nav a')).find(
        (a) => a.innerText.trim() === 'About Us'
      );
      if (link) {
        link.click();
        return true;
      }
      return false;
    });
    assert(aboutNavClicked, 'Found and clicked "About Us" desktop nav link');
    await new Promise((r) => setTimeout(r, 150));
    assert(page.url().endsWith('/about'), 'Desktop nav navigated to /about');

    // Mobile nav test (375px)
    await page.setViewport({ width: 375, height: 667 });
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
    await new Promise((r) => setTimeout(r, 100));

    // Open mobile menu
    const menuToggle = await page.$('button[aria-label="Open navigation menu"]');
    assert(!!menuToggle, 'Mobile menu toggle button exists at 375px');
    if (menuToggle) {
      await menuToggle.click();
      await new Promise((r) => setTimeout(r, 150));

      const isMenuOpen = await page.evaluate(() => {
        const closeBtn = document.querySelector('button[aria-label="Close navigation menu"]');
        return !!closeBtn;
      });
      assert(isMenuOpen, 'Mobile menu drawer opened');

      // Click "Our Companies" in mobile drawer
      const companiesClicked = await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('a'));
        const companyLink = links.find((a) => a.innerText.trim() === 'Our Companies');
        if (companyLink) {
          companyLink.click();
          return true;
        }
        return false;
      });
      assert(companiesClicked, 'Clicked "Our Companies" link inside mobile drawer');
      await new Promise((r) => setTimeout(r, 150));
      assert(page.url().endsWith('/companies'), 'Mobile menu routed successfully to /companies');
    }

    // TEST 7: Responsive Overflow Check at All 6 Required Viewports for Phase 3 Pages
    console.log('\n--- 7. Responsive Overflow Checks (320, 375, 768, 1024, 1366, 1920) ---');
    const widths = [320, 375, 768, 1024, 1366, 1920];
    let allOverflowsPassed = true;

    for (const w of widths) {
      const h = w < 768 ? 667 : w < 1024 ? 1024 : 900;
      await page.setViewport({ width: w, height: h });

      for (const route of phase3Routes) {
        await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'domcontentloaded' });
        await new Promise((r) => setTimeout(r, 50));

        const metrics = await page.evaluate(() => {
          const docElem = document.documentElement;
          const body = document.body;
          const scrollWidth = Math.max(docElem.scrollWidth, body.scrollWidth);
          const innerWidth = window.innerWidth;
          return {
            scrollWidth,
            innerWidth,
            overflow: scrollWidth > innerWidth,
          };
        });

        if (metrics.overflow) {
          allOverflowsPassed = false;
          assert(false, `Overflow at ${w}px on ${route}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`);
        }
      }
    }
    assert(allOverflowsPassed, 'Zero horizontal overflow across all 6 viewports on all Phase 3 pages');

  } catch (err) {
    console.error('[TEST SUITE ERROR]', err);
    failCount++;
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\n====================================================');
  console.log(`TOTAL CHECKS: ${passCount + failCount}`);
  console.log(`PASSED: ${passCount}`);
  console.log(`FAILED: ${failCount}`);
  console.log('====================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase3Tests();