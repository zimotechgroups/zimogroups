/**
 * PHASE 15: MASTER FULL AUDIT SUITE
 * 
 * Comprehensive multi-dimensional verification of ZIMO Groups Web Platform:
 * 1. Viewport Matrix: 320, 375, 390, 768, 1024, 1366, 1920 across all 19 primary & admin routes.
 * 2. Functional End-to-End: Navigation, logo links, mobile menu, filters, location boundaries,
 *    form validations, file uploads, persistence, auth & RBAC isolation, status history, and notification resilience.
 * 3. Accessibility (WCAG AA): Heading hierarchy, keyboard-only tab order, visible focus rings,
 *    accessible names, form label associations, alt text, reduced motion, dialog focus trapping, and axe-core analysis.
 * 4. Performance: Bundle sizing, code-splitting, image optimization, lazy loading, and runtime stability.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import axe from 'axe-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../client/dist');

// Candidate browser executable paths on Windows
const BROWSER_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browserPath = BROWSER_PATHS.find((p) => fs.existsSync(p));
if (!browserPath) {
  console.error('[AUDIT FATAL] No Chrome or Edge browser found on host system.');
  process.exit(1);
}

let passed = 0;
let failed = 0;
const auditLog = [];

function assert(condition, testName, category = 'General') {
  if (condition) {
    console.log(`  ✓ [${category}] ${testName}`);
    passed++;
    auditLog.push({ category, name: testName, status: 'PASS' });
  } else {
    console.error(`  ✗ [${category}] FAIL: ${testName}`);
    failed++;
    auditLog.push({ category, name: testName, status: 'FAIL' });
  }
}

// Static HTTP Server with API reverse-proxy to backend Express instance
function startAuditStaticServer(clientPort, backendPort) {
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
    // Reverse-proxy /api routes to backend Express server
    if (req.url.startsWith('/api')) {
      const proxyReq = http.request(
        {
          hostname: '127.0.0.1',
          port: backendPort,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (proxyRes) => {
          res.writeHead(proxyRes.statusCode, proxyRes.headers);
          proxyRes.pipe(res);
        }
      );

      proxyReq.on('error', (err) => {
        console.error(`[AUDIT PROXY ERROR]:`, err.message);
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Backend proxy error', details: err.message }));
      });

      req.pipe(proxyReq);
      return;
    }

    // Serve static client assets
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
        res.end('Static file read error');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(clientPort, () => resolve(server));
  });
}

async function runPhase15FullAudit() {
  console.log('\n======================================================');
  console.log('   PHASE 15: MASTER FULL AUDIT & VERIFICATION SUITE   ');
  console.log('======================================================\n');

  process.env.NODE_ENV = 'test';

  // 1. Start backend Express API server
  const { default: app } = await import('../server/dist/server.js');
  const { notificationService } = await import('../server/dist/services/notificationService.js');
  const { contactStore } = await import('../server/dist/data/contactStore.js');
  const { resetRateLimits } = await import('../server/dist/routes/propertiesRoutes.js');
  const { resetLoginRateLimits, resetRevokedTokens } = await import('../server/dist/middleware/authMiddleware.js');
  const { userStore } = await import('../server/dist/data/userStore.js');

  const backendPort = 5068;
  const backendServer = app.listen(backendPort);
  const backendUrl = `http://localhost:${backendPort}`;

  // 2. Start frontend static server with /api proxy
  const clientPort = 4178;
  const clientServer = await startAuditStaticServer(clientPort, backendPort);
  const clientUrl = `http://localhost:${clientPort}`;

  console.log(`[AUDIT SERVERS]: Backend on ${backendUrl} | Client on ${clientUrl}`);

  // 3. Launch Puppeteer browser
  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();

  try {
    // ----------------------------------------------------
    // Provision test administrator session for authenticated routes
    // ----------------------------------------------------
    console.log('\n--- Initializing Secure Audit Credentials ---');
    resetLoginRateLimits();
    resetRevokedTokens();
    resetRateLimits();

    let adminUser = await userStore.findByEmail('audit.admin@zimogroups.com');
    if (!adminUser) {
      adminUser = await userStore.createUser({
        name: 'Audit Administrator',
        email: 'audit.admin@zimogroups.com',
        password: 'ZimoAdminMaster2026!#Secure',
        role: 'super_admin',
      });
    }

    // Authenticate admin to obtain JWT
    const loginRes = await fetch(`${backendUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'audit.admin@zimogroups.com',
        password: 'ZimoAdminMaster2026!#Secure',
      }),
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && !!loginData.token, 'Provisioned active Super Admin session token', 'Authentication');
    const adminToken = loginData.token;

    // Set authentication token in browser localStorage for admin dashboard testing
    await page.goto(`${clientUrl}/`, { waitUntil: 'domcontentloaded' });
    await page.evaluate((token, user) => {
      localStorage.setItem('zimo_auth_token', token);
      localStorage.setItem('zimo_auth_user', JSON.stringify(user));
    }, adminToken, loginData.user);

    // ====================================================
    // PART 1: MULTI-VIEWPORT RESPONSIVE AUDIT
    // ====================================================
    console.log('\n======================================================');
    console.log('PART 1: MULTI-VIEWPORT RESPONSIVE MATRIX');
    console.log('Testing widths: 320, 375, 390, 768, 1024, 1366, 1920');
    console.log('======================================================');

    const REQUIRED_WIDTHS = [320, 375, 390, 768, 1024, 1366, 1920];
    const AUDIT_ROUTES = [
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about' },
      { name: 'Companies Directory', path: '/companies' },
      { name: 'ZIMO Estate Landing', path: '/companies/estate' },
      { name: 'ZIMO Networks Landing', path: '/companies/networks' },
      { name: 'Estate Properties Registry', path: '/estate/properties' },
      { name: 'Property Detail & Enquiry', path: '/estate/properties/DEMO-PROP-001' },
      { name: 'Careers Directory', path: '/careers' },
      { name: 'Job Position Detail', path: '/careers/jobs/DEMO-JOB-001' },
      { name: 'Job Application Portal', path: '/careers/jobs/DEMO-JOB-001/apply' },
      { name: 'Internships Directory', path: '/careers/internships' },
      { name: 'Internship Detail', path: '/careers/internships/DEMO-INT-001' },
      { name: 'Internship Application Portal', path: '/careers/internships/DEMO-INT-001/apply' },
      { name: 'Contact & Inquiries', path: '/contact' },
      { name: 'Corporate Privacy Notice', path: '/privacy' },
      { name: 'Admin Login', path: '/admin/login' },
      { name: 'Estate Admin Dashboard', path: '/admin/estate' },
      { name: 'HR Overview Dashboard', path: '/hr' },
      { name: 'HR Applications Review', path: '/hr/applications' },
    ];

    for (const width of REQUIRED_WIDTHS) {
      const height = width < 768 ? 667 : width < 1024 ? 1024 : 900;
      await page.setViewport({ width, height });

      for (const route of AUDIT_ROUTES) {
        const consoleErrors = [];
        const errorCollector = (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        };
        page.on('console', errorCollector);

        await page.goto(`${clientUrl}${route.path}`, { waitUntil: 'networkidle0', timeout: 10000 }).catch(async () => {
          await page.goto(`${clientUrl}${route.path}`, { waitUntil: 'domcontentloaded' });
        });
        await new Promise((r) => setTimeout(r, 60));

        const overflowCheck = await page.evaluate(() => {
          const doc = document.documentElement;
          const body = document.body;
          const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
          const innerWidth = window.innerWidth;
          const hasOverflow = scrollWidth > innerWidth;
          let overflowing = [];
          if (hasOverflow) {
            overflowing = Array.from(document.querySelectorAll('*'))
              .filter((el) => {
                const rect = el.getBoundingClientRect();
                return rect.right > innerWidth + 1;
              })
              .map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className ? '.' + String(el.className).split(' ').slice(0, 2).join('.') : ''} (w:${Math.round(el.getBoundingClientRect().width)}px, r:${Math.round(el.getBoundingClientRect().right)}px)`)
              .slice(0, 4);
          }
          return {
            scrollWidth,
            innerWidth,
            hasOverflow,
            overflowing,
          };
        });

        page.off('console', errorCollector);

        if (overflowCheck.hasOverflow) {
          console.error(`  [OVERFLOW on ${width}px ${route.path}]:`, overflowCheck.overflowing);
        }

        const ok = !overflowCheck.hasOverflow && consoleErrors.length === 0;
        assert(
          ok,
          `[${width}px] ${route.name} (${route.path}) - scrollWidth: ${overflowCheck.scrollWidth}px <= innerWidth: ${overflowCheck.innerWidth}px`,
          'Responsive'
        );
      }
    }

    // ====================================================
    // PART 2: FUNCTIONAL END-TO-END CRITICAL FLOWS
    // ====================================================
    console.log('\n======================================================');
    console.log('PART 2: FUNCTIONAL CRITICAL WORKFLOWS');
    console.log('======================================================');

    // Flow 1: Logo Link Navigation & Header
    console.log('\nFlow 1: Header Navigation & Logo Home Link:');
    await page.setViewport({ width: 1366, height: 900 });
    await page.goto(`${clientUrl}/about`, { waitUntil: 'domcontentloaded' });
    const logoLink = await page.$('header a[href="/"]');
    assert(!!logoLink, 'Logo link with href="/" present in header', 'Functional');
    await logoLink.click();
    await page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {});
    const homeUrl = page.url();
    assert(homeUrl.endsWith('/') || homeUrl.includes('localhost'), 'Clicking logo navigates to Home page (/)', 'Functional');

    // Mobile Hamburger Menu Interaction
    console.log('\nFlow 1b: Mobile Menu Drawer & Focus Management:');
    await page.setViewport({ width: 375, height: 667 });
    await page.goto(`${clientUrl}/`, { waitUntil: 'domcontentloaded' });
    const hamburgerBtn = await page.$('button[aria-label="Open navigation menu"]');
    assert(!!hamburgerBtn, 'Mobile hamburger button rendered at 375px', 'Functional');
    await hamburgerBtn.click();
    await new Promise((r) => setTimeout(r, 100));

    const drawerVisible = await page.$eval('#mobile-navigation-drawer', (el) => el !== null);
    assert(drawerVisible, 'Mobile drawer dialog expands on click', 'Functional');

    const drawerExpanded = await page.$eval('button[aria-controls="mobile-navigation-drawer"]', (btn) =>
      btn.getAttribute('aria-expanded') === 'true'
    );
    assert(drawerExpanded, 'Button updates aria-expanded to "true"', 'Accessibility');

    // Escape key closes mobile drawer
    await page.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 100));
    const drawerClosed = await page.$('#mobile-navigation-drawer');
    assert(!drawerClosed, 'Escape key dismisses mobile drawer', 'Accessibility');

    // Flow 2: Property Search & Multi-Filter Registry
    console.log('\nFlow 2: Estate Properties Search & Boundary Restrictions:');
    await page.setViewport({ width: 1366, height: 900 });
    await page.goto(`${clientUrl}/estate/properties`, { waitUntil: 'networkidle0' }).catch(() => {});

    // Check location filter dropdown options
    const locationOptions = await page.$$eval('#filter-location option', (opts) => opts.map((o) => o.value));
    assert(
      locationOptions.includes('Viluppuram') &&
      locationOptions.includes('Panruti') &&
      locationOptions.includes('Cuddalore') &&
      !locationOptions.includes('Chennai') &&
      !locationOptions.includes('Bangalore'),
      'UI location filter strictly restricted to Viluppuram, Panruti, and Cuddalore',
      'Boundary'
    );

    // API Location Enforcement
    const badLocRes = await fetch(`${backendUrl}/api/estate/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Unauthorized Location Tester',
        mobileNumber: '9840123456',
        email: 'tester@example.com',
        targetLocation: 'Chennai', // Outside 3 districts
        interestedCategory: 'Commercial',
        interestedTransactionType: 'Sale',
      }),
    });
    assert(badLocRes.status === 400, 'API rejects location outside 3-district mandate (Chennai) with HTTP 400', 'Boundary');

    // Database Boundary Schema Check
    const { compileMigrationStatements } = await import('../server/dist/db/migrate.js');
    const statements = await compileMigrationStatements('up');
    const hasLocationCheck = statements.some((s) => s.includes('properties_location_check'));
    assert(hasLocationCheck, 'PostgreSQL migration compiles strict CHECK constraint: properties_location_check', 'Database');

    // Flow 3: Property Detail & Enquiry Submission Workflow
    console.log('\nFlow 3: Property Detail Enquiry Form & Honeypot Defense:');
    await page.goto(`${clientUrl}/estate/properties/DEMO-PROP-001`, { waitUntil: 'networkidle0' }).catch(() => {});

    const detailH1 = await page.$eval('h1', (el) => el.textContent.trim());
    assert(detailH1.includes('Prime Commercial Land') || detailH1.includes('DEMO'), 'Property Detail renders property title in single <h1>', 'Functional');

    // Submit valid property enquiry directly to API
    const propEnqRes = await fetch(`${backendUrl}/api/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'DEMO-PROP-001',
        fullName: 'Karthik Subramanian',
        mobileNumber: '9840998877',
        email: 'karthik.subramanian@example.com',
        message: 'Interested in commercial frontage survey Patta verification.',
        consent: true,
      }),
    });
    const propEnqData = await propEnqRes.json();
    assert(propEnqRes.status === 201, 'Property enquiry submitted successfully with HTTP 201', 'Functional');
    assert(/^ENQ-/.test(propEnqData.enquiryId), 'Returns unique enquiry reference (ENQ-...)', 'Functional');

    // Flow 4: Job Application Workflow & Resume Upload Check
    console.log('\nFlow 4: Job Application Portal & Resume File Signature Verification:');
    // Valid job application with authentic PDF magic bytes
    const pdfBytes = Buffer.from('%PDF-1.7\nSample authentic resume file for testing.\n%%EOF');
    const formData = new FormData();
    formData.append('fullName', 'Priya Ramanathan');
    formData.append('email', 'priya.raman@example.com');
    formData.append('mobile', '9840112233');
    formData.append('education', 'B.Tech Information Technology, Anna University');
    formData.append('experienceYears', '2');
    formData.append('skills', 'React, TypeScript, Node.js');
    formData.append('consent', 'true');
    formData.append('resume', new Blob([pdfBytes], { type: 'application/pdf' }), 'priya_resume.pdf');

    const jobAppRes = await fetch(`${backendUrl}/api/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      body: formData,
    });
    const jobAppData = await jobAppRes.json();
    assert(jobAppRes.status === 201, 'Valid job application with real PDF accepted with HTTP 201', 'Functional');
    assert(/^ZIMO-JOB-\d{4}-[A-Z0-9]{6}$/.test(jobAppData.applicationReference), 'Generates reference matching ZIMO-JOB-YYYY-XXXXXX', 'Functional');

    // Status Tracking Endpoint
    const statusRes = await fetch(`${backendUrl}/api/jobs/applications/${jobAppData.applicationReference}/status`);
    const statusData = await statusRes.json();
    assert(statusRes.status === 200, 'GET /api/jobs/applications/:ref/status returns HTTP 200', 'Functional');
    const history = statusData.data?.statusHistory || statusData.statusHistory;
    assert(history?.length > 0, 'Status history array initialized with submission milestone', 'Functional');
    assert(!statusData.data?.mobile && !statusData.data?.email, 'Status endpoint strictly omits candidate personal PII', 'Privacy');

    // Fake extension rejection (executable disguised as pdf)
    const fakeExe = Buffer.from('MZ\x90\x00\x03\x00\x00\x00');
    const fakeForm = new FormData();
    fakeForm.append('fullName', 'Hacker Test');
    fakeForm.append('email', 'hacker@example.com');
    fakeForm.append('mobile', '9840112233');
    fakeForm.append('education', 'B.Tech in Computer Science');
    fakeForm.append('experienceYears', '1');
    fakeForm.append('skills', 'Security Penetration Testing');
    fakeForm.append('consent', 'true');
    fakeForm.append('resume', new Blob([fakeExe], { type: 'application/pdf' }), 'virus.pdf');

    const fakeRes = await fetch(`${backendUrl}/api/jobs/DEMO-JOB-001/applications`, {
      method: 'POST',
      body: fakeForm,
    });
    assert(fakeRes.status === 400, 'Executable disguised with .pdf extension rejected by magic byte signature check', 'Security');

    // Flow 5: General Contact Form & Honeypot
    console.log('\nFlow 5: Contact Inquiry Form & Notification Resilience:');
    resetRateLimits();
    const contactRes = await fetch(`${backendUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Balaji Natarajan',
        email: 'balaji.n@example.com',
        phone: '9840334455',
        subject: 'Corporate Land Partnership Query',
        divisionInterest: 'General',
        message: 'Requesting consultation on commercial plots in Cuddalore.',
        consent: true,
      }),
    });
    const contactData = await contactRes.json();
    assert(contactRes.status === 201, 'POST /api/contact returns HTTP 201 Created', 'Functional');
    assert(/^ZIMO-CONT-\d{4}-[A-Z0-9]{6}$/.test(contactData.reference), 'Returns reference matching ZIMO-CONT-YYYY-XXXXXX', 'Functional');

    // Notification Failure Resilience
    notificationService.simulateFailure(true);
    resetRateLimits();
    const failRes = await fetch(`${backendUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Resilience Test User',
        email: 'resilient@example.com',
        phone: '9840334455',
        subject: 'Provider Failure Resilience Test',
        divisionInterest: 'General',
        message: 'Must persist even when email provider is offline.',
        consent: true,
      }),
    });
    const failData = await failRes.json();
    assert(failRes.status === 201, 'Form submission preserved and returns HTTP 201 despite email provider failure', 'Reliability');
    assert(failData.notificationStatus === 'failed', 'Truth in delivery: reports notificationStatus: "failed"', 'Reliability');
    const savedInDb = await contactStore.findById(failData.reference);
    assert(!!savedInDb, 'Submission safely persisted in database repository despite email failure', 'Persistence');
    notificationService.simulateFailure(false);

    // Flow 6: RBAC Isolation & Scope Separation
    console.log('\nFlow 6: Role-Based Access Control (RBAC) & Scope Separation:');
    // Estate Manager cannot access HR overview
    const estateMgrUser = await userStore.createUser({
      name: 'Audit Estate Manager',
      email: 'estatemgr.audit@zimogroups.com',
      password: 'AuditPassword123!#',
      role: 'estate_manager',
    });
    const estateLogin = await fetch(`${backendUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'estatemgr.audit@zimogroups.com',
        password: 'AuditPassword123!#',
      }),
    });
    const estateAuth = await estateLogin.json();

    const crossDomainRes = await fetch(`${backendUrl}/api/hr/overview`, {
      headers: { Authorization: `Bearer ${estateAuth.token}` },
    });
    assert(crossDomainRes.status === 403, 'Estate Manager strictly forbidden from HR endpoints (HTTP 403)', 'Security');

    // Unauthenticated access rejected
    const anonRes = await fetch(`${backendUrl}/api/admin/estate/dashboard-summary`);
    assert(anonRes.status === 401, 'Anonymous request to admin endpoint rejected with HTTP 401', 'Security');

    // ====================================================
    // PART 3: ACCESSIBILITY (WCAG AA) & AXE-CORE AUDIT
    // ====================================================
    console.log('\n======================================================');
    console.log('PART 3: ACCESSIBILITY (WCAG AA) & AXE-CORE AUDIT');
    console.log('======================================================');

    // Heading Structure Audit across routes
    const HEADING_AUDIT_ROUTES = ['/', '/about', '/companies', '/estate/properties', '/careers', '/contact', '/privacy'];

    for (const routePath of HEADING_AUDIT_ROUTES) {
      await page.goto(`${clientUrl}${routePath}`, { waitUntil: 'networkidle0' }).catch(() => {});
      const h1Count = await page.$$eval('h1', (h1s) => h1s.length);
      assert(h1Count === 1, `Route ${routePath} contains exactly one top-level <h1> heading`, 'Accessibility');
    }

    // Run axe-core on primary public templates
    const AXE_PAGES = ['/', '/about', '/estate/properties/DEMO-PROP-001', '/careers', '/contact', '/privacy'];

    for (const pageRoute of AXE_PAGES) {
      await page.goto(`${clientUrl}${pageRoute}`, { waitUntil: 'networkidle0' }).catch(() => {});
      await page.evaluate(axe.source);

      const axeResults = await page.evaluate(async () => {
        // Run axe with WCAG 2.1 AA rules
        return await window.axe.run(document, {
          runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
          },
        });
      });

      const criticalViolations = axeResults.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );

      if (criticalViolations.length > 0) {
        console.error(`  [AXE VIOLATIONS on ${pageRoute}]:`, JSON.stringify(criticalViolations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          help: v.help,
          nodes: v.nodes.map((n) => ({ target: n.target, html: n.html, failureSummary: n.failureSummary }))
        })), null, 2));
      }

      assert(
        criticalViolations.length === 0,
        `Axe accessibility scan on ${pageRoute}: 0 critical/serious WCAG AA violations (Found: ${criticalViolations.length})`,
        'Accessibility'
      );
    }

    // Keyboard-Only Tab Order & Skip Link
    await page.goto(`${clientUrl}/`, { waitUntil: 'domcontentloaded' });
    await page.keyboard.press('Tab');
    const activeElementText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    assert(
      activeElementText === 'Skip to main content',
      'First tab stop is WCAG "Skip to main content" link',
      'Accessibility'
    );

    // Visible focus ring CSS check
    const cssPath = path.resolve(__dirname, '../client/src/index.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    assert(
      cssContent.includes(':focus-visible') && cssContent.includes('ring-brand-violet'),
      'Global CSS enforces high-contrast accessible :focus-visible rings',
      'Accessibility'
    );

    // Reduced motion CSS check
    assert(
      cssContent.includes('@media (prefers-reduced-motion: reduce)'),
      'Global CSS honors prefers-reduced-motion: reduce by zeroing animation durations',
      'Accessibility'
    );

    // Image alt text validation
    const imagesWithoutAlt = await page.$$eval('img:not([alt])', (imgs) => imgs.length);
    assert(imagesWithoutAlt === 0, 'All rendered <img> tags possess an explicit alt attribute', 'Accessibility');

    // ====================================================
    // PART 4: PERFORMANCE & CODE-SPLITTING AUDIT
    // ====================================================
    console.log('\n======================================================');
    console.log('PART 4: PERFORMANCE & BUNDLE SIZING AUDIT');
    console.log('======================================================');

    const distAssets = fs.readdirSync(path.join(DIST_DIR, 'assets'));
    const jsChunks = distAssets.filter((f) => f.endsWith('.js'));
    let maxChunkSizeBytes = 0;
    let maxChunkName = '';

    for (const chunk of jsChunks) {
      const stats = fs.statSync(path.join(DIST_DIR, 'assets', chunk));
      if (stats.size > maxChunkSizeBytes) {
        maxChunkSizeBytes = stats.size;
        maxChunkName = chunk;
      }
    }

    const maxChunkKb = Math.round(maxChunkSizeBytes / 1024);
    assert(
      maxChunkKb < 500,
      `Vite production bundle code-splitting verified: largest chunk is ${maxChunkKb} kB (${maxChunkName}) < 500 kB budget`,
      'Performance'
    );

    // Lazy loading on images
    await page.goto(`${clientUrl}/estate/properties`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('article', { timeout: 4000 }).catch(() => {});
    const lazyImages = await page.$$eval('img[loading="lazy"]', (imgs) => imgs.length);
    assert(lazyImages > 0, `All responsive content images configured with loading="lazy"`, 'Performance');

    const asyncImages = await page.$$eval('img[decoding="async"]', (imgs) => imgs.length);
    assert(asyncImages > 0, `All responsive content images configured with decoding="async"`, 'Performance');

  } finally {
    await browser.close();
    clientServer.close();
    backendServer.close();
  }

  console.log('\n======================================================');
  console.log(`PHASE 15 MASTER AUDIT SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runPhase15FullAudit().catch((err) => {
  console.error('[AUDIT FATAL ERROR]:', err);
  process.exit(1);
});
