const assert = require('assert');
const { ROLES, hasPermission, ROLE_PERMISSIONS } = require('../src/config/roles');
const {
  requireRoles,
  requireSuperAdmin,
  requirePermission,
  verifyOwnership,
} = require('../src/middlewares/rbac.middleware');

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

async function runRBACTests() {
  console.log('--- STARTING RBAC & AUTHORIZATION TESTS ---');

  // Test 1: Permission Matrix & Wildcard
  console.log('Test 1: Testing permission matrix and Super Admin wildcard...');
  assert.strictEqual(hasPermission(ROLES.SUPER_ADMIN, 'any:random:permission'), true, 'Super Admin should have all permissions');
  assert.strictEqual(hasPermission(ROLES.BUYER, 'properties:shortlist'), true, 'Buyer should have shortlist permission');
  assert.strictEqual(hasPermission(ROLES.BUYER, 'projects:towers:manage'), false, 'Buyer must NOT manage towers');
  assert.strictEqual(hasPermission(ROLES.DEVELOPER, 'projects:towers:manage'), true, 'Developer must manage towers');
  assert.strictEqual(hasPermission(ROLES.BROKER, 'leads:add_notes'), true, 'Broker should add lead notes');
  assert.strictEqual(hasPermission(ROLES.LEGAL_CONSULTANT, 'documents:update_status'), true, 'Consultant should update document status');
  console.log('✓ Test 1 passed.');

  // Test 2: requireRoles Middleware - Matching role
  console.log('Test 2: requireRoles allows matching role...');
  const reqBuyer = { user: { id: 'u1' }, userRole: ROLES.BUYER };
  let nextCalled = false;
  requireRoles(ROLES.BUYER, ROLES.SELLER)(reqBuyer, createMockRes(), () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, true, 'Matching role should pass requireRoles');
  console.log('✓ Test 2 passed.');

  // Test 3: requireRoles Middleware - Mismatched role
  console.log('Test 3: requireRoles rejects mismatched role...');
  nextCalled = false;
  const resMismatch = createMockRes();
  requireRoles(ROLES.DEVELOPER, ROLES.BROKER)(reqBuyer, resMismatch, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Mismatched role must be rejected');
  assert.strictEqual(resMismatch.getStatusCode(), 403);
  assert.strictEqual(resMismatch.getResponseData().error, 'InsufficientRole');
  console.log('✓ Test 3 passed.');

  // Test 4: requireRoles Middleware - Super Admin Universal Bypass
  console.log('Test 4: Super Admin universal bypass in requireRoles...');
  nextCalled = false;
  const reqSuperAdmin = { user: { id: 'sa-1' }, userRole: ROLES.SUPER_ADMIN };
  requireRoles(ROLES.LEGAL_CONSULTANT)(reqSuperAdmin, createMockRes(), () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, true, 'Super Admin must bypass all role restrictions');
  console.log('✓ Test 4 passed.');

  // Test 5: requireSuperAdmin Exclusivity
  console.log('Test 5: requireSuperAdmin exclusivity...');
  nextCalled = false;
  requireSuperAdmin(reqSuperAdmin, createMockRes(), () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, true, 'Super Admin passes requireSuperAdmin');

  nextCalled = false;
  const resNotAdmin = createMockRes();
  requireSuperAdmin(reqBuyer, resNotAdmin, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Non-admin rejected from requireSuperAdmin');
  assert.strictEqual(resNotAdmin.getStatusCode(), 403);
  assert.strictEqual(resNotAdmin.getResponseData().error, 'SuperAdminExclusivity');
  console.log('✓ Test 5 passed.');

  // Test 6: Granular requirePermission Middleware
  console.log('Test 6: Granular requirePermission middleware...');
  nextCalled = false;
  requirePermission('properties:shortlist')(reqBuyer, createMockRes(), () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, true, 'Buyer has properties:shortlist');

  nextCalled = false;
  const resNoPerm = createMockRes();
  requirePermission('projects:units:manage')(reqBuyer, resNoPerm, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Buyer does not have units:manage');
  assert.strictEqual(resNoPerm.getStatusCode(), 403);
  console.log('✓ Test 6 passed.');

  // Test 7: verifyOwnership Middleware
  console.log('Test 7: verifyOwnership middleware...');
  const getResourceOwner = async (req) => req.targetOwnerId;

  // Case A: User is owner
  nextCalled = false;
  await verifyOwnership(getResourceOwner)(
    { user: { id: 'owner-1' }, userId: 'owner-1', userRole: ROLES.SELLER, targetOwnerId: 'owner-1' },
    createMockRes(),
    () => { nextCalled = true; }
  );
  assert.strictEqual(nextCalled, true, 'Owner should pass');

  // Case B: User is NOT owner
  nextCalled = false;
  const resWrongOwner = createMockRes();
  await verifyOwnership(getResourceOwner)(
    { user: { id: 'other-user' }, userId: 'other-user', userRole: ROLES.SELLER, targetOwnerId: 'owner-1' },
    resWrongOwner,
    () => { nextCalled = true; }
  );
  assert.strictEqual(nextCalled, false, 'Non-owner must be rejected');
  assert.strictEqual(resWrongOwner.getStatusCode(), 403);
  assert.strictEqual(resWrongOwner.getResponseData().error, 'OwnershipViolation');

  // Case C: Super Admin accesses any resource
  nextCalled = false;
  await verifyOwnership(getResourceOwner)(
    { user: { id: 'sa-1' }, userId: 'sa-1', userRole: ROLES.SUPER_ADMIN, targetOwnerId: 'owner-1' },
    createMockRes(),
    () => { nextCalled = true; }
  );
  assert.strictEqual(nextCalled, true, 'Super Admin passes ownership check for any resource');
  console.log('✓ Test 7 passed.');

  console.log('--- ALL RBAC & AUTHORIZATION TESTS PASSED SUCCESSFULLY! ---');
}

runRBACTests().catch((err) => {
  console.error('RBAC test failed:', err);
  process.exit(1);
});
