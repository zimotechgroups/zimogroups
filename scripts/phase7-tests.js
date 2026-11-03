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

function startStaticServer(port = 4179) {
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

async function runPhase7Tests() {
  console.log('====================================================');
  console.log('  PHASE 7: ZIMO NETWORKS VERIFICATION TEST          ');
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

  // --------------------------------------------------------------------------
  // PART A: BACKEND ENDPOINT AUDITS (POST /api/project-enquiries)
  // --------------------------------------------------------------------------
  console.log('\n--- Part A: Backend POST /api/project-enquiries Endpoint Audits ---');
  process.env.NODE_ENV = 'test';

  const { default: app } = await import('../server/dist/server.js');
  const { projectEnquiryStore } = await import('../server/dist/data/projectEnquiryStore.js');
  const { auditStore } = await import('../server/dist/data/auditStore.js');
  const { resetProjectRateLimits } = await import('../server/dist/routes/networksRoutes.js');

  const backendPort = 5077;
  const backendServer = app.listen(backendPort);
  const backendBase = `http://localhost:${backendPort}/api`;

  await projectEnquiryStore.clear();
  resetProjectRateLimits();

  try {
    // A.1: Valid Submission
    const validRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Arun Prakash',
        email: 'arun.prakash@example.com',
        organization: 'Prakash Tech Solutions',
        serviceOfInterest: 'Website Development',
        projectDescription: 'Requesting responsive corporate web portal architecture scoping.',
        consent: true,
      }),
    });
    const validData = await validRes.json();
    assert(validRes.status === 201 && validData.success === true, 'A.1: Valid project enquiry yields HTTP 201 Created');
    assert(
      typeof validData.enquiryId === 'string' && validData.enquiryId.startsWith('NET-ENQ-'),
      'A.1: Generates unique NET-ENQ-... reference identifier'
    );
    assert(
      validData.fullName === undefined && validData.email === undefined && validData.organization === undefined,
      'A.1: Zero personal customer PII echoed back in public response (privacy compliance)'
    );

    // Verify record in store
    const stored = await projectEnquiryStore.findById(validData.enquiryId);
    assert(stored !== undefined && stored.fullName === 'Arun Prakash', 'A.1: Record persisted in repository before 201 response');

    // Verify audit log
    const recentAudit = auditStore.getLogs(5);
    assert(
      recentAudit.some((l) => l.action === 'PROJECT_ENQUIRY_RECEIVED' && l.entityId === validData.enquiryId),
      'A.1: Audit log records PROJECT_ENQUIRY_RECEIVED action'
    );

    // A.2: Validation Failures
    resetProjectRateLimits();

    const invalidNameRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'A', // too short (< 2 chars)
        email: 'arun@example.com',
        serviceOfInterest: 'Web Apps',
        projectDescription: 'Building dynamic cloud dashboard.',
        consent: true,
      }),
    });
    assert(invalidNameRes.status === 400, 'A.2: Name with < 2 characters rejected with HTTP 400');

    const invalidEmailRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Arun Prakash',
        email: 'invalid-email-address',
        serviceOfInterest: 'Web Apps',
        projectDescription: 'Building dynamic cloud dashboard.',
        consent: true,
      }),
    });
    assert(invalidEmailRes.status === 400, 'A.2: Invalid email address format rejected with HTTP 400');

    const invalidServiceRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Arun Prakash',
        email: 'arun@example.com',
        serviceOfInterest: 'Arbitrary Invented Service', // Not in proposed 8 categories
        projectDescription: 'Building dynamic cloud dashboard.',
        consent: true,
      }),
    });
    assert(invalidServiceRes.status === 400, 'A.2: Unapproved service category rejected with HTTP 400');

    const shortDescRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Arun Prakash',
        email: 'arun@example.com',
        serviceOfInterest: 'Mobile Apps',
        projectDescription: 'Short', // < 10 chars
        consent: true,
      }),
    });
    assert(shortDescRes.status === 400, 'A.2: Short description (< 10 chars) rejected with HTTP 400');

    resetProjectRateLimits();

    const noConsentRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Arun Prakash',
        email: 'arun@example.com',
        serviceOfInterest: 'Cloud',
        projectDescription: 'Deploying Kubernetes cluster with monitoring.',
        consent: false, // Refused consent!
      }),
    });
    assert(noConsentRes.status === 400, 'A.2: Missing privacy consent rejected with HTTP 400');

    // A.3: Honeypot Anti-Spam Trap
    const botRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Spam Bot',
        email: 'bot@spam.com',
        serviceOfInterest: 'Software',
        projectDescription: 'Spam promotional content.',
        consent: true,
        hp_website: 'http://spammer-bot-trap.com',
      }),
    });
    assert(botRes.status === 400, 'A.3: Honeypot field filled rejects automated bot submission with HTTP 400');

    // A.4: Payload Size Limit (Max 10KB)
    const oversizedBody = JSON.stringify({
      fullName: 'Arun Prakash',
      email: 'arun@example.com',
      serviceOfInterest: 'AI/ML',
      projectDescription: 'A'.repeat(12000), // Exceeds 10KB
      consent: true,
    });
    const oversizedRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(oversizedBody).toString(),
      },
      body: oversizedBody,
    });
    assert(oversizedRes.status === 413, 'A.4: Oversized payload (> 10KB) rejected with HTTP 413 Payload Too Large');

    // A.5: Rate Limiting
    resetProjectRateLimits();
    // Submit 5 valid requests
    for (let i = 1; i <= 5; i++) {
      await fetch(`${backendBase}/project-enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: `User ${i}`,
          email: `user${i}@example.com`,
          serviceOfInterest: 'IT Consulting',
          projectDescription: `Consulting inquiry test submission number ${i}.`,
          consent: true,
        }),
      });
    }
    // 6th request triggers rate limit
    const rateLimitedRes = await fetch(`${backendBase}/project-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'User 6',
        email: 'user6@example.com',
        serviceOfInterest: 'IT Consulting',
        projectDescription: 'Exceeding rate limit threshold inquiry.',
        consent: true,
      }),
    });
    assert(rateLimitedRes.status === 429, 'A.5: 6th submission triggers sliding-window rate limit with HTTP 429');

  } finally {
    backendServer.close();
  }

  // --------------------------------------------------------------------------
  // PART B: BROWSER UI, CONTENT & FORM INTERACTIONS (PUPPETEER)
  // --------------------------------------------------------------------------
  console.log('\n--- Part B: Browser UI, Content & Form Interactions ---');
  const staticPort = 4179;
  const staticServer = await startStaticServer(staticPort);
  const clientBase = `http://localhost:${staticPort}`;

  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();

    // B.1: Navigate to /companies/networks
    await page.goto(`${clientBase}/companies/networks`, { waitUntil: 'networkidle0' });
    const h1Text = await page.$eval('h1', (el) => el.textContent);
    assert(h1Text.includes('ZIMO Networks'), 'B.1: Route /companies/networks renders single <h1>: "ZIMO Networks"');

    // Verify /networks redirect
    await page.goto(`${clientBase}/networks`, { waitUntil: 'networkidle0' });
    assert(page.url().includes('/companies/networks'), 'B.1: Route /networks redirects to /companies/networks');

    // B.2: Evaluation Notice & Company Introduction
    const noticeText = await page.$eval('#networks-banner, .bg-emerald-50, .bg-amber-50', (el) => el.textContent);
    assert(noticeText.includes('CONFIRMED') || noticeText.includes('capabilities') || noticeText.includes('evaluation'), 'B.2: Corporate capability notice banner present');

    const introHeading = await page.$eval('#networks-intro h2', (el) => el.textContent);
    assert(introHeading.includes('Solutions') || introHeading.includes('Engineering'), 'B.2: Company introduction heading rendered');

    // B.3: Core Confirmed Service Categories Checks
    const expectedServices = [
      'Website Development',
      'Web Apps',
      'Mobile Apps',
      'Software',
      'AI/ML',
      'Cloud',
      'UI/UX',
      'IT Consulting',
    ];

    const renderedServices = await page.$$eval('#service-categories h3', (els) => els.map((e) => e.textContent.trim()));
    assert(
      expectedServices.every((srv) => renderedServices.includes(srv)),
      'B.3: All 8 core service categories are rendered from central config'
    );

    // Verify Status Badges
    const statusBadges = await page.$$eval('#service-categories .text-emerald-800, #service-categories .text-amber-800', (els) =>
      els.map((e) => e.textContent.trim())
    );
    assert(
      statusBadges.length >= 8 && (statusBadges[0].includes('Confirmed Capability') || statusBadges[0].includes('Proposed')),
      'B.3: Services explicitly display status badges'
    );

    // B.4: Structured Development Process (5 steps)
    const processSteps = await page.$$eval('#development-process h3', (els) => els.map((e) => e.textContent.trim()));
    assert(processSteps.length === 5, 'B.4: Renders exactly 5 structured development process steps');
    assert(processSteps[0].includes('Discovery & Requirements'), 'B.4: Step 01 is Discovery & Requirements Scoping');
    assert(processSteps[4].includes('Deployment & Operational'), 'B.4: Step 05 is Deployment & Operational Support');

    // B.5: Project Enquiry Form Interactivity
    const formHeading = await page.$eval('#project-enquiry h2', (el) => el.textContent);
    assert(formHeading.includes('Initiate Project Scoping'), 'B.5: Project Enquiry Form section heading rendered');

    // Verify service dropdown options match config
    const selectOptions = await page.$$eval('#project-service option', (opts) => opts.map((o) => o.value));
    assert(
      expectedServices.every((srv) => selectOptions.includes(srv)),
      'B.5: Service dropdown contains the 8 proposed service categories'
    );

    // Mock API response for browser test
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (req.url().includes('/api/project-enquiries') && req.method() === 'POST') {
        req.respond({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            enquiryId: 'NET-ENQ-2026-BROWSER-TEST',
            message: 'Your project enquiry has been successfully registered.',
            createdAt: new Date().toISOString(),
          }),
        });
      } else {
        req.continue();
      }
    });

    // Fill form and submit
    await page.type('#project-full-name', 'Karthik Subramanian');
    await page.type('#project-email', 'karthik@example.com');
    await page.type('#project-org', 'Subramanian Enterprises');
    await page.select('#project-service', 'Cloud');
    await page.type(
      '#project-desc',
      'Scoping container deployment and CI/CD automation pipeline for enterprise web service.'
    );
    await page.click('#project-consent');

    // Submit form
    await page.click('#project-enquiry button[type="submit"]');
    await page.waitForSelector('[role="status"]', { timeout: 4000 });

    // Verify confirmation view
    const confirmationText = await page.$eval('[role="status"]', (el) => el.textContent);
    assert(confirmationText.includes('Project Scoping Registered'), 'B.5: Confirmation screen rendered after submission');
    assert(confirmationText.includes('NET-ENQ-2026-BROWSER-TEST'), 'B.5: Displays unique Project Enquiry Reference ID');

    // B.6: Careers & Internships CTA
    const careersHeading = await page.$eval('#networks-careers h2', (el) => el.textContent);
    assert(careersHeading.includes('Internships') || careersHeading.includes('Build the Future'), 'B.6: Careers/Internships CTA heading rendered');

    const careersLink = await page.$eval('#networks-careers a', (el) => el.getAttribute('href'));
    assert(careersLink === '/careers', 'B.6: Careers CTA button routes directly to /careers');

    // ------------------------------------------------------------------------
    // PART C: RESPONSIVE VIEWPORTS AUDIT (320px to 1920px)
    // ------------------------------------------------------------------------
    console.log('\n--- Part C: Responsive Viewports Audit (320px to 1920px) ---');
    const viewports = [
      { name: 'Mobile Mini', width: 320, height: 568 },
      { name: 'Mobile Standard', width: 375, height: 667 },
      { name: 'Tablet Portrait', width: 768, height: 1024 },
      { name: 'Tablet Landscape / Laptop', width: 1024, height: 768 },
      { name: 'Desktop Standard', width: 1366, height: 768 },
      { name: 'Large Desktop 1080p', width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await new Promise((r) => setTimeout(r, 200));

      const hasHorizontalScrollbar = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });

      assert(!hasHorizontalScrollbar, `C: Viewport ${vp.width}px (${vp.name}) has no horizontal overflow`);
    }

  } finally {
    await browser.close();
    staticServer.close();
  }

  console.log('\n====================================================');
  console.log(`PHASE 7 TEST RESULTS: ${passCount} Passed, ${failCount} Failed`);
  console.log('====================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase7Tests().catch((err) => {
  console.error('[FATAL TEST ERROR]', err);
  process.exit(1);
});
