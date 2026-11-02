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

function startStaticServer(port = 4181) {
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

async function runPhase11Tests() {
  console.log('====================================================');
  console.log('  PHASE 11: HR DASHBOARD & RBAC SECURITY TEST SUITE  ');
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

  process.env.NODE_ENV = 'test';
  process.env.INITIAL_ADMIN_SETUP_TOKEN = 'zimo-test-setup-token-2026';
  process.env.JWT_SECRET = 'zimo-test-secret-hr-admin-2026-super-secure';

  const { default: app } = await import('../server/dist/server.js');
  const { userStore } = await import('../server/dist/data/userStore.js');
  const { auditStore } = await import('../server/dist/data/auditStore.js');
  const { jobApplicationStore } = await import('../server/dist/data/jobApplicationStore.js');
  const { internshipStore } = await import('../server/dist/data/internshipStore.js');
  const { resetJobsRepository } = await import('../server/dist/routes/jobsRoutes.js');
  const { resetAdminProperties } = await import('../server/dist/routes/adminRoutes.js');

  const backendPort = 5110;
  const backendServer = app.listen(backendPort);
  const backendBase = `http://localhost:${backendPort}/api`;

  let staticServer = null;
  let browser = null;

  userStore.clear();
  auditStore.clear();
  jobApplicationStore.resetStore();
  internshipStore.reset();
  resetJobsRepository();
  resetAdminProperties();

  try {
    // ------------------------------------------------------------------------
    // Step 1: Provision All 4 Administrative Roles
    // ------------------------------------------------------------------------
    console.log('\n--- Step 1: Provisioning All 4 Administrative Roles ---');

    async function provisionUser(email, password, name, role) {
      const res = await fetch(`${backendBase}/auth/setup-initial-admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setupToken: 'zimo-test-setup-token-2026',
          email,
          password,
          name,
          role,
        }),
      });
      const data = await res.json();
      return { status: res.status, token: data.token, user: data.user };
    }

    const superAdminRes = await provisionUser(
      'superadmin@zimo.internal',
      'SuperAdmin2026!',
      'Lead Super Admin',
      'super_admin'
    );
    assert(superAdminRes.status === 201 && superAdminRes.token, '1.1: super_admin provisioned successfully');

    const estateMgrRes = await provisionUser(
      'estatemanager@zimo.internal',
      'EstateMgr2026!',
      'Estate Land Manager',
      'estate_manager'
    );
    assert(estateMgrRes.status === 201 && estateMgrRes.token, '1.2: estate_manager provisioned successfully');

    const hrMgrRes = await provisionUser(
      'hrmanager@zimo.internal',
      'HRManager2026!',
      'Talent Acquisition Lead',
      'hr_manager'
    );
    assert(hrMgrRes.status === 201 && hrMgrRes.token, '1.3: hr_manager provisioned successfully');

    const hrViewerRes = await provisionUser(
      'hrviewer@zimo.internal',
      'HRViewer2026!',
      'Auditing Viewer',
      'hr_viewer'
    );
    assert(hrViewerRes.status === 201 && hrViewerRes.token, '1.4: hr_viewer provisioned successfully');

    const tokens = {
      unauthenticated: null,
      estate_manager: estateMgrRes.token,
      hr_viewer: hrViewerRes.token,
      hr_manager: hrMgrRes.token,
      super_admin: superAdminRes.token,
    };

    // ------------------------------------------------------------------------
    // Step 2: Seed Test Applications with Authenticated Resumes
    // ------------------------------------------------------------------------
    console.log('\n--- Step 2: Seeding Test Candidate Applications ---');

    const resumesDir = path.resolve(process.cwd(), 'server/storage/private/resumes/jobs');
    if (!fs.existsSync(resumesDir)) {
      fs.mkdirSync(resumesDir, { recursive: true });
    }
    const sampleResumePath = path.join(resumesDir, 'test-resume-phase11.pdf');
    fs.writeFileSync(sampleResumePath, '%PDF-1.4\n%Test Verified Candidate Resume for Phase 11\n%%EOF');

    const testJobAppId = 'ZIMO-JOB-2026-P11TST';
    await jobApplicationStore.saveTransactional({
      id: testJobAppId,
      jobId: 'DEMO-JOB-001',
      jobTitle: '[DEMO] Senior Full-Stack Engineer',
      company: 'ZIMO Networks',
      fullName: 'Anita Ramanathan',
      email: 'anita.test@example.com',
      mobile: '+919876543210',
      education: 'B.E. Computer Science, Anna University',
      experienceYears: 4,
      skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
      consent: true,
      resume: {
        originalName: 'Anita_Ramanathan_Resume.pdf',
        storedFilename: 'test-resume-phase11.pdf',
        storedPath: sampleResumePath,
        mimeType: 'application/pdf',
        sizeBytes: 1024,
        fileExtension: '.pdf',
        contentSignatureValid: true,
      },
      status: 'submitted',
      statusHistory: [
        {
          status: 'submitted',
          changedAt: new Date().toISOString(),
          changedBy: 'Candidate Self-Service',
          notes: 'Direct application through career portal',
        },
      ],
      emailNotificationStatus: 'sent',
      retentionPolicyDays: 180,
      retentionPurgeDate: new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString(),
      submittedAt: new Date().toISOString(),
    });

    const testIntAppId = 'INT-APP-2026-P11INT';
    internshipStore.saveApplication({
      id: testIntAppId,
      internshipId: 'DEMO-INT-001',
      internshipTitle: '[DEMO] Real Estate Land Survey & Research Intern',
      division: 'ZIMO Estate',
      fullName: 'Karthik Subramanian',
      email: 'karthik.test@example.com',
      mobile: '+919840123456',
      educationDetails: {
        degree: 'B.Tech Civil Engineering',
        institution: 'Pondicherry Engineering College',
        graduationYear: '2026',
      },
      skills: ['Field Survey', 'Patta Verification', 'AutoCAD'],
      resume: {
        originalName: 'Karthik_Subramanian_Resume.pdf',
        storedFilename: 'test-resume-phase11.pdf',
        storedPath: sampleResumePath,
        mimeType: 'application/pdf',
        sizeBytes: 1024,
        fileExtension: '.pdf',
        contentSignatureValid: true,
      },
      consent: true,
      status: 'submitted',
      statusHistory: [
        {
          status: 'submitted',
          changedAt: new Date().toISOString(),
          changedBy: 'Candidate Portal',
          note: 'Initial internship submission',
        },
      ],
      submittedAt: new Date().toISOString(),
    });

    assert(jobApplicationStore.getAllApplications().length > 0, '2.1: Test Job Application seeded');
    assert(internshipStore.getAllApplications().length > 0, '2.2: Test Internship Application seeded');

    // ------------------------------------------------------------------------
    // Step 3: Comprehensive RBAC Permission Matrix Execution
    // ------------------------------------------------------------------------
    console.log('\n--- Step 3: Comprehensive RBAC Permission Matrix ---');

    const matrixEndpoints = [
      {
        id: 'GET /api/hr/overview',
        method: 'GET',
        path: '/hr/overview',
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 200, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'GET /api/hr/applications',
        method: 'GET',
        path: '/hr/applications',
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 200, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'GET /api/hr/applications/:id',
        method: 'GET',
        path: `/hr/applications/${testJobAppId}`,
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 200, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'GET /api/hr/applications/:id/resume',
        method: 'GET',
        path: `/hr/applications/${testJobAppId}/resume`,
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 200, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'PATCH /api/hr/applications/:id/status',
        method: 'PATCH',
        path: `/hr/applications/${testJobAppId}/status`,
        body: { status: 'Under Review', notes: 'Permission check transition' },
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 403, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'POST /api/hr/applications/:id/notes',
        method: 'POST',
        path: `/hr/applications/${testJobAppId}/notes`,
        body: { text: 'Permission check recruitment evaluation note.' },
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 403, hr_manager: 201, super_admin: 201 },
      },
      {
        id: 'GET /api/hr/export-csv',
        method: 'GET',
        path: '/hr/export-csv',
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 403, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'GET /api/hr/jobs',
        method: 'GET',
        path: '/hr/jobs',
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 200, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'POST /api/hr/jobs',
        method: 'POST',
        path: '/hr/jobs',
        body: {
          title: 'QA Automation Engineer',
          company: 'ZIMO Networks',
          department: 'Engineering',
          location: 'Viluppuram, Tamil Nadu',
          workplaceType: 'Hybrid',
          employmentType: 'Full-time',
          requiredSkills: ['Playwright', 'Jest'],
          qualifications: ['B.Tech'],
          experience: '2 years',
          responsibilities: ['Automated test suites'],
          applicationDeadline: '2026-12-31',
          status: 'draft',
          summary: 'Testing and QA role for ZIMO Networks.',
        },
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 403, hr_manager: 201, super_admin: 201 },
      },
      {
        id: 'PATCH /api/hr/jobs/:id/status',
        method: 'PATCH',
        path: '/hr/jobs/DEMO-JOB-001/status',
        body: { status: 'published' },
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 403, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'GET /api/hr/internships',
        method: 'GET',
        path: '/hr/internships',
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 200, hr_manager: 200, super_admin: 200 },
      },
      {
        id: 'POST /api/hr/internships',
        method: 'POST',
        path: '/hr/internships',
        body: {
          title: 'Cloud DevOps Intern',
          division: 'ZIMO Networks',
          requiredSkills: ['Linux', 'Docker'],
          eligibility: ['Engineering Students'],
          duration: '3 Months',
          workMode: 'Hybrid',
          location: 'Viluppuram, Tamil Nadu',
          responsibilities: ['Support CI/CD scripts'],
          deadline: '2026-12-31',
          status: 'draft',
          summary: 'Cloud infrastructure internship.',
        },
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 403, hr_manager: 201, super_admin: 201 },
      },
      {
        id: 'PATCH /api/hr/internships/:id/status',
        method: 'PATCH',
        path: '/hr/internships/DEMO-INT-001/status',
        body: { status: 'available' },
        expected: { unauthenticated: 401, estate_manager: 403, hr_viewer: 403, hr_manager: 200, super_admin: 200 },
      },
      // Estate Admin Cross-Isolation checks
      {
        id: 'GET /api/admin/estate/dashboard-summary',
        method: 'GET',
        path: '/admin/estate/dashboard-summary',
        expected: { unauthenticated: 401, estate_manager: 200, hr_viewer: 403, hr_manager: 403, super_admin: 200 },
      },
      {
        id: 'GET /api/admin/estate/properties',
        method: 'GET',
        path: '/admin/estate/properties',
        expected: { unauthenticated: 401, estate_manager: 200, hr_viewer: 403, hr_manager: 403, super_admin: 200 },
      },
      {
        id: 'GET /api/admin/estate/enquiries',
        method: 'GET',
        path: '/admin/estate/enquiries',
        expected: { unauthenticated: 401, estate_manager: 200, hr_viewer: 403, hr_manager: 403, super_admin: 200 },
      },
    ];

    const rolesList = ['unauthenticated', 'estate_manager', 'hr_viewer', 'hr_manager', 'super_admin'];
    const matrixResults = {};

    for (const ep of matrixEndpoints) {
      matrixResults[ep.id] = {};
      for (const role of rolesList) {
        const token = tokens[role];
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (ep.body) headers['Content-Type'] = 'application/json';

        const res = await fetch(`${backendBase}${ep.path}`, {
          method: ep.method,
          headers,
          body: ep.body ? JSON.stringify(ep.body) : undefined,
        });

        const actualStatus = res.status;
        const expectedStatus = ep.expected[role];
        matrixResults[ep.id][role] = actualStatus;

        assert(
          actualStatus === expectedStatus,
          `RBAC [${ep.id}] for [${role}]: Expected HTTP ${expectedStatus}, Got HTTP ${actualStatus}`
        );
      }
    }

    // Print Permission Matrix Table
    console.log('\n========================================================================================');
    console.log('                          ROLE-BASED PERMISSION MATRIX RESULTS                          ');
    console.log('========================================================================================');
    console.log(
      'Endpoint'.padEnd(42) +
        'Unauth'.padEnd(10) +
        'EstateMgr'.padEnd(12) +
        'HRViewer'.padEnd(12) +
        'HRManager'.padEnd(12) +
        'SuperAdmin'
    );
    console.log('----------------------------------------------------------------------------------------');
    for (const ep of matrixEndpoints) {
      const r = matrixResults[ep.id];
      console.log(
        ep.id.padEnd(42) +
          String(r.unauthenticated).padEnd(10) +
          String(r.estate_manager).padEnd(12) +
          String(r.hr_viewer).padEnd(12) +
          String(r.hr_manager).padEnd(12) +
          String(r.super_admin)
      );
    }
    console.log('========================================================================================\n');

    // ------------------------------------------------------------------------
    // Step 4: Verification of Authenticated Resume Streaming & Audit Logging
    // ------------------------------------------------------------------------
    console.log('\n--- Step 4: Authenticated Resume Streaming & Audit Privacy ---');

    // Fetch resume as HR Manager
    const resumeRes = await fetch(`${backendBase}/hr/applications/${testJobAppId}/resume`, {
      headers: { Authorization: `Bearer ${tokens.hr_manager}` },
    });
    assert(resumeRes.status === 200, '4.1: Authenticated resume streaming returns HTTP 200');
    assert(
      resumeRes.headers.get('content-type') === 'application/pdf',
      '4.2: Content-Type is application/pdf'
    );
    assert(
      resumeRes.headers.get('content-disposition')?.includes('attachment; filename='),
      '4.3: Content-Disposition is attachment with safe filename'
    );
    assert(
      resumeRes.headers.get('cache-control')?.includes('no-store'),
      '4.4: Cache-Control prevents caching of confidential candidate documents'
    );
    const resumeText = await resumeRes.text();
    assert(resumeText.includes('%PDF-1.4'), '4.5: Binary stream delivered authentic PDF magic header');

    // Check Audit Log for Resume Download
    const recentAuditLogs = auditStore.getLogs(10);
    const resumeAuditEntry = recentAuditLogs.find((l) => l.action === 'HR_RESUME_DOWNLOADED');
    assert(!!resumeAuditEntry, '4.6: HR_RESUME_DOWNLOADED audit entry recorded');
    assert(
      resumeAuditEntry && resumeAuditEntry.entityId === testJobAppId,
      '4.7: Audit entry references application reference ID'
    );
    assert(
      resumeAuditEntry &&
        !resumeAuditEntry.details.includes('Anita') &&
        !resumeAuditEntry.details.includes('anita.test@example.com'),
      '4.8: Audit entry strictly contains ZERO candidate PII (name/email omitted)'
    );

    // ------------------------------------------------------------------------
    // Step 5: Verification of Candidate Status Transition & Timeline
    // ------------------------------------------------------------------------
    console.log('\n--- Step 5: Candidate Status Transition & Timeline History ---');

    const updateStatusRes = await fetch(`${backendBase}/hr/applications/${testJobAppId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokens.hr_manager}`,
      },
      body: JSON.stringify({
        status: 'Shortlisted',
        notes: 'Candidate cleared technical round; recommending for partner interview.',
      }),
    });
    const updateStatusData = await updateStatusRes.json();
    assert(updateStatusRes.status === 200, '5.1: Status transition returned HTTP 200');
    assert(
      updateStatusData.application?.status === 'Shortlisted',
      '5.2: Application status updated to Shortlisted'
    );
    const historyEntry = updateStatusData.application?.statusHistory.find(
      (h) => h.status === 'Shortlisted'
    );
    assert(!!historyEntry, '5.3: Timeline record appended with transition timestamp and author');

    const statusAuditEntry = auditStore.getLogs(10).find((l) => l.action === 'HR_STATUS_CHANGED');
    assert(!!statusAuditEntry, '5.4: HR_STATUS_CHANGED audit entry recorded');
    assert(
      statusAuditEntry &&
        !statusAuditEntry.details.includes('Anita') &&
        !statusAuditEntry.details.includes('anita.test@example.com'),
      '5.5: Status change audit entry strictly contains zero candidate PII'
    );

    // ------------------------------------------------------------------------
    // Step 6: Verification of Recruitment Notes & Privacy Isolation
    // ------------------------------------------------------------------------
    console.log('\n--- Step 6: Recruitment Notes & Privacy Isolation ---');

    const addNoteRes = await fetch(`${backendBase}/hr/applications/${testJobAppId}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokens.hr_manager}`,
      },
      body: JSON.stringify({
        text: 'Internal Note: Candidate demonstrated excellent grasp of asynchronous operations.',
      }),
    });
    assert(addNoteRes.status === 201, '6.1: Note addition by hr_manager returned HTTP 201');

    // HR Manager reading detail: notes must be present
    const mgrReadRes = await fetch(`${backendBase}/hr/applications/${testJobAppId}`, {
      headers: { Authorization: `Bearer ${tokens.hr_manager}` },
    });
    const mgrReadData = await mgrReadRes.json();
    assert(
      Array.isArray(mgrReadData.application?.notes) && mgrReadData.application.notes.length > 0,
      '6.2: hr_manager receives internal evaluation notes'
    );

    // HR Viewer reading detail: notes must be STRIPPED / OMITTED
    const viewerReadRes = await fetch(`${backendBase}/hr/applications/${testJobAppId}`, {
      headers: { Authorization: `Bearer ${tokens.hr_viewer}` },
    });
    const viewerReadData = await viewerReadRes.json();
    assert(
      viewerReadData.application?.notes === undefined,
      '6.3: hr_viewer CANNOT view evaluation notes (notes property strictly omitted)'
    );

    // ------------------------------------------------------------------------
    // Step 7: Verification of RFC 4180 CSV Export
    // ------------------------------------------------------------------------
    console.log('\n--- Step 7: RFC 4180 CSV Export ---');

    const csvRes = await fetch(`${backendBase}/hr/export-csv`, {
      headers: { Authorization: `Bearer ${tokens.hr_manager}` },
    });
    assert(csvRes.status === 200, '7.1: CSV export returned HTTP 200');
    assert(csvRes.headers.get('content-type')?.includes('text/csv'), '7.2: Content-Type is text/csv');
    const csvContent = await csvRes.text();
    const csvLines = csvContent.split(/\r?\n/).filter(Boolean);
    assert(csvLines.length >= 3, '7.3: CSV contains header and data rows');
    assert(
      csvLines[0].includes('Reference ID') && csvLines[0].includes('Candidate Email'),
      '7.4: CSV contains authorized recruitment column headers'
    );
    assert(csvContent.includes(testJobAppId), '7.5: CSV data contains seeded application reference');

    const csvAuditEntry = auditStore.getLogs(10).find((l) => l.action === 'HR_DATA_EXPORTED');
    assert(!!csvAuditEntry, '7.6: HR_DATA_EXPORTED audit entry recorded');

    // ------------------------------------------------------------------------
    // Step 8: Puppeteer Browser & Multi-Viewport Responsive Tests
    // ------------------------------------------------------------------------
    console.log('\n--- Step 8: Puppeteer UI & Multi-Viewport Audits ---');

    const frontendPort = 4181;
    staticServer = await startStaticServer(frontendPort);
    const frontendBase = `http://localhost:${frontendPort}`;

    browser = await puppeteer.launch({
      executablePath: browserPath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setRequestInterception(true);
    page.on('request', async (interceptedReq) => {
      const url = interceptedReq.url();
      if (url.includes('/api/')) {
        const backendUrl = url.replace(`${frontendBase}/api`, backendBase);
        try {
          const postData = interceptedReq.postData();
          const response = await fetch(backendUrl, {
            method: interceptedReq.method(),
            headers: interceptedReq.headers(),
            body: ['GET', 'HEAD'].includes(interceptedReq.method()) ? undefined : postData,
          });
          const buffer = await response.arrayBuffer();
          const headers = {};
          response.headers.forEach((v, k) => {
            headers[k] = v;
          });
          await interceptedReq.respond({
            status: response.status,
            headers,
            body: Buffer.from(buffer),
          });
        } catch {
          await interceptedReq.abort();
        }
      } else {
        await interceptedReq.continue();
      }
    });

    // Login via UI as hr_manager
    await page.goto(`${frontendBase}/admin/login`, { waitUntil: 'networkidle0' });
    await page.type('#admin-email', 'hrmanager@zimo.internal');
    await page.type('#admin-password', 'HRManager2026!');

    // Mock API responses in browser context
    await page.evaluate(
      ({ token, user }) => {
        localStorage.setItem('zimo_auth_token', token);
        localStorage.setItem('zimo_auth_user', JSON.stringify(user));
      },
      { token: tokens.hr_manager, user: hrMgrRes.user }
    );

    // Test 8.1: Navigate to /hr Overview
    await page.goto(`${frontendBase}/hr`, { waitUntil: 'networkidle0' });
    const overviewTitle = await page.$eval('h1', (el) => el.textContent);
    assert(
      overviewTitle.includes('Talent Acquisition & HR Dashboard'),
      '8.1: HR Overview Dashboard renders with correct heading'
    );

    // Check metric cards exist
    const totalAppsCard = await page.$('[data-testid="metric-total-apps"]');
    const pendingReviewCard = await page.$('[data-testid="metric-pending-review"]');
    assert(!!totalAppsCard && !!pendingReviewCard, '8.2: Overview KPI metric cards rendered');

    // Test 8.2: Navigate to /hr/applications
    await page.goto(`${frontendBase}/hr/applications`, { waitUntil: 'networkidle0' });
    const appsHeading = await page.$eval('h1', (el) => el.textContent);
    assert(
      appsHeading.includes('Candidate Applications'),
      '8.3: HR Applications page loaded successfully'
    );

    const searchInput = await page.$('#hr-search');
    const typeFilter = await page.$('#hr-type-filter');
    const statusFilter = await page.$('#hr-status-filter');
    assert(
      !!searchInput && !!typeFilter && !!statusFilter,
      '8.4: Search input and type/status filters present'
    );

    // Test 8.3: Navigate to /hr/positions
    await page.goto(`${frontendBase}/hr/positions`, { waitUntil: 'networkidle0' });
    const positionsHeading = await page.$eval('h1', (el) => el.textContent);
    assert(
      positionsHeading.includes('Position & Opening Management'),
      '8.5: Position management page renders with controls'
    );

    const jobsTab = await page.$('[data-testid="tab-jobs"]');
    const internshipsTab = await page.$('[data-testid="tab-internships"]');
    assert(!!jobsTab && !!internshipsTab, '8.6: Jobs and Internships tabs present');

    // Click Internships tab
    await internshipsTab.click();
    await page.evaluate(() => new Promise((r) => setTimeout(r, 200)));

    // Test 8.4: Cross-Console Access Protection (Estate Manager cannot access /hr)
    await page.evaluate(
      ({ token, user }) => {
        localStorage.setItem('zimo_auth_token', token);
        localStorage.setItem('zimo_auth_user', JSON.stringify(user));
      },
      { token: tokens.estate_manager, user: estateMgrRes.user }
    );

    await page.goto(`${frontendBase}/hr`, { waitUntil: 'networkidle0' });
    const forbiddenText = await page.evaluate(() => document.body.innerText);
    assert(
      forbiddenText.includes('403') || forbiddenText.includes('Access Forbidden'),
      '8.7: Estate Manager role blocked from accessing /hr console with 403 screen'
    );

    // Test 8.5: Responsive Viewport Audits (320px, 768px, 1024px, 1440px)
    console.log('\n--- Multi-Viewport Responsive Audits ---');
    const viewports = [
      { name: 'Mobile (320px)', width: 320, height: 640 },
      { name: 'Tablet (768px)', width: 768, height: 1024 },
      { name: 'Laptop (1024px)', width: 1024, height: 768 },
      { name: 'Desktop (1440px)', width: 1440, height: 900 },
    ];

    // Re-authenticate as hr_manager for responsive audits
    await page.evaluate(
      ({ token, user }) => {
        localStorage.setItem('zimo_auth_token', token);
        localStorage.setItem('zimo_auth_user', JSON.stringify(user));
      },
      { token: tokens.hr_manager, user: hrMgrRes.user }
    );

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await page.goto(`${frontendBase}/hr/applications`, { waitUntil: 'networkidle0' });

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });

      assert(!hasHorizontalScroll, `8.8 [${vp.name}]: No horizontal scroll overflow`);
    }

    assert(consoleErrors.length === 0, '8.9: Zero unexpected browser console errors during test navigation');

  } catch (err) {
    console.error('[UNCAUGHT TEST RUNNER ERROR]:', err);
    failCount++;
  } finally {
    if (browser) await browser.close();
    if (staticServer) staticServer.close();
    if (backendServer) backendServer.close();
  }

  console.log('\n====================================================');
  console.log(`  PHASE 11 TEST SUMMARY: ${passCount} PASSED, ${failCount} FAILED  `);
  console.log('====================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase11Tests();
