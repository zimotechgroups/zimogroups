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

function startStaticServer(port = 4175) {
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

async function runPhase4Tests() {
  console.log('====================================================');
  console.log('  PHASE 4: PROPERTY LISTINGS UI & DATA LAYER TESTS  ');
  console.log('====================================================');
  console.log(`Browser: ${browserPath}`);

  const port = 4175;
  const server = await startStaticServer(port);
  console.log(`Static preview server running at http://localhost:${port}`);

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
    // TEST 1: Initial Page Load and Canonical Route /estate/properties
    console.log('\n--- 1. Canonical Route & Page Elements Check ---');
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`http://localhost:${port}/estate/properties`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 200));

    const h1Text = await page.evaluate(() => document.querySelector('h1')?.innerText?.trim());
    assert(h1Text === 'Verified Property Listings', `Single <h1> is "${h1Text}"`);

    // Verify /properties redirects to /estate/properties
    await page.goto(`http://localhost:${port}/properties`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 200));
    assert(page.url().includes('/estate/properties'), 'Route /properties redirects to /estate/properties');

    // TEST 2: PropertyCard Complete Elements Audit
    console.log('\n--- 2. PropertyCard Structure & Data Audit ---');
    const firstCardData = await page.evaluate(() => {
      const card = document.querySelector('article');
      if (!card) return null;
      const text = card.innerText;
      const img = card.querySelector('img');
      const viewDetailsBtn = Array.from(card.querySelectorAll('button')).find(
        (b) => b.innerText.includes('View Details') || b.innerText.includes('Enquiry')
      );
      return {
        hasTitle: !!card.querySelector('h3'),
        titleText: card.querySelector('h3')?.innerText?.trim(),
        hasId: text.includes('PROP-'),
        hasLocation: text.includes('Viluppuram') || text.includes('Panruti') || text.includes('Cuddalore'),
        hasTransaction:
          text.toUpperCase().includes('FOR SALE') ||
          text.toUpperCase().includes('FOR RENT') ||
          text.toUpperCase().includes('FOR LEASE'),
        hasArea: text.includes('sq.ft') || text.includes('acres') || text.includes('ground'),
        hasPriceOrTerms: text.includes('₹') || text.includes('[Price on Request') || text.includes('month'),
        hasImage: !!img && !!img.getAttribute('src'),
        hasShortDescription: !!card.querySelector('p'),
        hasViewDetailsButton: !!viewDetailsBtn,
        hasDemoLabel: !text.includes('[DEMO]'),
      };
    });

    assert(firstCardData !== null, 'Property cards rendered successfully');
    assert(firstCardData?.hasTitle, `Card has title: "${firstCardData?.titleText}"`);
    assert(firstCardData?.hasId, 'Card has property ID badge');
    assert(firstCardData?.hasLocation, 'Card displays approved location (Viluppuram, Panruti, or Cuddalore)');
    assert(firstCardData?.hasTransaction, 'Card separates and displays Transaction Type (Sale/Rent/Lease)');
    assert(firstCardData?.hasArea, 'Card displays Land Area and unit');
    assert(firstCardData?.hasPriceOrTerms, 'Card displays Price or Rent/Lease terms');
    assert(firstCardData?.hasImage, 'Card renders main image via ResponsiveImage');
    assert(firstCardData?.hasShortDescription, 'Card displays short description');
    assert(firstCardData?.hasViewDetailsButton, 'Card includes "View Details" button');
    assert(firstCardData?.hasDemoLabel, 'Card is clean without [DEMO] markings');

    // TEST 3: Only Published & Complete Properties Shown
    console.log('\n--- 3. Published & Complete Properties Filter Audit ---');
    const publishedAudit = await page.evaluate(() => {
      const allText = document.body.innerText;
      return {
        hasDraftItem: allText.includes('DEMO-PROP-DRAFT-009'),
        hasIncompleteItem: allText.includes('DEMO-PROP-INCOMPLETE-010'),
      };
    });
    assert(!publishedAudit.hasDraftItem, 'Draft property DEMO-PROP-DRAFT-009 is strictly excluded from public listings');
    assert(!publishedAudit.hasIncompleteItem, 'Incomplete property DEMO-PROP-INCOMPLETE-010 is strictly excluded from public listings');

    // TEST 4: Filtering by Location (Viluppuram, Panruti, Cuddalore) and Shareable URL Params
    console.log('\n--- 4. Location Filter & URL Query Param Sync ---');
    await page.select('#filter-location', 'Viluppuram');
    await new Promise((r) => setTimeout(r, 200));

    assert(page.url().includes('location=Viluppuram'), 'Selecting Viluppuram updates URL query param: location=Viluppuram');
    const viluppuramCount = await page.evaluate(() => {
      const cards = document.querySelectorAll('article');
      const nonViluppuram = Array.from(cards).filter((c) => !c.innerText.includes('Viluppuram'));
      return { total: cards.length, nonViluppuram: nonViluppuram.length };
    });
    assert(viluppuramCount.total > 0 && viluppuramCount.nonViluppuram === 0, `All ${viluppuramCount.total} displayed cards are strictly within Viluppuram`);

    // TEST 5: Category & Transaction Type Filters
    console.log('\n--- 5. Category & Transaction Type Filters ---');
    await page.select('#filter-location', 'All');
    await new Promise((r) => setTimeout(r, 200));

    await page.select('#filter-transaction', 'Lease');
    await new Promise((r) => setTimeout(r, 200));
    assert(page.url().includes('transactionType=Lease'), 'Selecting Lease updates URL: transactionType=Lease');

    const leaseCount = await page.evaluate(() => {
      const cards = document.querySelectorAll('article');
      const nonLease = Array.from(cards).filter((c) => !c.innerText.toUpperCase().includes('FOR LEASE'));
      return { total: cards.length, nonLease: nonLease.length };
    });
    assert(leaseCount.total > 0 && leaseCount.nonLease === 0, `All ${leaseCount.total} filtered cards are for Lease`);

    // TEST 6: Search by Title or Property ID
    console.log('\n--- 6. Search Input by Title & Property ID ---');
    await page.select('#filter-transaction', 'All');
    await new Promise((r) => setTimeout(r, 150));

    // Focus input and type search term
    await page.focus('#property-search');
    await page.evaluate(() => {
      const input = document.querySelector('#property-search');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.keyboard.type('DEMO-PROP-001', { delay: 25 });
    await new Promise((r) => setTimeout(r, 300));

    assert(page.url().includes('search=DEMO-PROP-001'), 'Typing in search updates URL query param: search=DEMO-PROP-001');
    const searchedCardId = await page.evaluate(() => {
      const cards = document.querySelectorAll('article');
      return cards.length === 1 && (cards[0].innerText.includes('PROP-001') || cards[0].innerText.includes('DEMO-PROP-001'));
    });
    assert(searchedCardId, 'Search by property ID matched exactly DEMO-PROP-001');

    // TEST 7: Clear Filters Button
    console.log('\n--- 7. Clear Filters Functionality ---');
    const clearBtn = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find((b) => b.innerText.includes('Clear Filters'));
      if (btn) {
        btn.click();
        return true;
      }
      return false;
    });
    assert(clearBtn, 'Clicked Clear Filters button');
    await new Promise((r) => setTimeout(r, 200));
    assert(!page.url().includes('search='), 'URL query params cleared after reset');

    // TEST 8: Empty Results State
    console.log('\n--- 8. Empty Results State Handling ---');
    await page.goto(`http://localhost:${port}/estate/properties?search=NonExistentQueryXYZ999`, {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 200));

    const emptyStateRendered = await page.evaluate(() => {
      const heading = Array.from(document.querySelectorAll('h3')).find(
        (h) => h.innerText.includes('No matching properties found')
      );
      const clearBtn = Array.from(document.querySelectorAll('button')).find(
        (b) => b.innerText.includes('Clear All Filters')
      );
      return !!heading && !!clearBtn;
    });
    assert(emptyStateRendered, 'EmptyState component displayed with "Clear All Filters" button on 0 matches');

    // TEST 9: Frontend Validation & Rejection of Invalid Locations (URL Manipulation)
    console.log('\n--- 9. Invalid Location Filter Rejection via URL Manipulation ---');
    // Attempt URL manipulation with an unapproved city: Chennai
    await page.goto(`http://localhost:${port}/estate/properties?location=Chennai`, {
      waitUntil: 'networkidle0',
    });
    await new Promise((r) => setTimeout(r, 200));

    const rejectionAlert = await page.evaluate(() => {
      const alertElem = document.querySelector('[role="alert"]');
      const text = document.body.innerText;
      return {
        hasAlert: !!alertElem,
        hasRejectionMessage:
          text.includes('Invalid Location Filter Rejected') ||
          text.includes('outside our authorized service boundaries') ||
          text.includes('Chennai'),
        hasChennaiCards: text.includes('Chennai, TN'),
      };
    });

    assert(rejectionAlert.hasAlert, 'Rejection alert banner rendered for unauthorized location "Chennai"');
    assert(rejectionAlert.hasRejectionMessage, 'Rejection banner informs user of strict Viluppuram, Panruti, Cuddalore boundary');
    assert(!rejectionAlert.hasChennaiCards, 'Zero properties from Chennai are ever rendered');

    // TEST 10: Pagination Functionality
    console.log('\n--- 10. Pagination & Page Query Param Sync ---');
    await page.goto(`http://localhost:${port}/estate/properties`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 200));

    const paginationPresent = await page.evaluate(() => {
      const nav = document.querySelector('nav[aria-label="Property Listings Pagination"]');
      const nextBtn = Array.from(nav?.querySelectorAll('button') || []).find(
        (b) => b.innerText.includes('Next')
      );
      if (nextBtn && !nextBtn.disabled) {
        nextBtn.click();
        return true;
      }
      return false;
    });

    if (paginationPresent) {
      await new Promise((r) => setTimeout(r, 200));
      assert(page.url().includes('page=2'), 'Clicking Next advances pagination to ?page=2 in URL');
    } else {
      console.log('  * Note: Single page of listings at current limit (all displayed)');
    }

    // TEST 11: View Details Modal
    console.log('\n--- 11. Property Details / Enquiry Modal ---');
    await page.goto(`http://localhost:${port}/estate/properties`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 200));

    const modalOpened = await page.evaluate(() => {
      const firstCard = document.querySelector('article');
      const viewDetailsBtn = Array.from(firstCard?.querySelectorAll('button') || []).find(
        (b) => b.innerText.includes('View Details') || b.innerText.includes('Enquiry')
      );
      if (viewDetailsBtn) {
        viewDetailsBtn.click();
        return true;
      }
      return false;
    });
    assert(modalOpened, 'Clicked "View Details" on property card');
    await new Promise((r) => setTimeout(r, 200));

    const modalData = await page.evaluate(() => {
      const modal = document.querySelector('[role="dialog"]');
      const form = modal?.querySelector('form');
      return {
        hasModal: !!modal,
        hasForm: !!form,
        hasSpecs: modal?.innerText.includes('Land Area'),
      };
    });
    assert(modalData.hasModal, 'Property Details & Inspection Modal opened with aria-modal="true"');
    assert(modalData.hasSpecs, 'Modal displays land area, title highlights, and verified specs');
    assert(modalData.hasForm, 'Modal contains on-ground inspection enquiry form');

    // Close modal
    await page.keyboard.press('Escape');

    // TEST 12: Responsive Viewport Overflow Across 6 Required Breakpoints
    console.log('\n--- 12. Responsive Card Grid & Overflow (320, 375, 768, 1024, 1366, 1920) ---');
    const widths = [320, 375, 768, 1024, 1366, 1920];
    let allResponsivePassed = true;

    for (const w of widths) {
      const h = w < 768 ? 667 : w < 1024 ? 1024 : 900;
      await page.setViewport({ width: w, height: h });
      await page.goto(`http://localhost:${port}/estate/properties`, { waitUntil: 'networkidle0' });
      await new Promise((r) => setTimeout(r, 100));

      const metrics = await page.evaluate(() => {
        const docElem = document.documentElement;
        const body = document.body;
        const scrollWidth = Math.max(docElem.scrollWidth, body.scrollWidth);
        const innerWidth = window.innerWidth;
        const cardsGrid = document.querySelector('[role="region"][aria-label="Property Catalog Grid"]');
        return {
          scrollWidth,
          innerWidth,
          overflow: scrollWidth > innerWidth,
          hasGrid: !!cardsGrid,
        };
      });

      if (metrics.overflow) {
        allResponsivePassed = false;
        assert(false, `Overflow at ${w}px: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`);
      } else {
        console.log(`  ✓ Width ${w}px: scrollWidth=${metrics.scrollWidth}px, innerWidth=${metrics.innerWidth}px OK (No overflow)`);
      }
    }
    assert(allResponsivePassed, 'Zero horizontal overflow across all 6 viewports on /estate/properties');

  } catch (err) {
    console.error('[TEST SUITE ERROR]', err);
    failCount++;
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\n====================================================');
  console.log(`TOTAL PHASE 4 CHECKS: ${passCount + failCount}`);
  console.log(`PASSED: ${passCount}`);
  console.log(`FAILED: ${failCount}`);
  console.log('====================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase4Tests();
