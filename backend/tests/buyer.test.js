const assert = require('assert');
const prisma = require('../src/config/prisma');
const buyerController = require('../src/controllers/buyer.controller');
const { requireRoles } = require('../src/middlewares/rbac.middleware');
const { ROLES } = require('../src/config/roles');

function createMockRes() {
  let statusCode = 200;
  let responseData = null;
  return {
    status: (code) => {
      statusCode = code;
      return {
        json: (data) => {
          responseData = data;
        },
      };
    },
    getStatusCode: () => statusCode,
    getResponseData: () => responseData,
  };
}

async function runBuyerTests() {
  console.log('--- STARTING BUYER DASHBOARD & OPERATIONS TESTS ---');

  // Test 1: Role protection
  console.log('Test 1: Role protection on buyer routes...');
  const reqSeller = { user: { id: 'seller-id' }, userRole: ROLES.SELLER };
  const resSeller = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.BUYER, ROLES.SUPER_ADMIN)(reqSeller, resSeller, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Seller must be blocked from buyer routes');
  assert.strictEqual(resSeller.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Find a buyer from seed
  const buyerUser = await prisma.user.findFirst({
    where: { role: { name: 'BUYER' } },
  });
  assert.ok(buyerUser, 'Seed buyer must exist');

  // Find an active property from seed
  const property = await prisma.property.findFirst({
    where: { approvalStatus: 'APPROVED', isAvailable: true },
  });
  assert.ok(property, 'Seed property must exist');

  // Test 2: Dashboard Summary
  console.log('Test 2: Retrieve buyer dashboard summary...');
  const reqSummary = { userId: buyerUser.id };
  const resSummary = createMockRes();
  await buyerController.getDashboardSummary(reqSummary, resSummary);
  assert.strictEqual(resSummary.getStatusCode(), 200);
  const summaryData = resSummary.getResponseData();
  assert.strictEqual(summaryData.success, true);
  assert.ok(summaryData.data.metrics, 'Metrics object must be present');
  assert.ok(typeof summaryData.data.metrics.shortlists === 'number');
  assert.ok(typeof summaryData.data.metrics.enquiries === 'number');
  console.log('✓ Test 2 passed.');

  // Test 3: Toggle Shortlist
  console.log('Test 3: Toggle property shortlist...');
  const reqShortlist = {
    userId: buyerUser.id,
    params: { propertyId: property.id },
  };
  const resShortlist = createMockRes();
  await buyerController.toggleShortlist(reqShortlist, resShortlist);
  assert.ok([200, 201].includes(resShortlist.getStatusCode()));
  const toggleData = resShortlist.getResponseData();
  assert.strictEqual(toggleData.success, true);
  assert.ok(typeof toggleData.isShortlisted === 'boolean');
  console.log('✓ Test 3 passed (Shortlist toggled to: ' + toggleData.isShortlisted + ').');

  // Test 4: Get Shortlists
  console.log('Test 4: Get buyer shortlists...');
  const reqGetShortlists = { userId: buyerUser.id };
  const resGetShortlists = createMockRes();
  await buyerController.getShortlists(reqGetShortlists, resGetShortlists);
  assert.strictEqual(resGetShortlists.getStatusCode(), 200);
  assert.strictEqual(resGetShortlists.getResponseData().success, true);
  assert.ok(Array.isArray(resGetShortlists.getResponseData().data));
  console.log('✓ Test 4 passed.');

  // Test 5: Enquiry Validation & Submission
  console.log('Test 5: Enquiry creation validation...');
  const reqBadEnquiry = {
    userId: buyerUser.id,
    body: { message: 'hi' }, // Too short
  };
  const resBadEnquiry = createMockRes();
  await buyerController.createEnquiry(reqBadEnquiry, resBadEnquiry);
  assert.strictEqual(resBadEnquiry.getStatusCode(), 400);

  const reqGoodEnquiry = {
    userId: buyerUser.id,
    body: {
      propertyId: property.id,
      subject: 'Schedule an inspection',
      message: 'Hello, I am interested in visiting this property upcoming weekend.',
    },
  };
  const resGoodEnquiry = createMockRes();
  await buyerController.createEnquiry(reqGoodEnquiry, resGoodEnquiry);
  assert.strictEqual(resGoodEnquiry.getStatusCode(), 201);
  assert.strictEqual(resGoodEnquiry.getResponseData().success, true);
  console.log('✓ Test 5 passed.');

  // Test 6: Site Visit Request
  console.log('Test 6: Site visit request validation & submission...');
  const reqBadVisit = {
    userId: buyerUser.id,
    body: {}, // Missing fields
  };
  const resBadVisit = createMockRes();
  await buyerController.requestSiteVisit(reqBadVisit, resBadVisit);
  assert.strictEqual(resBadVisit.getStatusCode(), 400);

  const reqGoodVisit = {
    userId: buyerUser.id,
    body: {
      propertyId: property.id,
      visitDate: new Date(Date.now() + 86400000 * 3).toISOString(),
      timeSlot: '11:00 AM - 12:00 PM',
      remarks: 'Automated test site visit request',
    },
  };
  const resGoodVisit = createMockRes();
  await buyerController.requestSiteVisit(reqGoodVisit, resGoodVisit);
  assert.strictEqual(resGoodVisit.getStatusCode(), 201);
  assert.strictEqual(resGoodVisit.getResponseData().success, true);
  console.log('✓ Test 6 passed.');

  // Test 7: Get Consultations
  console.log('Test 7: Get legal consultations...');
  const reqConsultations = { userId: buyerUser.id };
  const resConsultations = createMockRes();
  await buyerController.getConsultations(reqConsultations, resConsultations);
  assert.strictEqual(resConsultations.getStatusCode(), 200);
  assert.strictEqual(resConsultations.getResponseData().success, true);
  assert.ok(Array.isArray(resConsultations.getResponseData().data));
  console.log('✓ Test 7 passed.');

  console.log('\n--- ALL BUYER DASHBOARD & OPERATIONS TESTS PASSED SUCCESSFULLY ---');
  await prisma.$disconnect();
}

runBuyerTests().catch((err) => {
  console.error('Test execution failed:', err);
  prisma.$disconnect();
  process.exit(1);
});
