const assert = require('assert');
const adminUsersController = require('../src/controllers/admin.users.controller');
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

async function runAdminUsersTests() {
  console.log('--- STARTING SUPER ADMIN USER MANAGEMENT TESTS ---');

  // Test 1: Super Admin Exclusivity
  console.log('Test 1: Super Admin exclusivity enforcement on user management...');
  const reqNonAdmin = { user: { id: 'broker-1' }, userRole: ROLES.BROKER };
  const resNonAdmin = createMockRes();
  let nextCalled = false;
  requireSuperAdmin(reqNonAdmin, resNonAdmin, () => { nextCalled = true; });

  assert.strictEqual(nextCalled, false, 'Non-admin must not access user management');
  assert.strictEqual(resNonAdmin.getStatusCode(), 403);
  assert.strictEqual(resNonAdmin.getResponseData().error, 'SuperAdminExclusivity');
  console.log('✓ Test 1 passed.');

  // Test 2: Validation of Status Values
  console.log('Test 2: Validation of invalid account statuses...');
  const reqInvalidStatus = {
    params: { userId: 'u-123' },
    body: { status: 'ILLEGAL_STATUS' },
    userId: 'admin-1',
    userRole: ROLES.SUPER_ADMIN,
  };
  const resInvalidStatus = createMockRes();
  await adminUsersController.updateUserStatus(reqInvalidStatus, resInvalidStatus);
  assert.strictEqual(resInvalidStatus.getStatusCode(), 400);
  assert.strictEqual(resInvalidStatus.getResponseData().error, 'ValidationError');
  console.log('✓ Test 2 passed.');

  console.log('--- ALL SUPER ADMIN USER MANAGEMENT TESTS PASSED SUCCESSFULLY! ---');
}

runAdminUsersTests().catch((err) => {
  console.error('Admin users test failed:', err);
  process.exit(1);
});
