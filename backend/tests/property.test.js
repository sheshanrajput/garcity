const assert = require('assert');
const propertyController = require('../src/controllers/property.controller');
const { requireRoles, requireSuperAdmin } = require('../src/middlewares/rbac.middleware');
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

async function runPropertyTests() {
  console.log('--- STARTING PROPERTY LISTING MANAGEMENT TESTS ---');

  // Test 1: Property Creation Role Protection
  console.log('Test 1: Role protection on property creation...');
  const reqBuyer = { user: { id: 'buyer-1' }, userRole: ROLES.BUYER };
  const resBuyer = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.SELLER, ROLES.BROKER, ROLES.SUPER_ADMIN)(reqBuyer, resBuyer, () => { nextCalled = true; });

  assert.strictEqual(nextCalled, false, 'Buyer must not create property listings');
  assert.strictEqual(resBuyer.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Test 2: Validation of Required Property Fields
  console.log('Test 2: Validation of required property fields...');
  const reqMissing = {
    userId: 'seller-1',
    body: { title: 'Test Flat' }, // Missing price, area, locationId, categoryId
  };
  const resMissing = createMockRes();
  await propertyController.createProperty(reqMissing, resMissing);
  assert.strictEqual(resMissing.getStatusCode(), 400);
  assert.strictEqual(resMissing.getResponseData().error, 'ValidationError');
  console.log('✓ Test 2 passed.');

  // Test 3: Super Admin Exclusivity on Approval Endpoints
  console.log('Test 3: Super Admin exclusivity on property approvals...');
  const reqSeller = { user: { id: 'seller-1' }, userRole: ROLES.SELLER };
  const resSeller = createMockRes();
  nextCalled = false;
  requireSuperAdmin(reqSeller, resSeller, () => { nextCalled = true; });

  assert.strictEqual(nextCalled, false, 'Seller must not approve properties');
  assert.strictEqual(resSeller.getStatusCode(), 403);
  assert.strictEqual(resSeller.getResponseData().error, 'SuperAdminExclusivity');
  console.log('✓ Test 3 passed.');

  // Test 4: Rejection Reason Validation
  console.log('Test 4: Rejection reason requirement...');
  const reqRejectEmpty = {
    params: { id: 'p-1' },
    body: { rejectionReason: '' },
    userId: 'admin-1',
  };
  const resRejectEmpty = createMockRes();
  await propertyController.rejectProperty(reqRejectEmpty, resRejectEmpty);
  assert.strictEqual(resRejectEmpty.getStatusCode(), 400);
  assert.strictEqual(resRejectEmpty.getResponseData().error, 'ValidationError');
  console.log('✓ Test 4 passed.');

  console.log('--- ALL PROPERTY MANAGEMENT TESTS PASSED SUCCESSFULLY! ---');
}

runPropertyTests().catch((err) => {
  console.error('Property test failed:', err);
  process.exit(1);
});
