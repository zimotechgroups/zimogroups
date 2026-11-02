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

function startStaticServer(port = 4176) {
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

async function runPhase5Tests() {
  console.log('====================================================');
  console.log('  PHASE 5: PROPERTY DETAIL & ENQUIRY WORKFLOW TESTS ');
  console.log('====================================================');
  console.log(`Browser: ${browserPath}`);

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

  // PART A: DIRECT BACKEND ENDPOINT AUDITS (POST /api/property-enquiries)
  console.log('\n--- Part A: Backend POST /api/property-enquiries Endpoint Audits ---');
  process.env.NODE_ENV = 'test';
  const { default: app } = await import('../server/dist/server.js');
  const { resetRateLimits } = await import('../server/dist/routes/propertiesRoutes.js');
  const backendPort = 5056;
  const backendServer = app.listen(backendPort);

  try {
    const backendBase = `http://localhost:${backendPort}/api`;
    resetRateLimits();

    // A.1: Valid Submission
    const validRes = await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'DEMO-PROP-001',
        fullName: 'Karthik Subramanian',
        mobileNumber: '9876543210',
        email: 'karthik@example.com',
        message: 'Requesting site survey schedule for commercial parcel.',
        consent: true,
      }),
    });
    const validData = await validRes.json();
    assert(validRes.status === 201 && validData.success === true, 'A.1: Valid enquiry yields HTTP 201 Created');
    assert(typeof validData.enquiryId === 'string' && validData.enquiryId.startsWith('ENQ-'), 'A.1: Unique Enquiry Reference ID generated');
    assert(validData.fullName === undefined && validData.mobileNumber === undefined && validData.email === undefined, 'A.1: Zero buyer personal data echoed in public response (privacy compliance)');

    // A.2: Invalid Mobile Number (Non-Indian format)
    const invalidMobileRes = await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'DEMO-PROP-001',
        fullName: 'Test User',
        mobileNumber: '12345', // Invalid!
        email: 'test@example.com',
        consent: true,
      }),
    });
    const invalidMobileData = await invalidMobileRes.json();
    assert(invalidMobileRes.status === 400 && invalidMobileData.success === false, 'A.2: Non-Indian mobile number rejected with HTTP 400');
    assert(invalidMobileData.issues?.some((i) => i.field === 'mobileNumber'), 'A.2: Validation explicitly flags mobileNumber error');

    // A.3: Missing Consent
    const noConsentRes = await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'DEMO-PROP-001',
        fullName: 'Test User',
        mobileNumber: '9876543210',
        email: 'test@example.com',
        consent: false, // Refused consent!
      }),
    });
    assert(noConsentRes.status === 400, 'A.3: Missing privacy consent rejected with HTTP 400');

    // A.4: Honeypot Anti-Spam Trap
    const botRes = await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'DEMO-PROP-001',
        fullName: 'Spam Bot',
        mobileNumber: '9876543210',
        email: 'bot@spammer.org',
        consent: true,
        hp_website: 'http://spambot-link.ru', // Honeypot filled!
      }),
    });
    assert(botRes.status === 400, 'A.4: Honeypot trap rejects bot submission with HTTP 400');

    // A.5: Non-Existent or Unpublished Property Reference
    const nonExistentPropRes = await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'NON-EXISTENT-PROP-999',
        fullName: 'Test User',
        mobileNumber: '9876543210',
        email: 'test@example.com',
        consent: true,
      }),
    });
    assert(nonExistentPropRes.status === 404, 'A.5: Non-existent property reference returns HTTP 404');

    resetRateLimits();

    // A.6: Unpublished Draft Property Reference (DEMO-PROP-DRAFT-009)
    const draftPropRes = await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'DEMO-PROP-DRAFT-009',
        fullName: 'Test User',
        mobileNumber: '9876543210',
        email: 'test@example.com',
        consent: true,
      }),
    });
    assert(draftPropRes.status === 404, 'A.6: Unpublished draft property reference rejected with HTTP 404');

    resetRateLimits();

    // A.7: Oversized Message (> 1000 characters)
    const oversizedMsgRes = await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'DEMO-PROP-001',
        fullName: 'Test User',
        mobileNumber: '9876543210',
        email: 'test@example.com',
        message: 'A'.repeat(1005), // Over 1000 chars!
        consent: true,
      }),
    });
    assert(oversizedMsgRes.status === 400, 'A.7: Oversized message (> 1000 chars) rejected with HTTP 400');

    // A.8: Oversized Payload Body (> 10KB)
    const oversizedBody = JSON.stringify({
      propertyId: 'DEMO-PROP-001',
      fullName: 'Test User',
      mobileNumber: '9876543210',
      email: 'test@example.com',
      junkData: 'X'.repeat(12000), // > 10KB
      consent: true,
    });
    const oversizedBodyRes = await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(oversizedBody).toString(),
      },
      body: oversizedBody,
    });
    assert(oversizedBodyRes.status === 413, 'A.8: Oversized request payload (> 10KB) rejected with HTTP 413 Payload Too Large');

    // A.9: Rate Limiting Enforcement (Max 5 submissions / 15 mins)
    let rateLimitTriggered = false;
    for (let i = 0; i < 6; i++) {
      const res = await fetch(`${backendBase}/property-enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: 'DEMO-PROP-001',
          fullName: `Spam Attempt ${i}`,
          mobileNumber: '9876543210',
          email: `spam${i}@example.com`,
          consent: true,
        }),
      });
      if (res.status === 429) {
        rateLimitTriggered = true;
        break;
      }
    }
    assert(rateLimitTriggered, 'A.9: Sliding-window rate limiter triggered with HTTP 429 after exceeding limit');

  } catch (err) {
    console.error('[BACKEND TEST ERROR]', err);
    failCount++;
  } finally {
    backendServer.close();
  }

  // PART B: UI & FRONTEND END-TO-END AUDITS
  console.log('\n--- Part B: UI & Browser Interaction Audits ---');
  const port = 4176;
  const staticServer = await startStaticServer(port);

  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();

  try {
    // B.1: Detail Page Layout for Valid Property
    console.log('\n--- B.1: /estate/properties/DEMO-PROP-001 Specifications ---');
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`http://localhost:${port}/estate/properties/DEMO-PROP-001`, {
      waitUntil: 'domcontentloaded',
    });
    await new Promise((r) => setTimeout(r, 200));

    const pageDetails = await page.evaluate(() => {
      const text = document.body.innerText;
      const h1 = document.querySelector('h1')?.innerText?.trim();
      const gallery = document.querySelector('[role="region"][aria-label*="gallery"]');
      const enquireBtn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.innerText.includes('Enquire About This Property') || b.innerText.includes('Schedule Site Inspection')
      );
      return {
        h1,
        hasId: text.includes('DEMO-PROP-001'),
        hasLocation: text.includes('Viluppuram'),
        hasCategory: text.includes('Commercial'),
        hasTransaction: text.includes('For Sale') || text.includes('Sale'),
        hasArea: text.includes('2,400 sq.ft') || text.includes('2400 sq.ft'),
        hasPrice: text.includes('₹45,00,000'),
        hasGallery: !!gallery,
        hasEnquireBtn: !!enquireBtn,
      };
    });

    assert(pageDetails.h1?.includes('Commercial Land'), `Single <h1> renders title: "${pageDetails.h1}"`);
    assert(pageDetails.hasId, 'Property ID DEMO-PROP-001 displayed');
    assert(pageDetails.hasLocation, 'Approved location (Viluppuram, TN) verified');
    assert(pageDetails.hasCategory, 'Category (Commercial) displayed');
    assert(pageDetails.hasTransaction, 'Transaction type (For Sale) displayed separately');
    assert(pageDetails.hasArea, 'Land Area and unit displayed (2,400 sq.ft)');
    assert(pageDetails.hasPrice, 'Formatted INR pricing displayed (₹45,00,000 [DEMO])');
    assert(pageDetails.hasGallery, 'Keyboard-accessible photo gallery region mounted');
    assert(pageDetails.hasEnquireBtn, 'Prominent enquiry call-to-action button present');

    // B.2: Photo Gallery Keyboard Accessibility
    console.log('\n--- B.2: Keyboard-Accessible Photo Gallery ---');
    const galleryNav = await page.evaluate(() => {
      const galleryRegion = document.querySelector('[role="region"][aria-label*="gallery"]');
      const counterBefore = galleryRegion?.querySelector('div[class*="backdrop-blur"]')?.innerText?.trim();
      const nextBtn = galleryRegion?.querySelector('button[aria-label="Next photo"]');
      return { counterBefore, hasNextBtn: !!nextBtn };
    });
    assert(galleryNav.counterBefore === '1 / 3', 'Gallery initial photo counter reads "1 / 3"');

    // Click next photo button
    await page.click('button[aria-label="Next photo"]');
    await new Promise((r) => setTimeout(r, 100));
    const counterAfterNext = await page.evaluate(() => {
      const galleryRegion = document.querySelector('[role="region"][aria-label*="gallery"]');
      return galleryRegion?.querySelector('div[class*="backdrop-blur"]')?.innerText?.trim();
    });
    assert(counterAfterNext === '2 / 3', 'Clicking Next photo advances counter to "2 / 3"');

    // Arrow key navigation
    await page.focus('[role="region"][aria-label*="gallery"]');
    await page.keyboard.press('ArrowRight');
    await new Promise((r) => setTimeout(r, 100));
    const counterAfterArrow = await page.evaluate(() => {
      const galleryRegion = document.querySelector('[role="region"][aria-label*="gallery"]');
      return galleryRegion?.querySelector('div[class*="backdrop-blur"]')?.innerText?.trim();
    });
    assert(counterAfterArrow === '3 / 3', 'ArrowRight key advances photo counter to "3 / 3"');

    // B.3: Not-Found State for Unknown & Unpublished IDs
    console.log('\n--- B.3: Not-Found State for Unknown / Draft IDs ---');
    await page.goto(`http://localhost:${port}/estate/properties/NON-EXISTENT-XYZ`, {
      waitUntil: 'domcontentloaded',
    });
    await new Promise((r) => setTimeout(r, 150));
    const notFoundText = await page.evaluate(() => document.body.innerText);
    assert(
      notFoundText.includes('Property Reference Not Found') || notFoundText.includes('unpublished'),
      'Unknown property ID triggers dedicated Not-Found empty state'
    );

    // Unpublished draft item
    await page.goto(`http://localhost:${port}/estate/properties/DEMO-PROP-DRAFT-009`, {
      waitUntil: 'domcontentloaded',
    });
    await new Promise((r) => setTimeout(r, 150));
    const draftDetailText = await page.evaluate(() => document.body.innerText);
    assert(
      draftDetailText.includes('Property Reference Not Found') || draftDetailText.includes('unpublished'),
      'Draft property DEMO-PROP-DRAFT-009 triggers Not-Found empty state'
    );

    // B.4: Enquiry Form Submission Flow & Confirmation
    console.log('\n--- B.4: Enquiry Form Validation, Submission & Confirmation ---');
    await page.goto(`http://localhost:${port}/estate/properties/DEMO-PROP-001`, {
      waitUntil: 'domcontentloaded',
    });
    await new Promise((r) => setTimeout(r, 200));

    // Verify prefilled read-only property reference
    const prefilledValue = await page.$eval('#property-reference', (el) => ({
      value: el.value,
      isReadOnly: el.readOnly,
    }));
    assert(prefilledValue.isReadOnly, 'Property reference field is strictly read-only');
    assert(prefilledValue.value.includes('DEMO-PROP-001'), 'Property reference prefilled with ID DEMO-PROP-001');

    // Fill valid form fields
    await page.type('#enquiry-full-name', 'Annamalai Chidambaram');
    await page.type('#enquiry-mobile', '9840123456');
    await page.type('#enquiry-email', 'annamalai@example.com');
    await page.type('#enquiry-message', 'Interested in verifying DTCP layout and patta documents.');

    // Check consent checkbox
    await page.click('input[type="checkbox"]');

    // Submit form
    await page.click('button[type="submit"]');
    await new Promise((r) => setTimeout(r, 350));

    // Verify confirmation state is shown ONLY after successful save
    const confirmationData = await page.evaluate(() => {
      const statusBox = document.querySelector('[role="status"]');
      const text = statusBox?.innerText || '';
      return {
        hasStatusBox: !!statusBox,
        hasConfirmedTitle: text.includes('Enquiry Successfully Registered'),
        hasReferenceId: text.includes('ENQ-'),
      };
    });
    assert(confirmationData.hasStatusBox, 'Confirmation view rendered after successful save');
    assert(confirmationData.hasConfirmedTitle, 'Confirmed title: "Enquiry Successfully Registered"');
    assert(confirmationData.hasReferenceId, 'Permanent Enquiry Reference ID (ENQ-...) displayed to user');

    // B.5: Responsive Viewport Overflow Checks Across All 6 Breakpoints
    console.log('\n--- B.5: Responsive Viewport Checks on Property Detail (320, 375, 768, 1024, 1366, 1920) ---');
    const widths = [320, 375, 768, 1024, 1366, 1920];
    let allResponsivePassed = true;

    for (const w of widths) {
      const h = w < 768 ? 667 : w < 1024 ? 1024 : 900;
      await page.setViewport({ width: w, height: h });
      await page.goto(`http://localhost:${port}/estate/properties/DEMO-PROP-001`, {
        waitUntil: 'domcontentloaded',
      });
      await new Promise((r) => setTimeout(r, 100));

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
        allResponsivePassed = false;
        assert(false, `Overflow at ${w}px: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`);
      } else {
        console.log(`  ✓ Width ${w}px: scrollWidth=${metrics.scrollWidth}px, innerWidth=${metrics.innerWidth}px OK (No overflow)`);
      }
    }
    assert(allResponsivePassed, 'Zero horizontal overflow across all 6 viewports on /estate/properties/:id');

  } catch (err) {
    console.error('[UI TEST ERROR]', err);
    failCount++;
  } finally {
    await browser.close();
    staticServer.close();
  }

  console.log('\n====================================================');
  console.log(`TOTAL PHASE 5 CHECKS: ${passCount + failCount}`);
  console.log(`PASSED: ${passCount}`);
  console.log(`FAILED: ${failCount}`);
  console.log('====================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase5Tests();
