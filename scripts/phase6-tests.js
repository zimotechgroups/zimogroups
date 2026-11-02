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

function startStaticServer(port = 4178) {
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

async function runPhase6Tests() {
  console.log('====================================================');
  console.log('  PHASE 6: PROTECTED ESTATE ADMIN VERIFICATION TEST ');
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
  // PART A: SERVER AUTHENTICATION, ROLES & SECURITY
  // --------------------------------------------------------------------------
  console.log('\n--- Part A: Server Authentication, Role Enforcement & Security ---');
  process.env.NODE_ENV = 'test';
  process.env.INITIAL_ADMIN_SETUP_TOKEN = 'zimo-test-setup-token-2026';
  process.env.JWT_SECRET = 'zimo-test-secret-estate-admin-2026-super-secure';

  const { default: app } = await import('../server/dist/server.js');
  const { userStore } = await import('../server/dist/data/userStore.js');
  const { resetRateLimits } = await import('../server/dist/routes/propertiesRoutes.js');
  const { resetAdminProperties } = await import('../server/dist/routes/adminRoutes.js');

  const backendPort = 5066;
  const backendServer = app.listen(backendPort);
  const backendBase = `http://localhost:${backendPort}/api`;

  userStore.clear();
  resetAdminProperties();
  resetRateLimits();

  let adminToken = '';
  let hrToken = '';

  try {
    // A.1: Unauthenticated access to admin endpoints returns 401
    const unauthSummary = await fetch(`${backendBase}/admin/estate/dashboard-summary`);
    assert(unauthSummary.status === 401, 'A.1: Unauthenticated request to /admin/estate/dashboard-summary rejected with 401 Unauthorized');

    const unauthProps = await fetch(`${backendBase}/admin/estate/properties`);
    assert(unauthProps.status === 401, 'A.1: Unauthenticated request to /admin/estate/properties rejected with 401 Unauthorized');

    const unauthEnquiries = await fetch(`${backendBase}/admin/estate/enquiries`);
    assert(unauthEnquiries.status === 401, 'A.1: Unauthenticated request to /admin/estate/enquiries rejected with 401 Unauthorized (Buyer PII protected)');

    // A.2: Initial Admin Provisioning
    const invalidTokenRes = await fetch(`${backendBase}/auth/setup-initial-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        setupToken: 'wrong-token',
        email: 'admin@zimogroups.com',
        password: 'Password123!',
        name: 'Lead Admin',
        role: 'superadmin',
      }),
    });
    assert(invalidTokenRes.status === 403, 'A.2: Invalid setup token returns 403 Forbidden');

    const weakPasswordRes = await fetch(`${backendBase}/auth/setup-initial-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        setupToken: 'zimo-test-setup-token-2026',
        email: 'admin@zimogroups.com',
        password: 'weak', // Does not meet complexity
        name: 'Lead Admin',
        role: 'superadmin',
      }),
    });
    assert(weakPasswordRes.status === 400, 'A.2: Weak password rejected by password policy');

    const validSetupRes = await fetch(`${backendBase}/auth/setup-initial-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        setupToken: 'zimo-test-setup-token-2026',
        email: 'admin@zimogroups.com',
        password: 'ZimoAdmin@2026Secure!',
        name: 'Lead Superadmin',
        role: 'superadmin',
      }),
    });
    const validSetupData = await validSetupRes.json();
    assert(validSetupRes.status === 201 && validSetupData.success === true, 'A.2: Valid setup provisions superadmin with 201 Created');
    assert(typeof validSetupData.token === 'string', 'A.2: Returns signed JWT token');
    adminToken = validSetupData.token;

    // Provision an HR Admin to test role boundaries
    const hrSetupRes = await fetch(`${backendBase}/auth/setup-initial-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        setupToken: 'zimo-test-setup-token-2026',
        email: 'hr@zimogroups.com',
        password: 'ZimoHr@2026Secure!',
        name: 'HR Manager',
        role: 'hr_admin',
      }),
    });
    const hrSetupData = await hrSetupRes.json();
    hrToken = hrSetupData.token;

    // A.3: Role check - HR Admin forbidden from Estate Admin endpoints
    const hrForbiddenRes = await fetch(`${backendBase}/admin/estate/dashboard-summary`, {
      headers: { Authorization: `Bearer ${hrToken}` },
    });
    assert(hrForbiddenRes.status === 403, 'A.3: HR Admin forbidden from Estate Admin endpoints with 403 Forbidden');

    // A.4: Standard Login Flow
    const badLoginRes = await fetch(`${backendBase}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@zimogroups.com',
        password: 'WrongPassword!',
      }),
    });
    assert(badLoginRes.status === 401, 'A.4: Bad password returns 401 Unauthorized');

    const goodLoginRes = await fetch(`${backendBase}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@zimogroups.com',
        password: 'ZimoAdmin@2026Secure!',
      }),
    });
    const goodLoginData = await goodLoginRes.json();
    assert(goodLoginRes.status === 200 && goodLoginData.success === true, 'A.4: Valid login returns 200 and token');
    assert(goodLoginData.user.role === 'superadmin', 'A.4: Returns authenticated user profile');

    // Session verification via GET /api/auth/me
    const meRes = await fetch(`${backendBase}/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const meData = await meRes.json();
    assert(meRes.status === 200 && meData.user.email === 'admin@zimogroups.com', 'A.4: /api/auth/me validates active session');

    // ------------------------------------------------------------------------
    // PART B: ESTATE ADMIN FEATURES (CRUD, LIFECYCLE, JURISDICTION, PII)
    // ------------------------------------------------------------------------
    console.log('\n--- Part B: Estate Admin Core Features & Boundaries ---');

    // B.1: Dashboard Summary
    const summaryRes = await fetch(`${backendBase}/admin/estate/dashboard-summary`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const summaryData = await summaryRes.json();
    assert(summaryRes.status === 200 && summaryData.success === true, 'B.1: GET /admin/estate/dashboard-summary returns 200');
    assert(summaryData.data.properties.byLocation.Viluppuram !== undefined, 'B.1: Summary tracks Viluppuram count');
    assert(summaryData.data.properties.byLocation.Panruti !== undefined, 'B.1: Summary tracks Panruti count');
    assert(summaryData.data.properties.byLocation.Cuddalore !== undefined, 'B.1: Summary tracks Cuddalore count');

    // B.2: Property Creation - STRICT JURISDICTION REJECTION
    const invalidLocationRes = await fetch(`${backendBase}/admin/estate/properties`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Unauthorized Chennai Property',
        location: 'Chennai', // Disallowed location!
        category: 'Commercial',
        transactionType: 'Sale',
        landArea: 5000,
        areaUnit: 'sq.ft',
        shortDescription: 'Industrial park located in Chennai outer ring.',
      }),
    });
    assert(invalidLocationRes.status === 400, 'B.2: Location outside Viluppuram/Panruti/Cuddalore rejected with 400 Bad Request');

    // B.3: Valid Property Creation in Panruti
    const validCreateRes = await fetch(`${backendBase}/admin/estate/properties`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Panruti Highway Commercial Parcel',
        location: 'Panruti',
        category: 'Commercial',
        transactionType: 'Sale',
        landArea: 4800,
        areaUnit: 'sq.ft',
        price: 5200000,
        priceDisplay: '₹52,00,000',
        shortDescription: 'Prime highway-facing commercial plot ideal for retail showroom.',
        status: 'draft',
      }),
    });
    const validCreateData = await validCreateRes.json();
    assert(validCreateRes.status === 201 && validCreateData.success === true, 'B.3: Valid property in Panruti created with 201 Created');
    const createdId = validCreateData.data.id;

    // B.4: Edit Property
    const editRes = await fetch(`${backendBase}/admin/estate/properties/${createdId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Panruti Highway Commercial Parcel (Updated Frontage)',
        location: 'Panruti',
        category: 'Commercial',
        transactionType: 'Sale',
        landArea: 4800,
        areaUnit: 'sq.ft',
        price: 5500000,
        shortDescription: 'Updated: Prime highway-facing commercial plot with 60ft frontage.',
      }),
    });
    const editData = await editRes.json();
    assert(editRes.status === 200 && editData.data.title.includes('Updated Frontage'), 'B.4: Property successfully updated with PUT');

    // B.5: Status Toggle & Lifecycle marking
    const statusRes = await fetch(`${backendBase}/admin/estate/properties/${createdId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        status: 'published',
        lifecycleStatus: 'Under Negotiation',
      }),
    });
    const statusData = await statusRes.json();
    assert(statusRes.status === 200 && statusData.data.status === 'published', 'B.5: Property status toggled to published');
    assert(statusData.data.lifecycleStatus === 'Under Negotiation', 'B.5: Property lifecycle marked as Under Negotiation');

    // B.6: Soft Delete (Archive)
    const archiveRes = await fetch(`${backendBase}/admin/estate/properties/${createdId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const archiveData = await archiveRes.json();
    assert(archiveRes.status === 200 && archiveData.data.status === 'archived', 'B.6: Soft delete sets status to archived');

    // B.7: Image Upload Metadata Registration & Validation
    const invalidImageRes = await fetch(`${backendBase}/admin/estate/upload-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        fileName: 'document.pdf',
        mimeType: 'application/pdf', // Invalid mime type!
        sizeBytes: 1024,
      }),
    });
    assert(invalidImageRes.status === 400, 'B.7: Non-image mime type rejected with 400 Bad Request');

    const validImageRes = await fetch(`${backendBase}/admin/estate/upload-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        fileName: 'site-view.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 850000,
        altText: 'Aerial view of commercial plot',
      }),
    });
    assert(validImageRes.status === 201, 'B.7: Valid image metadata registered with 201 Created');

    // B.8: Enquiries Management & Buyer PII Visibility
    // Submit a customer enquiry first
    await fetch(`${backendBase}/property-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyId: 'DEMO-PROP-001',
        fullName: 'Ramesh Sundaram',
        mobileNumber: '9443210987',
        email: 'ramesh.sundaram@example.com',
        message: 'Interested in site inspection this weekend.',
        consent: true,
      }),
    });

    const enquiriesRes = await fetch(`${backendBase}/admin/estate/enquiries`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const enquiriesData = await enquiriesRes.json();
    assert(enquiriesRes.status === 200 && Array.isArray(enquiriesData.data), 'B.8: Authorized admin receives enquiries list');
    const targetEnq = enquiriesData.data.find((e) => e.fullName === 'Ramesh Sundaram');
    assert(targetEnq && targetEnq.email === 'ramesh.sundaram@example.com' && targetEnq.mobileNumber === '9443210987', 'B.8: Buyer PII visible strictly to authorized admin');

    // Transition enquiry status: Received -> Reviewed -> Contacted
    const enqUpdateRes = await fetch(`${backendBase}/admin/estate/enquiries/${targetEnq.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'Reviewed' }),
    });
    const enqUpdateData = await enqUpdateRes.json();
    assert(enqUpdateRes.status === 200 && enqUpdateData.data.status === 'Reviewed', 'B.8: Enquiry workflow status updated to Reviewed');

    // B.9: Audit Log Verification
    const auditRes = await fetch(`${backendBase}/admin/audit-logs`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const auditData = await auditRes.json();
    assert(auditRes.status === 200 && Array.isArray(auditData.data), 'B.9: Audit log ledger returns historical actions');
    const actions = auditData.data.map((a) => a.action);
    assert(actions.includes('ADMIN_SETUP_COMPLETED'), 'B.9: Audit log tracks ADMIN_SETUP_COMPLETED');
    assert(actions.includes('PROPERTY_CREATED'), 'B.9: Audit log tracks PROPERTY_CREATED');
    assert(actions.includes('PROPERTY_STATUS_CHANGED'), 'B.9: Audit log tracks PROPERTY_STATUS_CHANGED');
    assert(actions.includes('PROPERTY_ARCHIVED'), 'B.9: Audit log tracks PROPERTY_ARCHIVED');
    assert(actions.includes('ENQUIRY_STATUS_CHANGED'), 'B.9: Audit log tracks ENQUIRY_STATUS_CHANGED');

  } finally {
    backendServer.close();
  }

  // --------------------------------------------------------------------------
  // PART C: BROWSER UI, REDIRECTS, MODALS & RESPONSIVENESS
  // --------------------------------------------------------------------------
  console.log('\n--- Part C: Frontend UI, Protected Route Navigation & Viewports ---');
  const staticPort = 4178;
  const staticServer = await startStaticServer(staticPort);
  const clientBase = `http://localhost:${staticPort}`;

  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();

    // C.1: Unauthenticated user accessing /admin/estate is redirected to /admin/login
    await page.goto(`${clientBase}/admin/estate`, { waitUntil: 'networkidle0' });
    const currentUrl = page.url();
    assert(currentUrl.includes('/admin/login'), 'C.1: Unauthenticated visit to /admin/estate redirects to /admin/login');

    // C.2: Admin Login Page UI
    const heading = await page.$eval('h1', (el) => el.textContent);
    assert(heading.includes('Estate Administration'), 'C.2: Admin Login page renders official heading');

    const emailInput = await page.$('input#admin-email');
    const passwordInput = await page.$('input#admin-password');
    assert(emailInput !== null && passwordInput !== null, 'C.2: Email and password fields present with proper IDs');

    // C.3: Interactive Login Simulation
    // Inject mock token into localStorage to simulate successful authentication state
    await page.evaluate(() => {
      localStorage.setItem('zimo_auth_token', 'mock-test-jwt-token-2026');
    });

    // Mock the /api/auth/me endpoint in browser context
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
      if (url.includes('/api/auth/me')) {
        req.respond({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            user: {
              id: 'USR-TEST-001',
              email: 'admin@zimogroups.com',
              name: 'Lead Administrator',
              role: 'estate_admin',
            },
          }),
        });
      } else if (url.includes('/api/admin/estate/dashboard-summary')) {
        req.respond({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: {
              properties: {
                total: 8,
                published: 6,
                drafts: 1,
                archived: 1,
                byLocation: { Viluppuram: 4, Panruti: 2, Cuddalore: 2 },
                byLifecycle: { Available: 5, 'Under Negotiation': 2, Sold: 1, Rented: 0, Leased: 0 },
              },
              enquiries: { total: 3, pending: 2 },
            },
          }),
        });
      } else if (url.includes('/api/admin/estate/properties')) {
        req.respond({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: {
              properties: [
                {
                  id: 'EST-PROP-001',
                  title: 'Panruti Commercial Highway Parcel',
                  location: 'Panruti',
                  category: 'Commercial',
                  transactionType: 'Sale',
                  landArea: 3200,
                  areaUnit: 'sq.ft',
                  price: 4800000,
                  priceDisplay: '₹48,00,000',
                  status: 'published',
                  lifecycleStatus: 'Available',
                  mainImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
                  shortDescription: 'Prime road frontage commercial parcel suitable for warehouse.',
                },
              ],
              total: 1,
              page: 1,
              limit: 10,
              totalPages: 1,
            },
          }),
        });
      } else if (url.includes('/api/admin/estate/enquiries')) {
        req.respond({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: [
              {
                id: 'ENQ-2026-001',
                propertyId: 'EST-PROP-001',
                propertyTitle: 'Panruti Commercial Highway Parcel',
                propertyLocation: 'Panruti',
                fullName: 'M. Anand',
                mobileNumber: '9840123456',
                email: 'anand@example.com',
                message: 'Inquiring regarding boundary demarcation.',
                status: 'Received',
                createdAt: new Date().toISOString(),
              },
            ],
          }),
        });
      } else if (url.includes('/api/admin/audit-logs')) {
        req.respond({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: [
              {
                id: 'AUD-001',
                action: 'PROPERTY_CREATED',
                entityType: 'property',
                entityId: 'EST-PROP-001',
                actorEmail: 'admin@zimogroups.com',
                actorRole: 'estate_admin',
                details: 'Created property listing in Panruti.',
                timestamp: new Date().toISOString(),
              },
            ],
          }),
        });
      } else {
        req.continue();
      }
    });

    // Navigate to /admin/estate with authenticated session
    await page.goto(`${clientBase}/admin/estate`, { waitUntil: 'networkidle0' });
    const dashboardTitle = await page.$eval('h1', (el) => el.textContent);
    assert(dashboardTitle.includes('Portfolio Overview'), 'C.3: Authenticated admin lands on Estate Admin Dashboard Overview');

    // Check Navigation Tabs
    const tabs = await page.$$eval('nav[aria-label="Admin Tabs"] button', (els) => els.map((e) => e.textContent));
    assert(tabs.some((t) => t.includes('Property Listings')), 'C.3: Property Listings tab present');
    assert(tabs.some((t) => t.includes('Customer Enquiries')), 'C.3: Customer Enquiries tab present with badge');
    assert(tabs.some((t) => t.includes('Audit Trail')), 'C.3: Audit Trail tab present');

    // C.4: Switch to Property Listings Tab & Check Location Selector in Modal
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('nav[aria-label="Admin Tabs"] button'));
      const propsTab = buttons.find((b) => b.textContent.includes('Property Listings'));
      if (propsTab) propsTab.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    // Open Add New Property Modal
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const addBtn = buttons.find((b) => b.textContent.includes('Add New Property'));
      if (addBtn) addBtn.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    const modalTitle = await page.$eval('#modal-title', (el) => el.textContent);
    assert(modalTitle.includes('Add New Property'), 'C.4: Add Property Modal opens successfully');

    // Verify location dropdown strictly contains ONLY the 3 approved cities
    const locationOptions = await page.$$eval('#prop-location option', (opts) => opts.map((o) => o.value));
    assert(
      locationOptions.length === 3 &&
        locationOptions.includes('Viluppuram') &&
        locationOptions.includes('Panruti') &&
        locationOptions.includes('Cuddalore'),
      'C.4: Modal Location dropdown contains strictly Viluppuram, Panruti, and Cuddalore only'
    );

    // C.5: Responsive Viewports Check (320, 375, 768, 1024, 1366, 1920)
    console.log('\n--- Part D: Responsive Viewports Audit (320px to 1920px) ---');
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

      // Close modal if open
      await page.evaluate(() => {
        const closeBtn = document.querySelector('button[aria-label="Close modal"]');
        if (closeBtn) closeBtn.click();
      });
      await new Promise((r) => setTimeout(r, 200));

      const hasHorizontalScrollbar = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });

      assert(!hasHorizontalScrollbar, `D: Viewport ${vp.width}px (${vp.name}) has no horizontal overflow`);
    }

  } finally {
    await browser.close();
    staticServer.close();
  }

  console.log('\n====================================================');
  console.log(`PHASE 6 TEST RESULTS: ${passCount} Passed, ${failCount} Failed`);
  console.log('====================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase6Tests().catch((err) => {
  console.error('[FATAL TEST ERROR]', err);
  process.exit(1);
});

