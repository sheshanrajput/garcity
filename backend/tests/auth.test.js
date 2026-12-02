const assert = require('assert');
const { hashPassword, comparePassword } = require('../src/utils/password');
const { generateToken, verifyToken } = require('../src/utils/jwt');
const { authenticate, requireApproved } = require('../src/middlewares/auth.middleware');

async function runTests() {
  console.log('--- STARTING AUTHENTICATION SYSTEM TESTS ---');

  // Test 1: Password Hashing & Comparison
  console.log('Test 1: Password hashing and comparison...');
  const password = 'StrongPassword123!';
  const hash = await hashPassword(password);
  assert(hash.startsWith('$2'), 'Hash should be a bcrypt string');
  assert(await comparePassword(password, hash), 'Valid password should match hash');
  assert(!(await comparePassword('WrongPassword', hash)), 'Invalid password should not match');
  console.log('✓ Test 1 passed.');

  // Test 2: JWT Generation & Verification
  console.log('Test 2: JWT token generation and verification...');
  const payload = {
    userId: 'user-uuid-1234',
    email: 'buyer@garcity.com',
    role: 'BUYER',
    status: 'APPROVED',
  };
  const token = generateToken(payload, '1h');
  assert(typeof token === 'string' && token.length > 20, 'Token must be non-empty string');
  const decoded = verifyToken(token);
  assert.strictEqual(decoded.userId, payload.userId);
  assert.strictEqual(decoded.email, payload.email);
  assert.strictEqual(decoded.role, payload.role);
  console.log('✓ Test 2 passed.');

  // Test 3: Auth Middleware - Missing token
  console.log('Test 3: Auth middleware missing token rejection...');
  let resStatus = null;
  let resJson = null;
  const mockRes = {
    status: (code) => {
      resStatus = code;
      return {
        json: (data) => {
          resJson = data;
        },
      };
    },
  };
  await authenticate({ headers: {} }, mockRes, () => {});
  assert.strictEqual(resStatus, 401, 'Missing token should return 401');
  assert.strictEqual(resJson.error, 'Unauthorized');
  console.log('✓ Test 3 passed.');

  // Test 4: Auth Middleware - Invalid token
  console.log('Test 4: Auth middleware invalid token rejection...');
  resStatus = null;
  await authenticate({ headers: { authorization: 'Bearer invalid.token.signature' } }, mockRes, () => {});
  assert.strictEqual(resStatus, 401, 'Invalid token should return 401');
  assert.strictEqual(resJson.error, 'InvalidToken');
  console.log('✓ Test 4 passed.');

  // Test 5: Require Approved Middleware
  console.log('Test 5: Require approved status check...');
  let nextCalled = false;
  requireApproved({ user: { status: 'PENDING' }, userRole: 'BUYER' }, mockRes, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Pending user must not pass requireApproved');
  assert.strictEqual(resStatus, 403, 'Pending user should receive 403');
  assert.strictEqual(resJson.error, 'ApprovalRequired');

  // Test approved user passes
  nextCalled = false;
  requireApproved({ user: { status: 'APPROVED' }, userRole: 'BUYER' }, mockRes, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, true, 'Approved user must pass requireApproved');
  console.log('✓ Test 5 passed.');

  // Test 6: Super Admin Bypass in Require Approved
  console.log('Test 6: Super Admin access check...');
  nextCalled = false;
  requireApproved({ user: { status: 'PENDING' }, userRole: 'SUPER_ADMIN' }, mockRes, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, true, 'Super Admin must always pass');
  console.log('✓ Test 6 passed.');

  console.log('--- ALL AUTHENTICATION TESTS PASSED SUCCESSFULLY! ---');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
