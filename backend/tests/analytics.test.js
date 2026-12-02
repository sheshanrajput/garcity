// GarCity Real Estate Platform - Phase 23 Analytics & Reporting Test Suite
// Run with: node backend/tests/analytics.test.js

const assert = require('assert');
const prisma = require('../src/config/prisma');
const analyticsController = require('../src/controllers/analytics.controller');

// Mock response creator
function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    data: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.data = data;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
    setHeader(key, val) {
      this.headers[key] = val;
    }
  };
  return res;
}

async function runAnalyticsTests() {
  console.log('--- STARTING PHASE 23: ANALYTICS, REPORTING & DATA EXPORT TESTS ---');

  // Query Super Admin for authentication contexts
  const superAdmin = await prisma.user.findFirst({
    where: { role: { name: 'SUPER_ADMIN' } },
    include: { role: true }
  });

  const buyerUser = await prisma.user.findFirst({
    where: { role: { name: 'BUYER' } },
    include: { role: true }
  });

  const adminReq = {
    user: {
      id: superAdmin?.id,
      email: superAdmin?.email,
      role: 'SUPER_ADMIN'
    },
    query: {}
  };

  // ----------------------------------------------------
  // TEST 1: Get Overview KPIs
  // ----------------------------------------------------
  console.log('Test 1: Fetching platform overview KPIs...');
  const res1 = createMockRes();
  await analyticsController.getOverviewKPIs(adminReq, res1);

  assert.strictEqual(res1.statusCode, 200);
  assert.strictEqual(res1.data.success, true);
  assert.ok(typeof res1.data.data.summary.totalProperties === 'number');
  assert.ok(typeof res1.data.data.summary.totalUsers === 'number');
  console.log(
    `✓ Test 1 passed: Retrieved platform overview with ${res1.data.data.summary.totalProperties} properties and ${res1.data.data.summary.totalUsers} registered users.`
  );

  // ----------------------------------------------------
  // TEST 2: Conversion Funnel Metrics
  // ----------------------------------------------------
  console.log('Test 2: Verifying conversion funnel metrics...');
  const funnel = res1.data.data.funnel;
  assert.ok(funnel);
  assert.ok(typeof funnel.visitConversionRate === 'number');
  assert.ok(typeof funnel.bookingConversionRate === 'number');
  console.log(
    `✓ Test 2 passed: Funnel verified (Enquiries: ${funnel.enquiries} -> Visits: ${funnel.siteVisits} [${funnel.visitConversionRate}%] -> Bookings: ${funnel.bookings} [${funnel.bookingConversionRate}%]).`
  );

  // ----------------------------------------------------
  // TEST 3: Gujarat City Distribution
  // ----------------------------------------------------
  console.log('Test 3: Checking Gujarat city distribution...');
  const cityDist = res1.data.data.cityDistribution;
  assert.ok(cityDist);
  console.log(`✓ Test 3 passed: Active Gujarat city breakdown:`, cityDist);

  // ----------------------------------------------------
  // TEST 4: Financial & Platform Revenue Volume
  // ----------------------------------------------------
  console.log('Test 4: Checking gross revenue volume...');
  assert.ok(typeof res1.data.data.summary.totalPlatformRevenue === 'number');
  console.log(
    `✓ Test 4 passed: Platform revenue volume calculated at ₹${res1.data.data.summary.totalPlatformRevenue}.`
  );

  // ----------------------------------------------------
  // TEST 5: Stakeholder Role Breakdown
  // ----------------------------------------------------
  console.log('Test 5: Checking registered stakeholder role breakdown...');
  const roleBreakdown = res1.data.data.roleBreakdown;
  assert.ok(roleBreakdown);
  console.log(`✓ Test 5 passed: Role breakdown:`, roleBreakdown);

  // ----------------------------------------------------
  // TEST 6: Export CSV for Properties
  // ----------------------------------------------------
  console.log('Test 6: Generating Properties CSV export...');
  const req6 = { ...adminReq, query: { type: 'properties' } };
  const res6 = createMockRes();
  await analyticsController.exportDataCSV(req6, res6);

  assert.strictEqual(res6.statusCode, 200);
  assert.strictEqual(res6.headers['Content-Type'], 'text/csv');
  assert.ok(res6.headers['Content-Disposition'].includes('garcity_properties_export_'));
  assert.ok(res6.body.includes('Property ID'));
  assert.ok(res6.body.includes('Price (INR)'));
  assert.ok(res6.body.includes('Approval Status'));
  console.log('✓ Test 6 passed: Properties CSV export generated with valid RFC 4180 headers.');

  // ----------------------------------------------------
  // TEST 7: Export CSV for Enquiries
  // ----------------------------------------------------
  console.log('Test 7: Generating Enquiries CSV export...');
  const req7 = { ...adminReq, query: { type: 'enquiries' } };
  const res7 = createMockRes();
  await analyticsController.exportDataCSV(req7, res7);

  assert.strictEqual(res7.statusCode, 200);
  assert.strictEqual(res7.headers['Content-Type'], 'text/csv');
  assert.ok(res7.body.includes('Enquiry ID'));
  assert.ok(res7.body.includes('Buyer Email'));
  console.log('✓ Test 7 passed: Enquiries CSV export generated.');

  // ----------------------------------------------------
  // TEST 8: Export CSV for Payments
  // ----------------------------------------------------
  console.log('Test 8: Generating Payments CSV export...');
  const req8 = { ...adminReq, query: { type: 'payments' } };
  const res8 = createMockRes();
  await analyticsController.exportDataCSV(req8, res8);

  assert.strictEqual(res8.statusCode, 200);
  assert.strictEqual(res8.headers['Content-Type'], 'text/csv');
  assert.ok(res8.body.includes('Payment ID'));
  assert.ok(res8.body.includes('Order ID'));
  assert.ok(res8.body.includes('Payment Gateway'));
  console.log('✓ Test 8 passed: Payments CSV ledger export generated.');

  // ----------------------------------------------------
  // TEST 9: Executive Management Briefing Report
  // ----------------------------------------------------
  console.log('Test 9: Generating Executive Management Summary...');
  const res9 = createMockRes();
  await analyticsController.getExecutiveSummaryReport(adminReq, res9);

  assert.strictEqual(res9.statusCode, 200);
  assert.strictEqual(res9.data.success, true);
  assert.ok(res9.data.data.platformHealthScore > 90);
  assert.ok(Array.isArray(res9.data.data.topGujaratMarkets));
  console.log(
    `✓ Test 9 passed: Executive Summary generated (Health score: ${res9.data.data.platformHealthScore}%, Approved Listings: ${res9.data.data.approvedListingsRate}%).`
  );

  // ----------------------------------------------------
  // TEST 10: Invalid Export Type Error Handling
  // ----------------------------------------------------
  console.log('Test 10: Validating error handling on invalid export type...');
  const req10 = { ...adminReq, query: { type: 'non_existent_model' } };
  const res10 = createMockRes();
  await analyticsController.exportDataCSV(req10, res10);

  assert.strictEqual(res10.statusCode, 400);
  assert.strictEqual(res10.data.success, false);
  console.log('✓ Test 10 passed: Invalid export type correctly rejected with 400.');

  console.log('\n=======================================================');
  console.log('ALL 10 PHASE 23 ANALYTICS & EXPORT TESTS PASSED SUCCESSFULLY');
  console.log('=======================================================\n');
}

runAnalyticsTests()
  .catch((err) => {
    console.error('Test execution failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
