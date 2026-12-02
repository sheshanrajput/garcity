const assert = require('assert');
const approvalController = require('../src/controllers/approval.controller');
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

async function runApprovalTests() {
  console.log('--- STARTING APPROVAL WORKFLOW TESTS ---');

  // Test 1: Super Admin Protection on Approval Endpoints
  console.log('Test 1: Testing Super Admin exclusivity on approval endpoints...');
  const reqNonAdmin = { user: { id: 'user-buyer-1' }, userRole: ROLES.BUYER };
  const resNonAdmin = createMockRes();
  let nextCalled = false;
  requireSuperAdmin(reqNonAdmin, resNonAdmin, () => { nextCalled = true; });

  assert.strictEqual(nextCalled, false, 'Non-admin should not access approval endpoints');
  assert.strictEqual(resNonAdmin.getStatusCode(), 403);
  assert.strictEqual(resNonAdmin.getResponseData().error, 'SuperAdminExclusivity');
  console.log('✓ Test 1 passed.');

  // Test 2: Rejection Reason Validation
  console.log('Test 2: Rejection reason validation requirement...');
  const reqRejectNoReason = {
    params: { userId: 'u-123' },
    body: { rejectionReason: '' },
    userId: 'admin-1',
    userRole: ROLES.SUPER_ADMIN,
  };
  const resRejectNoReason = createMockRes();
  await approvalController.rejectRegistration(reqRejectNoReason, resRejectNoReason);
  assert.strictEqual(resRejectNoReason.getStatusCode(), 400);
  assert.strictEqual(resRejectNoReason.getResponseData().error, 'ValidationError');
  console.log('✓ Test 2 passed.');

  // Test 3: Account Status Transition Validation
  console.log('Test 3: Account status transition validation...');
  const reqInvalidStatus = {
    params: { userId: 'u-123' },
    body: { status: 'INVALID_STATUS' },
    userId: 'admin-1',
    userRole: ROLES.SUPER_ADMIN,
  };
  const resInvalidStatus = createMockRes();
  await approvalController.updateAccountStatus(reqInvalidStatus, resInvalidStatus);
  assert.strictEqual(resInvalidStatus.getStatusCode(), 400);
  assert.strictEqual(resInvalidStatus.getResponseData().error, 'ValidationError');
  console.log('✓ Test 3 passed.');

  console.log('--- ALL APPROVAL WORKFLOW TESTS PASSED SUCCESSFULLY! ---');
}

runApprovalTests().catch((err) => {
  console.error('Approval workflow test failed:', err);
  process.exit(1);
});
