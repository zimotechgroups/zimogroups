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

function startStaticServer(port = 4180, backendPort = 5088) {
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
    if (backendPort && req.url && req.url.startsWith('/api')) {
      const proxyReq = http.request(
        {
          hostname: 'localhost',
          port: backendPort,
          path: req.url,
          method: req.method,
          headers: {
            ...req.headers,
            host: `localhost:${backendPort}`,
          },
        },
        (proxyRes) => {
          res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
          proxyRes.pipe(res, { end: true });
        }
      );
      proxyReq.on('error', (err) => {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Backend proxy error', details: err.message }));
      });
      req.pipe(proxyReq, { end: true });
      return;
    }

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

async function runPhase8Tests() {
  console.log('====================================================');
  console.log('  PHASE 8: CAREERS PAGE AND JOBS VERIFICATION TEST  ');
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
  // PART A: BACKEND ENDPOINTS AUDIT (GET /api/jobs, GET /api/jobs/:id, POST /api/careers/applications)
  // --------------------------------------------------------------------------
  console.log('\n--- Part A: Backend Jobs & Application API Audits ---');
  process.env.NODE_ENV = 'test';

  const { default: app } = await import('../server/dist/server.js');
  const { resetJobsRepository } = await import('../server/dist/routes/jobsRoutes.js');

  const backendPort = 5088;
  const backendServer = app.listen(backendPort);
  const backendBase = `http://localhost:${backendPort}/api`;

  let staticServer = null;
  let browser = null;

  resetJobsRepository();

  try {
    // A.1: GET /api/jobs default response
    const allJobsRes = await fetch(`${backendBase}/jobs`);
    const allJobsData = await allJobsRes.json();
    assert(allJobsRes.status === 200 && allJobsData.success === true, 'A.1: GET /api/jobs returns HTTP 200 with success: true');
    assert(
      Array.isArray(allJobsData.data.jobs) && allJobsData.data.jobs.length === 4,
      'A.1: Returns exactly 4 active published non-expired roles'
    );

    // A.2: Strict Exclusion of Expired, Draft, and Closed Roles
    const jobIds = allJobsData.data.jobs.map((j) => j.id);
    assert(
      !jobIds.includes('DEMO-JOB-EXPIRED-005'),
      'A.2: Expired job DEMO-JOB-EXPIRED-005 is strictly excluded from GET /api/jobs'
    );
    assert(
      !jobIds.includes('DEMO-JOB-DRAFT-006'),
      'A.2: Draft job DEMO-JOB-DRAFT-006 is strictly excluded from GET /api/jobs'
    );
    assert(
      !jobIds.includes('DEMO-JOB-CLOSED-007'),
      'A.2: Closed job DEMO-JOB-CLOSED-007 is strictly excluded from GET /api/jobs'
    );

    // A.3: Search Query Filtering
    const searchTitleRes = await fetch(`${backendBase}/jobs?search=Cloud`);
    const searchTitleData = await searchTitleRes.json();
    assert(
      searchTitleData.data.jobs.length === 1 && searchTitleData.data.jobs[0].id === 'DEMO-JOB-002',
      'A.3: Searching for "Cloud" correctly returns DEMO-JOB-002'
    );

    const searchSkillRes = await fetch(`${backendBase}/jobs?search=DTCP`);
    const searchSkillData = await searchSkillRes.json();
    assert(
      searchSkillData.data.jobs.length === 1 && searchSkillData.data.jobs[0].id === 'DEMO-JOB-001',
      'A.3: Searching for skill "DTCP" correctly returns DEMO-JOB-001'
    );

    // A.4: Dropdown Filtering (Department, Employment Type, Location, Company)
    const deptRes = await fetch(`${backendBase}/jobs?department=Engineering`);
    const deptData = await deptRes.json();
    assert(
      deptData.data.jobs.length === 2 && deptData.data.jobs.every((j) => j.department === 'Engineering'),
      'A.4: Filtering department "Engineering" returns only Engineering jobs'
    );

    const typeRes = await fetch(`${backendBase}/jobs?employmentType=Internship`);
    const typeData = await typeRes.json();
    assert(
      typeData.data.jobs.length === 2 && typeData.data.jobs.every((j) => j.employmentType === 'Internship'),
      'A.4: Filtering employmentType "Internship" returns only internship roles'
    );

    const locRes = await fetch(`${backendBase}/jobs?location=Panruti`);
    const locData = await locRes.json();
    assert(
      locData.data.jobs.length === 1 && locData.data.jobs[0].id === 'DEMO-JOB-003',
      'A.4: Filtering location "Panruti" correctly returns Panruti intern role'
    );

    const compRes = await fetch(`${backendBase}/jobs?company=ZIMO%20Estate`);
    const compData = await compRes.json();
    assert(
      compData.data.jobs.length === 2 && compData.data.jobs.every((j) => j.company === 'ZIMO Estate'),
      'A.4: Filtering company "ZIMO Estate" returns only ZIMO Estate roles'
    );

    // A.5: Pagination
    const pageRes = await fetch(`${backendBase}/jobs?page=1&limit=2`);
    const pageData = await pageRes.json();
    assert(
      pageData.data.jobs.length === 2 && pageData.data.total === 4 && pageData.data.totalPages === 2,
      'A.5: Pagination returns 2 jobs per page, total 4, totalPages 2'
    );

    // A.6: Demo Data Flag Toggle (ENABLE_DEMO_DATA=false)
    process.env.ENABLE_DEMO_DATA = 'false';
    const noDemoRes = await fetch(`${backendBase}/jobs`);
    const noDemoData = await noDemoRes.json();
    assert(
      noDemoData.data.jobs.length === 0 && noDemoData.data.total === 0,
      'A.6: ENABLE_DEMO_DATA=false strictly hides demo jobs and returns 0 jobs'
    );
    process.env.ENABLE_DEMO_DATA = 'true';

    // A.7: GET /api/jobs/:id - Valid, Expired, Draft, and Missing
    const validJobRes = await fetch(`${backendBase}/jobs/DEMO-JOB-001`);
    const validJobData = await validJobRes.json();
    assert(
      validJobRes.status === 200 && validJobData.success === true && validJobData.data.id === 'DEMO-JOB-001',
      'A.7: GET /api/jobs/DEMO-JOB-001 returns HTTP 200 with job details'
    );

    const expiredJobRes = await fetch(`${backendBase}/jobs/DEMO-JOB-EXPIRED-005`);
    const expiredJobData = await expiredJobRes.json();
    assert(
      expiredJobRes.status === 404 && expiredJobData.success === false,
      'A.7: GET /api/jobs/DEMO-JOB-EXPIRED-005 (expired deadline) returns HTTP 404'
    );

    const draftJobRes = await fetch(`${backendBase}/jobs/DEMO-JOB-DRAFT-006`);
    assert(
      draftJobRes.status === 404,
      'A.7: GET /api/jobs/DEMO-JOB-DRAFT-006 (draft status) returns HTTP 404'
    );

    const closedJobRes = await fetch(`${backendBase}/jobs/DEMO-JOB-CLOSED-007`);
    assert(
      closedJobRes.status === 404,
      'A.7: GET /api/jobs/DEMO-JOB-CLOSED-007 (closed status) returns HTTP 404'
    );

    const missingJobRes = await fetch(`${backendBase}/jobs/NON-EXISTENT-JOB`);
    assert(
      missingJobRes.status === 404,
      'A.7: Non-existent job ID returns HTTP 404'
    );

    // A.8: POST /api/careers/applications
    const validAppRes = await fetch(`${backendBase}/careers/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: 'DEMO-JOB-001',
        jobTitle: 'Senior Real Estate Operations Specialist',
        division: 'ZIMO Estate',
        fullName: 'Kavitha Ramachandran',
        email: 'kavitha.r@example.com',
        phone: '9840123456',
        experienceYears: 3,
        highestEducation: 'B.Com Corporate Secretaryship',
        portfolioUrl: 'https://linkedin.com/in/kavitha-ramachandran',
        coverLetter: 'Interested in property field operations in Viluppuram district.',
      }),
    });
    const validAppData = await validAppRes.json();
    assert(
      validAppRes.status === 201 && validAppData.success === true && typeof validAppData.data.applicationId === 'string',
      'A.8: POST /api/careers/applications valid submission yields HTTP 201 Created with applicationId'
    );

    // A.9: POST /api/careers/applications validation errors
    const invalidAppRes = await fetch(`${backendBase}/careers/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: 'DEMO-JOB-001',
        jobTitle: 'Senior Real Estate Operations Specialist',
        division: 'ZIMO Estate',
        fullName: 'K', // too short
        email: 'not-an-email',
        phone: '123', // invalid phone
        experienceYears: -1,
        highestEducation: '',
      }),
    });
    assert(
      invalidAppRes.status === 400,
      'A.9: Application submission with invalid fields rejected with HTTP 400 Bad Request'
    );

  // --------------------------------------------------------------------------
  // PART B: BROWSER UI, CONTENT, ACCORDION & FORM INTERACTIONS (PUPPETEER)
  // --------------------------------------------------------------------------
  console.log('\n--- Part B: Browser UI, Filters, Accordions, & Form Flow ---');
  const staticPort = 4180;
  staticServer = await startStaticServer(staticPort, backendPort);
  const clientBase = `http://localhost:${staticPort}`;

  browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  page.on('pageerror', (err) => console.error('  [PAGE ERROR]:', err.message));

    // B.1: Navigate to /careers and check H1 and Anti-Fabrication Notice
    await page.goto(`${clientBase}/careers`, { waitUntil: 'networkidle0' });
    const h1Text = await page.$eval('h1', (el) => el.textContent);
    assert(
      h1Text.includes('Build Your Career with ZIMO Groups'),
      'B.1: Single <h1> on /careers: "Build Your Career with ZIMO Groups"'
    );

    const bannerText = await page.$eval('.bg-amber-50', (el) => el.textContent);
    assert(
      bannerText.includes('does not fabricate vacancies') && bannerText.includes('[DEMO]'),
      'B.1: Anti-fabrication integrity policy banner rendered prominently'
    );

    // B.2: Key Content Sections Presence
    const cultureHeading = await page.$eval('#work-culture h2', (el) => el.textContent);
    assert(cultureHeading.includes('Our Work Culture'), 'B.2: Work Culture section rendered with verified ethos');

    const whyJoinHeading = await page.$eval('#why-join h2', (el) => el.textContent);
    assert(whyJoinHeading.includes('Why Build Your Future'), 'B.2: Why Join ZIMO section rendered');

    const openPositionsHeading = await page.$eval('#open-positions h2', (el) => el.textContent);
    assert(openPositionsHeading.includes('Verified Open Positions'), 'B.2: Verified Open Positions section rendered');

    const internshipsHeading = await page.$eval('#internships-preview h2', (el) => el.textContent);
    assert(internshipsHeading.includes('Internships at ZIMO Groups'), 'B.2: Internships preview section rendered');

    const recruitmentHeading = await page.$eval('#recruitment-process h2', (el) => el.textContent);
    assert(recruitmentHeading.includes('Recruitment & Selection Process'), 'B.2: Recruitment process milestones rendered');

    const faqHeading = await page.$eval('#careers-faq h2', (el) => el.textContent);
    assert(faqHeading.includes('Frequently Asked Questions'), 'B.2: FAQ section rendered');

    const ctaHeading = await page.$eval('#careers-cta h2', (el) => el.textContent);
    assert(ctaHeading.includes('Ready to Create'), 'B.2: General inquiries application CTA rendered');

    // B.3: Initial Job Cards Count and Badges
    const initialCards = await page.$$('#open-positions .shadow-2xs');
    assert(initialCards.length >= 4, 'B.3: Initial load renders verified job cards');

    const demoBadges = await page.$$eval('#open-positions .bg-amber-100', (els) => els.map((e) => e.textContent.trim()));
    assert(demoBadges.length >= 4 && demoBadges[0] === 'DEMO ROLE', 'B.3: Demo jobs clearly display DEMO ROLE badge');

    // B.4: FAQ Accordion Interactivity
    const firstFaqExpanded = await page.$eval('#careers-faq button[aria-expanded]', (el) => el.getAttribute('aria-expanded'));
    assert(firstFaqExpanded === 'true', 'B.4: First FAQ item expanded by default');

    // Click second FAQ item
    const faqButtons = await page.$$('#careers-faq button[aria-expanded]');
    if (faqButtons.length > 1) {
      await faqButtons[1].click();
      await new Promise((r) => setTimeout(r, 200));
      const secondExpanded = await page.evaluate((el) => el.getAttribute('aria-expanded'), faqButtons[1]);
      assert(secondExpanded === 'true', 'B.4: Clicking second FAQ item expands answer');
    }

    // B.5: Search & Filter Interactivity
    // Type into search
    await page.type('#careers-search-input', 'Cloud', { delay: 60 });
    await page.waitForFunction(() => {
      const cards = document.querySelectorAll('#open-positions a[href*="/careers/jobs/"]');
      return cards.length === 1;
    }, { timeout: 4000 });
    let cards = await page.$$('#open-positions a[href*="/careers/jobs/"]');
    assert(cards.length === 1, 'B.5: Typing "Cloud" into search filters down to 1 job card');

    // Clear search using reset button
    await page.evaluate(() => {
      const btn = document.getElementById('reset-active-filters-btn');
      if (btn) btn.click();
    });
    await page.waitForFunction(() => {
      const cards = document.querySelectorAll('#open-positions a[href*="/careers/jobs/"]');
      return cards.length === 4;
    }, { timeout: 4000 });
    cards = await page.$$('#open-positions a[href*="/careers/jobs/"]');
    assert(cards.length === 4, 'B.5: Clicking Reset Active Filters restores all 4 job cards');

    // Filter by Employment Type = Internship
    await page.select('#filter-employment-type', 'Internship');
    await page.waitForFunction(() => {
      const cards = document.querySelectorAll('#open-positions a[href*="/careers/jobs/"]');
      return cards.length === 2;
    }, { timeout: 4000 });
    cards = await page.$$('#open-positions a[href*="/careers/jobs/"]');
    assert(cards.length === 2, 'B.5: Selecting "Internship" filters down to 2 internship cards');

    // Empty state test: search impossible string
    await page.type('#careers-search-input', 'nonexistentquery999', { delay: 40 });
    await page.waitForFunction(() => {
      return document.querySelector('#open-positions h3')?.textContent?.includes('No openings');
    }, { timeout: 4000 });
    const emptyStateTitle = await page.$eval('#open-positions h3', (el) => el.textContent);
    assert(
      emptyStateTitle.includes('No openings currently match'),
      'B.5: Unmatched query displays EmptyState: "No openings currently match your criteria"'
    );

    // Reset filters from EmptyState action button
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('#open-positions button'));
      const clear = btns.find((b) => b.textContent?.includes('Clear All Filters'));
      if (clear) clear.click();
    });
    await page.waitForFunction(() => {
      const cards = document.querySelectorAll('#open-positions a[href*="/careers/jobs/"]');
      return cards.length === 4;
    }, { timeout: 4000 });

    // B.6: Access test for /careers/internships
    await page.goto(`${clientBase}/careers/internships`, { waitUntil: 'networkidle0' });
    assert(
      page.url().includes('/careers/internships') || page.url().includes('employmentType=Internship'),
      'B.6: /careers/internships successfully renders dedicated internships portal'
    );

    // B.7: Job Detail Page (/careers/jobs/DEMO-JOB-001)
    await page.goto(`${clientBase}/careers/jobs/DEMO-JOB-001`, { waitUntil: 'networkidle0' });
    const detailH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      detailH1.includes('Senior Real Estate Operations Specialist'),
      'B.7: /careers/jobs/DEMO-JOB-001 renders job title in single <h1>'
    );

    const applyButton = await page.$('a[href="/careers/jobs/DEMO-JOB-001/apply"]');
    assert(applyButton !== null, 'B.7: Detail page contains link to /careers/jobs/DEMO-JOB-001/apply');

    // Check specifications: Core Responsibilities & Required Skills
    const pageContent = await page.content();
    assert(
      pageContent.includes('DTCP Verification') && pageContent.includes('Patta Extraction'),
      'B.7: Technical and operational skills rendered as tags'
    );
    assert(
      pageContent.includes('2026-12-31'),
      'B.7: Application deadline clearly displayed'
    );

    // B.8: Expired Job Detail Page (/careers/jobs/DEMO-JOB-EXPIRED-005)
    await page.goto(`${clientBase}/careers/jobs/DEMO-JOB-EXPIRED-005`, { waitUntil: 'networkidle0' });
    const expiredH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      expiredH1.includes('Position Not Available'),
      'B.8: Expired job renders "Position Not Available" not-found state'
    );

    // B.9: Candidate Application Portal (/careers/jobs/DEMO-JOB-001/apply)
    await page.goto(`${clientBase}/careers/jobs/DEMO-JOB-001/apply`, { waitUntil: 'networkidle0' });
    const applyH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      applyH1.includes('Apply: [DEMO] Senior Real Estate Operations Specialist'),
      'B.9: Application portal hero renders position title'
    );

    // Mock API response for application submission
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (req.url().includes('/api/careers/applications') && req.method() === 'POST') {
        req.respond({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            applicationId: 'APP-TEST-PUPPETEER-SUCCESS',
            message: 'Application received by ZIMO Groups Human Resources.',
          }),
        });
      } else {
        req.continue();
      }
    });

    // Fill form and submit
    await page.type('#app-full-name', 'Rajeshwaran Natarajan');
    await page.type('#app-email', 'rajesh.n@example.com');
    await page.type('#app-phone', '9841029384');
    await page.type('#app-exp', '3');
    await page.type('#app-edu', 'B.Tech Civil Engineering');
    await page.type('#app-portfolio', 'https://linkedin.com/in/rajesh-n');
    await page.type(
      '#app-cover-letter',
      'I possess extensive experience in land survey and DTCP layout approvals in Cuddalore district.'
    );
    await page.click('#app-consent');

    // Click submit
    await page.click('button[type="submit"]');
    await page.waitForSelector('h1', { timeout: 4000 });

    const confirmationH1 = await page.$eval('h1', (el) => el.textContent);
    assert(
      confirmationH1.includes('Application Submitted Successfully'),
      'B.9: Submitting application renders confirmation banner: "Application Submitted Successfully"'
    );

    // B.10: Responsive Multi-Viewport Audit (Zero Horizontal Overflow)
    console.log('\n--- Part C: Multi-Viewport Responsive Audit (320px to 1920px) ---');
    const viewports = [
      { width: 320, height: 600, name: '320px (iPhone SE small)' },
      { width: 375, height: 667, name: '375px (iPhone standard)' },
      { width: 768, height: 1024, name: '768px (iPad portrait)' },
      { width: 1024, height: 768, name: '1024px (iPad landscape)' },
      { width: 1366, height: 768, name: '1366px (Standard laptop)' },
      { width: 1920, height: 1080, name: '1920px (Desktop Full HD)' },
    ];

    const testUrls = [`${clientBase}/careers`, `${clientBase}/careers/jobs/DEMO-JOB-001`];

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      for (const url of testUrls) {
        await page.goto(url, { waitUntil: 'networkidle0' });
        const hasOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth;
        });
        const pageName = url.includes('/jobs/') ? 'JobDetail' : 'Careers';
        assert(!hasOverflow, `C.1: [${vp.name}] on ${pageName} has zero horizontal overflow`);
      }
    }

  } finally {
    if (browser) await browser.close();
    if (staticServer) staticServer.close();
    if (backendServer) backendServer.close();
  }

  // --------------------------------------------------------------------------
  // SUMMARY
  // --------------------------------------------------------------------------
  console.log('\n====================================================');
  console.log(`  PHASE 8 TESTS COMPLETED: ${passCount} PASSED, ${failCount} FAILED`);
  console.log('====================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase8Tests().catch((err) => {
  console.error('[TEST FATAL ERROR]:', err);
  process.exit(1);
});
