const assert = require('assert');
const adminDashboardController = require('../src/controllers/admin.dashboard.controller');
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

async function runAdminDashboardTests() {
  console.log('--- STARTING SUPER ADMIN DASHBOARD TESTS ---');

  // Test 1: Super Admin Exclusivity Verification
  console.log('Test 1: Super Admin exclusivity enforcement on dashboard stats...');
  const reqNonAdmin = { user: { id: 'buyer-1' }, userRole: ROLES.BUYER };
  const resNonAdmin = createMockRes();
  let nextCalled = false;
  requireSuperAdmin(reqNonAdmin, resNonAdmin, () => { nextCalled = true; });

  assert.strictEqual(nextCalled, false, 'Non-admin must not access super admin dashboard');
  assert.strictEqual(resNonAdmin.getStatusCode(), 403);
  assert.strictEqual(resNonAdmin.getResponseData().error, 'SuperAdminExclusivity');
  console.log('✓ Test 1 passed.');

  // Test 2: Super Admin Access Allowed
  console.log('Test 2: Super Admin authorized access...');
  const reqAdmin = { user: { id: 'admin-1' }, userRole: ROLES.SUPER_ADMIN };
  nextCalled = false;
  requireSuperAdmin(reqAdmin, createMockRes(), () => { nextCalled = true; });
  assert.strictEqual(nextCalled, true, 'Super Admin passes check');
  console.log('✓ Test 2 passed.');

  console.log('--- ALL SUPER ADMIN DASHBOARD TESTS PASSED SUCCESSFULLY! ---');
}

runAdminDashboardTests().catch((err) => {
  console.error('Admin dashboard test failed:', err);
  process.exit(1);
});
