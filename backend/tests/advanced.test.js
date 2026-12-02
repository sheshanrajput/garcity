const assert = require('assert');
const prisma = require('../src/config/prisma');
const advancedController = require('../src/controllers/advanced.controller');
const complaintController = require('../src/controllers/complaint.controller');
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

async function runAdvancedTests() {
  console.log('--- STARTING PHASE 22: ADVANCED FEATURES, COMPARISONS & DISPUTE RESOLUTION TESTS ---');

  // Test 1: Calculate Gujarat Stamp Duty for MALE buyer
  console.log('Test 1: Calculate Gujarat Stamp Duty for MALE buyer...');
  const reqMale = {
    body: {
      propertyValue: 10000000, // 1 Crore
      buyerGender: 'MALE',
      state: 'Gujarat',
    },
  };
  const resMale = createMockRes();
  await advancedController.calculateStampDuty(reqMale, resMale);
  assert.strictEqual(resMale.getStatusCode(), 200);
  const dataMale = resMale.getResponseData().data;
  assert.strictEqual(dataMale.breakdown.stampDuty.rate, 4.90);
  assert.strictEqual(dataMale.breakdown.stampDuty.amount, 490000);
  assert.strictEqual(dataMale.breakdown.registrationFee.rate, 1.00);
  assert.strictEqual(dataMale.breakdown.registrationFee.amount, 100000);
  assert.strictEqual(dataMale.breakdown.surcharge.rate, 0.50);
  assert.strictEqual(dataMale.breakdown.surcharge.amount, 50000);
  assert.strictEqual(dataMale.totalGovernmentCharges, 640000);
  console.log('✓ Test 1 passed: Male stamp duty calculated accurately (₹6.40L total charges on ₹1 Cr).');

  // Test 2: Calculate Gujarat Stamp Duty for FEMALE buyer (Concession + Exemption)
  console.log('Test 2: Calculate Gujarat Stamp Duty for FEMALE buyer...');
  const reqFemale = {
    body: {
      propertyValue: 10000000, // 1 Crore
      buyerGender: 'FEMALE',
      state: 'Gujarat',
    },
  };
  const resFemale = createMockRes();
  await advancedController.calculateStampDuty(reqFemale, resFemale);
  assert.strictEqual(resFemale.getStatusCode(), 200);
  const dataFemale = resFemale.getResponseData().data;
  assert.strictEqual(dataFemale.breakdown.stampDuty.rate, 3.90); // 1% concession
  assert.strictEqual(dataFemale.breakdown.stampDuty.amount, 390000);
  assert.strictEqual(dataFemale.breakdown.registrationFee.rate, 0.00); // 100% exemption
  assert.strictEqual(dataFemale.breakdown.registrationFee.amount, 0);
  assert.strictEqual(dataFemale.breakdown.surcharge.amount, 50000);
  assert.strictEqual(dataFemale.totalGovernmentCharges, 440000);
  assert.strictEqual(dataFemale.totalSavingsForWomen, 200000); // Saved ₹2 Lakhs
  console.log('✓ Test 2 passed: Female concession applied accurately (₹2.00L savings on ₹1 Cr).');

  // Test 3: Calculate Gujarat Stamp Duty for JOINT buyers
  console.log('Test 3: Calculate Gujarat Stamp Duty for JOINT buyers...');
  const reqJoint = {
    body: {
      propertyValue: 5000000, // 50 Lakhs
      buyerGender: 'JOINT',
      state: 'Gujarat',
    },
  };
  const resJoint = createMockRes();
  await advancedController.calculateStampDuty(reqJoint, resJoint);
  assert.strictEqual(resJoint.getStatusCode(), 200);
  assert.strictEqual(resJoint.getResponseData().data.totalGovernmentCharges, 320000);
  console.log('✓ Test 3 passed: Joint buyer calculation verified.');

  // Test 4: Validation error on non-positive property value
  console.log('Test 4: Error handling on invalid property value...');
  const reqInvalidVal = { body: { propertyValue: -500 } };
  const resInvalidVal = createMockRes();
  await advancedController.calculateStampDuty(reqInvalidVal, resInvalidVal);
  assert.strictEqual(resInvalidVal.getStatusCode(), 400);
  console.log('✓ Test 4 passed: Correct 400 error on invalid property value.');

  // Test 5: Calculate Home Loan EMI and verify amortization schedule
  console.log('Test 5: Calculate Home Loan EMI & Amortization...');
  const reqEmi = {
    body: {
      principal: 5000000, // 50 Lakhs
      annualRate: 8.5, // 8.5%
      tenureYears: 20,
    },
  };
  const resEmi = createMockRes();
  await advancedController.calculateEMI(reqEmi, resEmi);
  assert.strictEqual(resEmi.getStatusCode(), 200);
  const emiData = resEmi.getResponseData().data;
  assert.ok(emiData.monthlyEMI > 40000 && emiData.monthlyEMI < 45000, 'EMI must be around ₹43,391');
  assert.strictEqual(emiData.tenureMonths, 240);
  assert.strictEqual(emiData.amortization.length, 20);
  assert.strictEqual(emiData.amortization[19].endingBalance, 0); // Fully amortized at year 20
  console.log(`✓ Test 5 passed: EMI computed at ₹${emiData.monthlyEMI}/month with 20-year amortization schedule.`);

  // Test 6: Multi-property comparison by slugs
  console.log('Test 6: Multi-property comparison by slugs...');
  const reqCompare = {
    query: {
      slugs: 'suvas-ananta-kasindra-ahmedabad,shyam-swastik-hathijan-ahmedabad',
    },
  };
  const resCompare = createMockRes();
  await advancedController.compareProperties(reqCompare, resCompare);
  assert.strictEqual(resCompare.getStatusCode(), 200);
  const compData = resCompare.getResponseData().data;
  assert.ok(compData.properties.length >= 1, 'Should find at least 1 property for comparison');
  console.log(`✓ Test 6 passed: Retrieved ${compData.properties.length} properties for side-by-side comparison.`);

  // Find Seed Buyer and Super Admin
  const buyerUser = await prisma.user.findFirst({
    where: { role: { name: 'BUYER' } },
  });
  const superAdminUser = await prisma.user.findFirst({
    where: { role: { name: 'SUPER_ADMIN' } },
  });
  const property = await prisma.property.findFirst();
  assert.ok(buyerUser, 'Seed buyer must exist');
  assert.ok(superAdminUser, 'Seed super admin must exist');
  assert.ok(property, 'At least one property must exist');

  // Test 7: Add property to user comparison set
  console.log('Test 7: Add property to user comparison set...');
  const reqAddComp = {
    user: buyerUser,
    body: { propertyId: property.id },
  };
  const resAddComp = createMockRes();
  await advancedController.addToComparison(reqAddComp, resAddComp);
  assert.strictEqual(resAddComp.getStatusCode(), 201);
  console.log('✓ Test 7 passed: Property successfully added to comparison list.');

  // Test 8: Remove property from user comparison set
  console.log('Test 8: Remove property from user comparison set...');
  const reqRemComp = {
    user: buyerUser,
    params: { propertyId: property.id },
  };
  const resRemComp = createMockRes();
  await advancedController.removeFromComparison(reqRemComp, resRemComp);
  assert.strictEqual(resRemComp.getStatusCode(), 200);
  console.log('✓ Test 8 passed: Property removed from comparison list.');

  // Test 9: File a new complaint ticket by authenticated buyer
  console.log('Test 9: Filing a grievance complaint ticket...');
  const reqComplaint = {
    user: buyerUser,
    body: {
      targetType: 'PROPERTY',
      targetId: property.id,
      subject: 'Inquiry response delayed by developer',
      description: 'I requested site visit details 3 days ago but received no response from the builder desk.',
    },
  };
  const resComplaint = createMockRes();
  await complaintController.fileComplaint(reqComplaint, resComplaint);
  assert.strictEqual(resComplaint.getStatusCode(), 201);
  const complaintData = resComplaint.getResponseData().data;
  assert.strictEqual(complaintData.status, 'OPEN');
  assert.strictEqual(complaintData.userId, buyerUser.id);
  console.log(`✓ Test 9 passed: Complaint ticket #${complaintData.id.slice(0, 8)} created with status OPEN.`);

  // Test 10: RBAC restriction on complaint status update (Non-admin 403 vs Super Admin 200)
  console.log('Test 10: RBAC check on resolving complaint ticket...');
  const reqBuyerResolve = { user: buyerUser, userRole: ROLES.BUYER };
  const resBuyerResolve = createMockRes();
  let buyerNextCalled = false;
  requireSuperAdmin(reqBuyerResolve, resBuyerResolve, () => {
    buyerNextCalled = true;
  });
  assert.strictEqual(buyerNextCalled, false, 'Non-admin must not resolve grievance tickets');
  assert.strictEqual(resBuyerResolve.getStatusCode(), 403);

  // Super Admin updates status to RESOLVED with notes
  const reqAdminResolve = {
    user: superAdminUser,
    userRole: ROLES.SUPER_ADMIN,
    params: { id: complaintData.id },
    body: {
      status: 'RESOLVED',
      resolutionNotes: 'Builder contact desk notified. Direct priority callback arranged for buyer.',
    },
  };
  const resAdminResolve = createMockRes();
  await complaintController.updateComplaintStatus(reqAdminResolve, resAdminResolve);
  assert.strictEqual(resAdminResolve.getStatusCode(), 200);
  const resolvedData = resAdminResolve.getResponseData().data;
  assert.strictEqual(resolvedData.status, 'RESOLVED');
  assert.ok(resolvedData.resolutionNotes.includes('Builder contact desk notified'));
  console.log('✓ Test 10 passed: Super admin successfully resolved ticket and posted resolution notes.');

  console.log('\n=======================================================');
  console.log('ALL 10 PHASE 22 ADVANCED & DISPUTE TESTS PASSED SUCCESSFULLY');
  console.log('=======================================================\n');
}

runAdvancedTests()
  .catch((err) => {
    console.error('Test execution failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
