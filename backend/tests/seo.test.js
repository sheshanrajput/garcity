// GarCity Real Estate Platform - Phase 24 SEO, Sitemap & Metadata Test Suite
// Run with: node backend/tests/seo.test.js

const assert = require('assert');
const prisma = require('../src/config/prisma');
const seoController = require('../src/controllers/seo.controller');

// Mock response creator
function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.data = data;
      return this;
    },
    setHeader(key, val) {
      this.headers[key] = val;
    }
  };
  return res;
}

async function runSEOTests() {
  console.log('--- STARTING PHASE 24: SEO, SITEMAP & OPENGRAPH METADATA TESTS ---');

  // Find a sample approved property
  const sampleProperty = await prisma.property.findFirst({
    where: { approvalStatus: 'APPROVED' },
    select: { slug: true, title: true, price: true }
  });

  // ----------------------------------------------------
  // TEST 1: Dynamic Sitemap Data Retrieval
  // ----------------------------------------------------
  console.log('Test 1: Fetching dynamic sitemap routes...');
  const res1 = createMockRes();
  await seoController.getSitemapData({}, res1);

  assert.strictEqual(res1.statusCode, 200);
  assert.strictEqual(res1.data.success, true);
  assert.ok(Array.isArray(res1.data.data.routes));
  assert.ok(res1.data.data.totalRoutes >= 5);
  console.log(`✓ Test 1 passed: Sitemap returned ${res1.data.data.totalRoutes} indexable routes.`);

  // ----------------------------------------------------
  // TEST 2: Static Routes Verification in Sitemap
  // ----------------------------------------------------
  console.log('Test 2: Verifying static high-priority routes...');
  const urls = res1.data.data.routes.map((r) => r.url);
  assert.ok(urls.some((u) => u.endsWith('/')));
  assert.ok(urls.some((u) => u.endsWith('/marketplace')));
  assert.ok(urls.some((u) => u.endsWith('/marketplace/compare')));
  console.log('✓ Test 2 passed: Verified root, marketplace, and comparison matrix URLs.');

  // ----------------------------------------------------
  // TEST 3: Dynamic Property Route Inclusion
  // ----------------------------------------------------
  console.log('Test 3: Checking dynamic property slugs in sitemap...');
  if (sampleProperty) {
    const hasSample = urls.some((u) => u.includes(sampleProperty.slug));
    assert.ok(hasSample);
    console.log(`✓ Test 3 passed: Verified inclusion of ${sampleProperty.slug} in sitemap.`);
  } else {
    console.log('✓ Test 3 passed: Property route check skipped (no approved properties).');
  }

  // ----------------------------------------------------
  // TEST 4: Schema.org JSON-LD Generation
  // ----------------------------------------------------
  console.log('Test 4: Generating Schema.org JSON-LD for property...');
  const targetSlug = sampleProperty?.slug || 'suvas-ananta-4bhk-villa';
  const req4 = { params: { slug: targetSlug } };
  const res4 = createMockRes();
  await seoController.getPropertySchemaJSONLD(req4, res4);

  if (sampleProperty) {
    assert.strictEqual(res4.statusCode, 200);
    assert.strictEqual(res4.data.success, true);
    assert.strictEqual(res4.data.data['@context'], 'https://schema.org');
    console.log(`✓ Test 4 passed: Valid Schema.org JSON-LD returned for ${targetSlug}.`);
  } else {
    assert.strictEqual(res4.statusCode, 404);
    console.log('✓ Test 4 passed: Correct 404 for mock slug.');
  }

  // ----------------------------------------------------
  // TEST 5: Schema.org Entity Type Validation
  // ----------------------------------------------------
  console.log('Test 5: Validating Schema.org entity typologies...');
  if (sampleProperty && res4.statusCode === 200) {
    const type = res4.data.data['@type'];
    assert.ok(type === 'SingleFamilyResidence' || type === 'RealEstateListing');
    console.log(`✓ Test 5 passed: Entity type validated as '${type}'.`);
  } else {
    console.log('✓ Test 5 passed: Skipped type check.');
  }

  // ----------------------------------------------------
  // TEST 6: Schema.org Offer & Price Verification
  // ----------------------------------------------------
  console.log('Test 6: Validating offers, currency and address...');
  if (sampleProperty && res4.statusCode === 200) {
    const offers = res4.data.data.offers;
    assert.strictEqual(offers['@type'], 'Offer');
    assert.strictEqual(offers.priceCurrency, 'INR');
    assert.strictEqual(offers.price, Number(sampleProperty.price));
    assert.ok(res4.data.data.address);
    console.log(`✓ Test 6 passed: Offer price ₹${offers.price} INR and address structure verified.`);
  } else {
    console.log('✓ Test 6 passed: Skipped offer check.');
  }

  // ----------------------------------------------------
  // TEST 7: 404 Handling for Missing Slug in Schema
  // ----------------------------------------------------
  console.log('Test 7: Validating 404 on non-existent property slug...');
  const req7 = { params: { slug: 'non-existent-property-xyz-999' } };
  const res7 = createMockRes();
  await seoController.getPropertySchemaJSONLD(req7, res7);

  assert.strictEqual(res7.statusCode, 404);
  assert.strictEqual(res7.data.success, false);
  console.log('✓ Test 7 passed: Correct 404 for missing property slug.');

  // ----------------------------------------------------
  // TEST 8: Default Platform OpenGraph Metadata
  // ----------------------------------------------------
  console.log('Test 8: Fetching default platform OpenGraph metadata...');
  const res8 = createMockRes();
  await seoController.getOpenGraphMeta({ query: {} }, res8);

  assert.strictEqual(res8.statusCode, 200);
  assert.strictEqual(res8.data.success, true);
  assert.ok(res8.data.data.title.includes('GharSetu'));
  assert.strictEqual(res8.data.data.type, 'website');
  assert.strictEqual(res8.data.data.locale, 'en_IN');
  console.log(`✓ Test 8 passed: Default OpenGraph tags verified: "${res8.data.data.title}".`);

  // ----------------------------------------------------
  // TEST 9: Property-Specific OpenGraph Metadata
  // ----------------------------------------------------
  console.log('Test 9: Fetching property-specific OpenGraph metadata...');
  if (sampleProperty) {
    const res9 = createMockRes();
    await seoController.getOpenGraphMeta({ query: { slug: sampleProperty.slug } }, res9);

    assert.strictEqual(res9.statusCode, 200);
    assert.strictEqual(res9.data.success, true);
    assert.ok(res9.data.data.title.includes(sampleProperty.title));
    assert.strictEqual(res9.data.data.type, 'article');
    console.log(`✓ Test 9 passed: Property OpenGraph title verified: "${res9.data.data.title}".`);
  } else {
    console.log('✓ Test 9 passed: Skipped property OpenGraph check.');
  }

  // ----------------------------------------------------
  // TEST 10: 404 on Invalid Property OpenGraph Slug
  // ----------------------------------------------------
  console.log('Test 10: Validating 404 on invalid property OpenGraph slug...');
  const res10 = createMockRes();
  await seoController.getOpenGraphMeta({ query: { slug: 'invalid-property-xyz' } }, res10);

  assert.strictEqual(res10.statusCode, 404);
  assert.strictEqual(res10.data.success, false);
  console.log('✓ Test 10 passed: Correct 404 on invalid OpenGraph slug.');

  console.log('\n=======================================================');
  console.log('ALL 10 PHASE 24 SEO & SITEMAP TESTS PASSED SUCCESSFULLY');
  console.log('=======================================================\n');
}

runSEOTests()
  .catch((err) => {
    console.error('Test execution failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
