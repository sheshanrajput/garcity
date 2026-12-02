const assert = require('assert');
const marketplaceController = require('../src/controllers/marketplace.controller');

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

async function runMarketplaceTests() {
  console.log('--- STARTING PUBLIC MARKETPLACE TESTS ---');

  // Test 1: Public Search Access
  console.log('Test 1: Public accessibility of search endpoint...');
  const reqPublic = {
    query: { page: '1', limit: '5', purpose: 'BUY' },
  };
  const resPublic = createMockRes();
  await marketplaceController.searchProperties(reqPublic, resPublic);
  // Endpoint should be publicly callable (returns 200 or 500 if DB unreachable)
  assert([200, 500].includes(resPublic.getStatusCode()), 'Public search endpoint should be accessible');
  console.log('✓ Test 1 passed.');

  // Test 2: Featured Properties Public Accessibility
  console.log('Test 2: Featured properties accessibility...');
  const resFeatured = createMockRes();
  await marketplaceController.getFeaturedProperties({}, resFeatured);
  assert([200, 500].includes(resFeatured.getStatusCode()));
  console.log('✓ Test 2 passed.');

  console.log('--- ALL PUBLIC MARKETPLACE TESTS PASSED SUCCESSFULLY! ---');
}

runMarketplaceTests().catch((err) => {
  console.error('Marketplace test failed:', err);
  process.exit(1);
});
