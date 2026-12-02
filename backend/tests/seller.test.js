const assert = require('assert');
const prisma = require('../src/config/prisma');
const sellerController = require('../src/controllers/seller.controller');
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

async function runSellerTests() {
  console.log('--- STARTING SELLER DASHBOARD & OPERATIONS TESTS ---');

  // Test 1: Role protection
  console.log('Test 1: Role protection on seller routes...');
  const reqBuyer = { user: { id: 'buyer-id' }, userRole: ROLES.BUYER };
  const resBuyer = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.SELLER, ROLES.SUPER_ADMIN)(reqBuyer, resBuyer, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Buyer must be blocked from seller routes');
  assert.strictEqual(resBuyer.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Find a seller from seed
  const sellerUser = await prisma.user.findFirst({
    where: { role: { name: 'SELLER' } },
  });
  assert.ok(sellerUser, 'Seed seller must exist');

  // Find or verify a property belonging to this seller
  let sellerProperty = await prisma.property.findFirst({
    where: { sellerId: sellerUser.id },
  });

  if (!sellerProperty) {
    // If not assigned, assign first property to this seller for testing
    const anyProp = await prisma.property.findFirst();
    assert.ok(anyProp, 'At least one property must exist');
    sellerProperty = await prisma.property.update({
      where: { id: anyProp.id },
      data: { sellerId: sellerUser.id },
    });
  }
  assert.ok(sellerProperty, 'Seller property must exist');

  // Test 2: Dashboard Summary
  console.log('Test 2: Retrieve seller dashboard summary...');
  const reqSummary = { userId: sellerUser.id };
  const resSummary = createMockRes();
  await sellerController.getDashboardSummary(reqSummary, resSummary);
  assert.strictEqual(resSummary.getStatusCode(), 200);
  const summaryData = resSummary.getResponseData();
  assert.strictEqual(summaryData.success, true);
  assert.ok(summaryData.data.metrics, 'Metrics object must be present');
  assert.ok(typeof summaryData.data.metrics.totalProperties === 'number');
  assert.ok(typeof summaryData.data.metrics.approvedProperties === 'number');
  console.log('✓ Test 2 passed.');

  // Test 3: Get Seller Properties
  console.log('Test 3: Get seller properties list...');
  const reqProps = { userId: sellerUser.id, query: {} };
  const resProps = createMockRes();
  await sellerController.getSellerProperties(reqProps, resProps);
  assert.strictEqual(resProps.getStatusCode(), 200);
  assert.strictEqual(resProps.getResponseData().success, true);
  assert.ok(Array.isArray(resProps.getResponseData().data));
  assert.ok(resProps.getResponseData().data.length > 0, 'Should have at least 1 property');
  console.log('✓ Test 3 passed.');

  // Test 4: Get Single Property By ID
  console.log('Test 4: Get single property by ID...');
  const reqSingle = { userId: sellerUser.id, params: { id: sellerProperty.id } };
  const resSingle = createMockRes();
  await sellerController.getSellerPropertyById(reqSingle, resSingle);
  assert.strictEqual(resSingle.getStatusCode(), 200);
  assert.strictEqual(resSingle.getResponseData().data.id, sellerProperty.id);
  console.log('✓ Test 4 passed.');

  // Test 5: Update Property Details
  console.log('Test 5: Update seller property details...');
  const reqUpdate = {
    userId: sellerUser.id,
    params: { id: sellerProperty.id },
    body: {
      description: 'Updated luxury description for seller verification test.',
      price: 19500000,
    },
  };
  const resUpdate = createMockRes();
  await sellerController.updateSellerProperty(reqUpdate, resUpdate);
  assert.strictEqual(resUpdate.getStatusCode(), 200);
  assert.strictEqual(resUpdate.getResponseData().success, true);
  console.log('✓ Test 5 passed.');

  // Test 6: Toggle Availability
  console.log('Test 6: Toggle property availability...');
  const initialAvailable = sellerProperty.isAvailable;
  const reqToggle = {
    userId: sellerUser.id,
    params: { id: sellerProperty.id },
  };
  const resToggle = createMockRes();
  await sellerController.togglePropertyAvailability(reqToggle, resToggle);
  assert.strictEqual(resToggle.getStatusCode(), 200);
  const toggledData = resToggle.getResponseData().data;
  assert.strictEqual(toggledData.isAvailable, !initialAvailable);
  // Toggle back to original
  await sellerController.togglePropertyAvailability(reqToggle, createMockRes());
  console.log('✓ Test 6 passed.');

  // Test 7: Enquiries Management
  console.log('Test 7: Retrieve and update seller enquiries...');
  // Ensure an enquiry exists for this property
  let enquiry = await prisma.enquiry.findFirst({
    where: { propertyId: sellerProperty.id },
  });
  if (!enquiry) {
    const buyer = await prisma.user.findFirst({ where: { role: { name: 'BUYER' } } });
    enquiry = await prisma.enquiry.create({
      data: {
        buyerId: buyer.id,
        propertyId: sellerProperty.id,
        subject: 'Interest in luxury apartment',
        message: 'Can I get a brochure and floor plans?',
        status: 'NEW',
      },
    });
  }

  const reqEnquiries = { userId: sellerUser.id };
  const resEnquiries = createMockRes();
  await sellerController.getSellerEnquiries(reqEnquiries, resEnquiries);
  assert.strictEqual(resEnquiries.getStatusCode(), 200);
  assert.ok(Array.isArray(resEnquiries.getResponseData().data));

  // Update enquiry status
  const reqUpdateEnquiry = {
    userId: sellerUser.id,
    params: { id: enquiry.id },
    body: { status: 'CONTACTED', internalNotes: 'Called buyer on phone.' },
  };
  const resUpdateEnquiry = createMockRes();
  await sellerController.updateEnquiryStatus(reqUpdateEnquiry, resUpdateEnquiry);
  assert.strictEqual(resUpdateEnquiry.getStatusCode(), 200);
  assert.strictEqual(resUpdateEnquiry.getResponseData().data.status, 'CONTACTED');
  console.log('✓ Test 7 passed.');

  // Test 8: Site Visits Management
  console.log('Test 8: Retrieve and update site visit requests...');
  let siteVisit = await prisma.siteVisit.findFirst({
    where: { propertyId: sellerProperty.id },
  });
  if (!siteVisit) {
    const buyer = await prisma.user.findFirst({ where: { role: { name: 'BUYER' } } });
    siteVisit = await prisma.siteVisit.create({
      data: {
        buyerId: buyer.id,
        propertyId: sellerProperty.id,
        hostUserId: sellerUser.id,
        visitDate: new Date(Date.now() + 86400000 * 3),
        timeSlot: '10:00 AM - 11:00 AM',
        status: 'REQUESTED',
        remarks: 'Test inspection',
      },
    });
  }

  const reqVisits = { userId: sellerUser.id };
  const resVisits = createMockRes();
  await sellerController.getSellerSiteVisits(reqVisits, resVisits);
  assert.strictEqual(resVisits.getStatusCode(), 200);
  assert.ok(Array.isArray(resVisits.getResponseData().data));

  // Accept site visit
  const reqUpdateVisit = {
    userId: sellerUser.id,
    params: { id: siteVisit.id },
    body: { status: 'ACCEPTED', remarks: 'Confirmed. Host will be at the gate.' },
  };
  const resUpdateVisit = createMockRes();
  await sellerController.updateSiteVisitStatus(reqUpdateVisit, resUpdateVisit);
  assert.strictEqual(resUpdateVisit.getStatusCode(), 200);
  assert.strictEqual(resUpdateVisit.getResponseData().data.status, 'ACCEPTED');
  console.log('✓ Test 8 passed.');

  console.log('\n--- ALL SELLER DASHBOARD & OPERATIONS TESTS PASSED SUCCESSFULLY ---');
  await prisma.$disconnect();
}

runSellerTests().catch((err) => {
  console.error('Test execution failed:', err);
  prisma.$disconnect();
  process.exit(1);
});
