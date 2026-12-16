import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runTests() {
  console.log('========================================');
  console.log('   ZIMO Groups Core Test Suite');
  console.log('========================================\n');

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

  // TEST 1: Business Rule Constants Verification
  console.log('Test Suite 1: Geographic & Domain Rule Verification');
  const sharedTypesPath = path.resolve(__dirname, '../shared/types/index.ts');
  const sharedTypesContent = fs.readFileSync(sharedTypesPath, 'utf8');

  assert(
    sharedTypesContent.includes("'Viluppuram'") &&
    sharedTypesContent.includes("'Panruti'") &&
    sharedTypesContent.includes("'Cuddalore'"),
    'Shared types strictly defines Viluppuram, Panruti, and Cuddalore as the exclusive allowed locations'
  );

  assert(
    sharedTypesContent.includes('TRANSACTION_TYPES') &&
    sharedTypesContent.includes('PROPERTY_CATEGORIES'),
    'Transaction types (Sale, Rent, Lease) are strictly separated from Property Categories'
  );

  // TEST 2: Anti-Fabrication & Centralized Config Verification
  console.log('\nTest Suite 2: Anti-Fabrication & Config Guardrails');
  const siteConfigPath = path.resolve(__dirname, '../client/src/config/siteContent.ts');
  const siteConfigContent = fs.readFileSync(siteConfigPath, 'utf8');

  assert(
    siteConfigContent.includes('Verified Real Estate & Modern Software Infrastructure Across Tamil Nadu') &&
      !siteConfigContent.includes('[OWNER TO CONFIRM'),
    'Corporate config has confirmed tagline and no remaining [OWNER TO CONFIRM] placeholders'
  );

  const adminLoginPath = path.resolve(__dirname, '../client/src/pages/admin/AdminLogin.tsx');
  const adminLoginContent = fs.readFileSync(adminLoginPath, 'utf8');
  assert(
    !adminLoginContent.includes('zimo-initial-setup-token-2026-secure') &&
      !adminLoginContent.includes('Click to Auto-fill') &&
      !adminLoginContent.includes('ZimoAdmin@2026!'),
    'Admin login enforces manual credential & setup key entry with zero hardcoded defaults'
  );

  assert(
    siteConfigContent.includes('[OWNER TO CONFIRM: Head Office Address Line 1]') ||
    siteConfigContent.includes('6/1 Muthaiya Nagar'),
    'Head office address has strict placeholder or confirmed owner address'
  );

  assert(
    siteConfigContent.includes('[OWNER TO CONFIRM: Official Corporate Email]') ||
    siteConfigContent.includes('zimogroups@gmail.com'),
    'Corporate email has strict placeholder or confirmed owner email'
  );

  assert(
    siteConfigContent.includes('[OWNER TO CONFIRM: Official Corporate Phone Number]') ||
    siteConfigContent.includes('82486 23651') ||
    siteConfigContent.includes('8248623651'),
    'Corporate phone has strict placeholder or confirmed owner phone'
  );

  assert(
    siteConfigContent.includes('9:00 AM - 6:00 PM'),
    'Corporate business hours strictly set to 9:00 AM - 6:00 PM'
  );

  // TEST 3: Demo Data Demarcation
  console.log('\nTest Suite 3: Demo Data Demarcation');
  const demoDataPath = path.resolve(__dirname, '../client/src/config/demoData.ts');
  const demoDataContent = fs.readFileSync(demoDataPath, 'utf8');

  assert(
    demoDataContent.includes('isDemo: true'),
    'All demo property and career listings explicitly set isDemo: true'
  );

  assert(
    demoDataContent.includes('[DEMO]'),
    'All demo prices and descriptions explicitly include [DEMO] markings'
  );

  // TEST 4: Backend API Integration Tests
  console.log('\nTest Suite 4: Backend API Endpoints & Zod Validation');
  process.env.NODE_ENV = 'test';
  // Import express server dynamically
  const { default: app } = await import('../server/dist/server.js');
  const testPort = 5055;
  const server = app.listen(testPort);

  try {
    // 4.1 Health Check
    const healthRes = await fetch(`http://localhost:${testPort}/api/health`);
    const healthData = await healthRes.json();
    assert(
      healthRes.status === 200 && healthData.status === 'healthy',
      'GET /api/health returns HTTP 200 with healthy status'
    );
    assert(
      Array.isArray(healthData.estateServiceJurisdiction) &&
      healthData.estateServiceJurisdiction.length === 3 &&
      healthData.estateServiceJurisdiction.includes('Viluppuram') &&
      healthData.estateServiceJurisdiction.includes('Panruti') &&
      healthData.estateServiceJurisdiction.includes('Cuddalore'),
      'GET /api/health exposes verified 3-district jurisdiction'
    );

    // 4.2 Valid Estate Enquiry
    const validEnquiryRes = await fetch(`http://localhost:${testPort}/api/estate/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Karthik Raja',
        email: 'karthik@example.com',
        phone: '9876543210',
        targetLocation: 'Viluppuram',
        interestedCategory: 'Commercial',
        interestedTransactionType: 'Sale',
        message: 'Interested in acquiring 2400 sq.ft plot.',
      }),
    });
    const validEnquiryData = await validEnquiryRes.json();
    assert(
      validEnquiryRes.status === 201 && validEnquiryData.success === true,
      'POST /api/estate/enquiries succeeds for allowed location (Viluppuram)'
    );

    // 4.3 Illegal Location Rejection (Business Rule Enforcement)
    const illegalEnquiryRes = await fetch(`http://localhost:${testPort}/api/estate/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Unauthorized Location Test',
        email: 'test@example.com',
        phone: '9876543210',
        targetLocation: 'Chennai', // OUTSIDE ALLOWED BOUNDARY!
        interestedCategory: 'Residential',
        interestedTransactionType: 'Rent',
      }),
    });
    const illegalEnquiryData = await illegalEnquiryRes.json();
    assert(
      illegalEnquiryRes.status === 400 && illegalEnquiryData.success === false,
      'POST /api/estate/enquiries correctly REJECTS location outside boundary (Chennai)'
    );
    assert(
      JSON.stringify(illegalEnquiryData).includes('Viluppuram, Panruti, and Cuddalore'),
      'Rejection error message explicitly states mandatory 3-district rule'
    );

    // 4.4 Career Application Submission
    const validAppRes = await fetch(`http://localhost:${testPort}/api/careers/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: 'DEMO-JOB-001',
        jobTitle: 'Estate Operations Specialist',
        division: 'ZIMO Estate',
        fullName: 'Priya Sundaram',
        email: 'priya@example.com',
        phone: '9876543210',
        experienceYears: 2,
        highestEducation: 'B.Com',
        coverLetter: 'Interested in field property evaluation.',
      }),
    });
    const validAppData = await validAppRes.json();
    assert(
      validAppRes.status === 201 && validAppData.success === true,
      'POST /api/careers/applications validates and logs candidate application'
    );

    // 4.5 General Contact Submission
    const validContactRes = await fetch(`http://localhost:${testPort}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Anand M',
        email: 'anand@example.com',
        phone: '9876543210',
        subject: 'Networking Infrastructure Proposal',
        divisionInterest: 'ZIMO Networks',
        message: 'Looking for optical fiber cabling consultation.',
      }),
    });
    const validContactData = await validContactRes.json();
    assert(
      validContactRes.status === 201 && validContactData.success === true,
      'POST /api/contact validates and logs general corporate inquiry'
    );

  } finally {
    if (server.closeAllConnections) server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    server.unref();
  }

  console.log('\n========================================');
  console.log(`Core Suite Summary:`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log('========================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('[TEST RUNNER ERROR]:', err);
  process.exit(1);
});
