const assert = require('assert');
const taxonomyController = require('../src/controllers/taxonomy.controller');
const { requireSuperAdmin } = require('../src/middlewares/rbac.middleware');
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

async function runTaxonomyTests() {
  console.log('--- STARTING TAXONOMY & LOCATION MANAGEMENT TESTS ---');

  // Test 1: Super Admin Exclusivity on Category Creation
  console.log('Test 1: Super Admin exclusivity on taxonomy creation...');
  const reqNonAdmin = { user: { id: 'seller-1' }, userRole: ROLES.SELLER };
  const resNonAdmin = createMockRes();
  let nextCalled = false;
  requireSuperAdmin(reqNonAdmin, resNonAdmin, () => { nextCalled = true; });

  assert.strictEqual(nextCalled, false, 'Non-admin must not create categories');
  assert.strictEqual(resNonAdmin.getStatusCode(), 403);
  assert.strictEqual(resNonAdmin.getResponseData().error, 'SuperAdminExclusivity');
  console.log('✓ Test 1 passed.');

  // Test 2: Category Validation (name and slug required)
  console.log('Test 2: Category input validation...');
  const reqMissingFields = { body: { name: '' }, userId: 'admin-1', userRole: ROLES.SUPER_ADMIN };
  const resMissing = createMockRes();
  await taxonomyController.createCategory(reqMissingFields, resMissing);
  assert.strictEqual(resMissing.getStatusCode(), 400);
  assert.strictEqual(resMissing.getResponseData().error, 'ValidationError');
  console.log('✓ Test 2 passed.');

  // Test 3: Location Validation (state, city, areaLocality required)
  console.log('Test 3: Location input validation...');
  const reqMissingLoc = { body: { state: 'Gujarat' }, userId: 'admin-1', userRole: ROLES.SUPER_ADMIN };
  const resMissingLoc = createMockRes();
  await taxonomyController.createLocation(reqMissingLoc, resMissingLoc);
  assert.strictEqual(resMissingLoc.getStatusCode(), 400);
  assert.strictEqual(resMissingLoc.getResponseData().error, 'ValidationError');
  console.log('✓ Test 3 passed.');

  console.log('--- ALL TAXONOMY & LOCATION TESTS PASSED SUCCESSFULLY! ---');
}

runTaxonomyTests().catch((err) => {
  console.error('Taxonomy test failed:', err);
  process.exit(1);
});
