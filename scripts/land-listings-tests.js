/**
 * ZIMO ESTATE - RESIDENTIAL LAND LISTINGS IMPLEMENTATION TEST SUITE
 * 
 * Verifies all 14 core requirements:
 * 1. Available plots appear in public listings.
 * 2. Sold plots (pen-circled on layout) never appear publicly.
 * 3. Pending Verification plots never appear publicly.
 * 4. Admin can add a new plot.
 * 5. Admin can update plot details.
 * 6. Admin can change a plot from Available to Sold.
 * 7. Sold plots disappear from public listings immediately upon status change.
 * 8. Search does not expose sold plots even if visitor searches by plot number.
 * 9. Duplicate plot entries within the same layout are prevented (HTTP 400).
 * 10. Property enquiries are stored and retrieved correctly.
 * 11. Inquiries on Sold plots are strictly rejected (HTTP 400).
 * 12. Unauthorized users cannot access admin land endpoints (HTTP 401/403).
 * 13. Dashboard analytics return correct KPIs, layout summaries, and area distribution.
 * 14. Existing ZIMO Groups features and boundary rules remain intact.
 */

process.env.NODE_ENV = 'test';

import http from 'http';
import app from '../server/dist/server.js';
import { landStore } from '../server/dist/data/landStore.js';
import { signAuthToken } from '../server/dist/middleware/authMiddleware.js';

function generateToken(user) {
  return signAuthToken(user);
}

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

async function request(baseUrl, path, options = {}) {
  const url = `${baseUrl}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runLandTests() {
  console.log('\n===============================================================');
  console.log('   ZIMO ESTATE - AVAILABLE LAND LISTINGS VERIFICATION SUITE');
  console.log('===============================================================\n');

  const testPort = 5089;
  const server = app.listen(testPort);
  const baseUrl = `http://localhost:${testPort}`;

  // Generate test admin token (Super Admin role)
  const adminToken = generateToken({
    id: 'ADMIN-TEST-001',
    email: 'admin@zimogroups.com',
    role: 'superadmin',
  });

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Available plots appear on the public website
    // -------------------------------------------------------------------------
    console.log('[SCENARIO 1] Available plots appear on public website:');
    const pubRes = await request(baseUrl, '/api/estate/land-plots');
    assert(pubRes.status === 200, 'Public GET /api/estate/land-plots returns HTTP 200');
    assert(pubRes.data.success === true, 'Response success is true');
    assert(Array.isArray(pubRes.data.data.plots), 'Response contains plots array');
    assert(pubRes.data.data.plots.length > 0, `Returned ${pubRes.data.data.plots.length} available plots`);
    
    // Check that every single returned plot is 'Available'
    const nonAvailable = pubRes.data.data.plots.filter(p => p.availabilityStatus !== 'Available');
    assert(nonAvailable.length === 0, 'Every publicly listed plot has status === "Available"');

    // -------------------------------------------------------------------------
    // TEST 2 & 3: Sold & Pending plots NEVER appear publicly
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 2 & 3] Sold and Pending Verification plots excluded from public view:');
    const senthoorGardenPublic = pubRes.data.data.plots.filter(p => p.layoutName === 'Senthoor Garden');
    // We know Plot 1 in Senthoor Garden is pen-circled sold
    const hasSoldPlot1 = senthoorGardenPublic.some(p => p.plotNumber === '1');
    assert(!hasSoldPlot1, 'Senthoor Garden Plot #1 (pen-circled SOLD) is not present in public listing');

    // Attempt direct access by ID to a sold plot
    const directSoldRes = await request(baseUrl, '/api/estate/land-plots/LND-SG-001');
    assert(directSoldRes.status === 404, 'Direct GET /api/estate/land-plots/LND-SG-001 for SOLD plot returns HTTP 404');

    // Attempt direct access by ID to a pending plot (Plot 13 is pending)
    const directPendingRes = await request(baseUrl, '/api/estate/land-plots/LND-SG-013');
    assert(directPendingRes.status === 404, 'Direct GET for PENDING VERIFICATION plot returns HTTP 404');

    // -------------------------------------------------------------------------
    // TEST 4: Admin can add a new plot
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 4] Admin can add a new plot:');
    const newPlotData = {
      layoutName: 'Senthoor Garden',
      plotNumber: '999',
      totalAreaSqFt: 1850,
      plotLength: '50 ft',
      plotWidth: '37 ft',
      facingDirection: 'East',
      roadAccess: '30 ft Tar Road',
      surveyNumber: '63/2A2',
      fullAddress: 'Plot No. 999, Senthoor Garden, Mayilam Road, Tindivanam Taluk, Viluppuram District - 604304',
      village: 'Mayilam',
      taluk: 'Tindivanam',
      district: 'Viluppuram',
      state: 'Tamil Nadu',
      pinCode: '604304',
      propertyDescription: 'Test plot created by automated suite',
      availabilityStatus: 'Available',
    };

    const createRes = await request(baseUrl, '/api/admin/estate/land-plots', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: newPlotData,
    });

    assert(createRes.status === 201, 'POST /api/admin/estate/land-plots returns HTTP 201');
    assert(createRes.data.success === true, 'Create response indicates success');
    const createdPlot = createRes.data.data;
    assert(createdPlot && createdPlot.plotNumber === '999', 'Created plot has correct plot number');

    // -------------------------------------------------------------------------
    // TEST 5: Admin can update plot details
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 5] Admin can update plot details:');
    const updateRes = await request(baseUrl, `/api/admin/estate/land-plots/${createdPlot.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        price: 1500000,
        facingDirection: 'North-East',
      },
    });

    assert(updateRes.status === 200, 'PUT /api/admin/estate/land-plots/:id returns HTTP 200');
    assert(updateRes.data.data.price === 1500000, 'Plot price updated correctly to 1,500,000');
    assert(updateRes.data.data.facingDirection === 'North-East', 'Facing direction updated to North-East');

    // -------------------------------------------------------------------------
    // TEST 6 & 7: Admin marks plot as Sold -> immediately disappears publicly
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 6 & 7] Status change to Sold immediately hides plot from public website:');
    // Check plot is visible publicly right now
    const beforePublicCheck = await request(baseUrl, `/api/estate/land-plots/${createdPlot.id}`);
    assert(beforePublicCheck.status === 200, 'Newly created plot is initially visible publicly');

    // Change status to Sold
    const statusChangeRes = await request(baseUrl, `/api/admin/estate/land-plots/${createdPlot.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { status: 'Sold', verificationNotes: 'Marked as sold via pen circle verification' },
    });
    assert(statusChangeRes.status === 200, 'PATCH /status returns HTTP 200');
    assert(statusChangeRes.data.data.availabilityStatus === 'Sold', 'Plot status is now Sold');

    // Immediately verify it disappeared from public website
    const afterPublicCheck = await request(baseUrl, `/api/estate/land-plots/${createdPlot.id}`);
    assert(afterPublicCheck.status === 404, 'Plot immediately returns 404 on public route after being marked Sold');

    const publicListAfterSold = await request(baseUrl, `/api/estate/land-plots?search=999`);
    const foundInSearch = publicListAfterSold.data.data?.plots?.some(p => p.id === createdPlot.id);
    assert(!foundInSearch, 'Plot #999 is completely absent from public search results');

    // -------------------------------------------------------------------------
    // TEST 8: Search does not expose sold plots even if searched by plot number
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 8] Public search does not expose sold plots:');
    // Search for "1" which is sold in Senthoor Garden
    const searchRes = await request(baseUrl, '/api/estate/land-plots?layoutName=Senthoor+Garden&search=1');
    assert(searchRes.status === 200, 'Search returns HTTP 200');
    const returnedSold1 = searchRes.data.data.plots.some(p => p.plotNumber === '1');
    assert(!returnedSold1, 'Searching for Plot "1" does NOT return Sold Plot 1');

    // -------------------------------------------------------------------------
    // TEST 9: Duplicate plot entries prevented within the same layout
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 9] Duplicate plot numbers in same layout are prevented:');
    const dupRes = await request(baseUrl, '/api/admin/estate/land-plots', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        layoutName: 'Senthoor Garden',
        plotNumber: '999', // already exists
        totalAreaSqFt: 1400,
        fullAddress: 'Duplicate plot address in Senthoor Garden',
        village: 'Mayilam',
        taluk: 'Tindivanam',
        district: 'Viluppuram',
        state: 'Tamil Nadu',
        pinCode: '604304',
        propertyDescription: 'Valid property description for duplicate test',
      },
    });
    assert(dupRes.status === 400, 'Attempting to create duplicate plot number returns HTTP 400');
    assert(
      dupRes.data.error && dupRes.data.error.toLowerCase().includes('already exists'),
      'Error message clearly specifies duplicate plot error'
    );

    // -------------------------------------------------------------------------
    // TEST 10: Property enquiries stored correctly
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 10] Customer enquiry registration:');
    // Pick an available plot
    const availablePlot = pubRes.data.data.plots[0];
    const enquiryData = {
      fullName: 'R. Srinivasan',
      mobileNumber: '9840123456',
      email: 'srinivasan@example.com',
      interestedLayout: availablePlot.layoutName,
      interestedPlotNumber: availablePlot.plotNumber,
      plotId: availablePlot.id,
      message: 'Interested in booking site inspection this weekend.',
      consent: true,
    };

    const enqRes = await request(baseUrl, '/api/estate/land-enquiries', {
      method: 'POST',
      body: enquiryData,
    });
    assert(enqRes.status === 201, 'POST /api/estate/land-enquiries returns HTTP 201');
    assert(enqRes.data.success === true, 'Enquiry submission success is true');
    assert(enqRes.data.enquiryId && enqRes.data.enquiryId.startsWith('LND-ENQ-'), 'Reference ID generated with prefix LND-ENQ-');

    // Check enquiry appears in admin dashboard
    const adminEnqRes = await request(baseUrl, '/api/admin/estate/land-enquiries', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(adminEnqRes.status === 200, 'Admin can view enquiries list');
    const foundEnquiry = adminEnqRes.data.data.some(e => e.id === enqRes.data.enquiryId);
    assert(foundEnquiry, 'Submitted enquiry is properly recorded and visible in admin list');

    // -------------------------------------------------------------------------
    // TEST 11: Inquiries on SOLD plots are strictly rejected
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 11] Direct enquiry on SOLD plot is strictly rejected:');
    const soldEnqRes = await request(baseUrl, '/api/estate/land-enquiries', {
      method: 'POST',
      body: {
        fullName: 'Test Buyer',
        mobileNumber: '9876543210',
        email: 'buyer@example.com',
        interestedLayout: 'Senthoor Garden',
        interestedPlotNumber: '1', // Sold plot!
        plotId: 'LND-SG-001',
        consent: true,
      },
    });
    assert(soldEnqRes.status === 400, 'Direct enquiry on SOLD plot returns HTTP 400 Bad Request');
    assert(
      soldEnqRes.data.error &&
        (soldEnqRes.data.error.toLowerCase().includes('sold') ||
          soldEnqRes.data.error.toLowerCase().includes('unavailable')),
      'Rejection message warns plot is sold/unavailable'
    );

    // -------------------------------------------------------------------------
    // TEST 12: Unauthorized users cannot access admin endpoints
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 12] Unauthorized access protection:');
    const noAuthRes = await request(baseUrl, '/api/admin/estate/land-plots');
    assert(noAuthRes.status === 401, 'GET /api/admin/estate/land-plots without token returns HTTP 401');

    const badRoleToken = generateToken({
      id: 'USER-002',
      email: 'viewer@example.com',
      role: 'hr_viewer', // Not estate admin
    });
    const forbiddenRes = await request(baseUrl, '/api/admin/estate/land-plots', {
      headers: { Authorization: `Bearer ${badRoleToken}` },
    });
    assert(forbiddenRes.status === 403, 'GET /api/admin/estate/land-plots with wrong role returns HTTP 403 Forbidden');

    // -------------------------------------------------------------------------
    // TEST 13: Dashboard analytics KPIs & distribution
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 13] Dashboard analytics data accuracy:');
    const analyticsRes = await request(baseUrl, '/api/admin/estate/land-analytics', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(analyticsRes.status === 200, 'GET /api/admin/estate/land-analytics returns HTTP 200');
    const analytics = analyticsRes.data.data;
    assert(analytics.kpis.totalPlots > 150, `KPI Total Plots is ${analytics.kpis.totalPlots}`);
    assert(analytics.kpis.availablePlots > 0, `KPI Available Plots is ${analytics.kpis.availablePlots}`);
    assert(analytics.kpis.soldPlots > 0, `KPI Sold Plots is ${analytics.kpis.soldPlots}`);
    assert(Array.isArray(analytics.layoutSummary), 'Layout summary is an array');
    assert(analytics.layoutSummary.length === 3, 'Layout summary covers all 3 layouts');
    assert(Array.isArray(analytics.areaDistribution), 'Area distribution is returned');

    // Clean up created test plot #999
    await request(baseUrl, `/api/admin/estate/land-plots/${createdPlot.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    // -------------------------------------------------------------------------
    // TEST 14: Existing ZIMO Groups features continue working
    // -------------------------------------------------------------------------
    console.log('\n[SCENARIO 14] Existing features and boundary verification:');
    const generalPropsRes = await request(baseUrl, '/api/properties');
    assert(generalPropsRes.status === 200, 'Commercial property catalog /api/properties continues working');
    const commercialList = generalPropsRes.data.data?.properties || generalPropsRes.data.properties;
    assert(Array.isArray(commercialList) && commercialList.length > 0, 'Commercial properties returned');

    const boundaryRes = await request(baseUrl, '/api/properties?location=Chennai');
    assert(boundaryRes.status === 400, 'Restricted location outside 3 approved hubs continues to be rejected with 400');

    console.log('\n---------------------------------------------------------------');
    console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
    console.log('---------------------------------------------------------------\n');

    server.close(() => {
      process.exit(failed > 0 ? 1 : 0);
    });
  } catch (err) {
    console.error('Test execution exception:', err);
    if (server) server.close();
    process.exit(1);
  }
}

runLandTests();
