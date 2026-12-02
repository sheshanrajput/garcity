const assert = require('assert');
const prisma = require('../src/config/prisma');
const legalController = require('../src/controllers/legal.controller');
const { requireRoles } = require('../src/middlewares/rbac.middleware');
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

async function runLegalTests() {
  console.log('--- STARTING LEGAL CONSULTANT MANAGEMENT TESTS ---');

  // Test 1: Role protection
  console.log('Test 1: Role protection on legal consultant routes...');
  const reqBuyer = { user: { id: 'buyer-id' }, userRole: ROLES.BUYER };
  const resBuyer = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.LEGAL_CONSULTANT, ROLES.SUPER_ADMIN)(reqBuyer, resBuyer, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Buyer must be blocked from legal consultant routes');
  assert.strictEqual(resBuyer.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Find a legal consultant from seed
  const consultantUser = await prisma.user.findFirst({
    where: { role: { name: 'LEGAL_CONSULTANT' } },
  });
  assert.ok(consultantUser, 'Seed legal consultant must exist');

  // Test 2: Get Advocate Profile
  console.log('Test 2: Retrieve advocate profile...');
  const reqProf = { userId: consultantUser.id };
  const resProf = createMockRes();
  await legalController.getProfile(reqProf, resProf);
  assert.strictEqual(resProf.getStatusCode(), 200);
  assert.strictEqual(resProf.getResponseData().success, true);
  console.log('✓ Test 2 passed.');

  // Test 3: Update Advocate Profile
  console.log('Test 3: Update advocate Bar Council credentials...');
  const reqUpdateProf = {
    userId: consultantUser.id,
    body: {
      barCouncilNumber: 'GUJ/2012/984',
      qualifications: 'B.A. LL.B. (Hons), LL.M. Real Estate Law',
      experienceYears: 14,
      consultationFee: 7500,
      specialization: 'High Court Title Verification, RERA Dispute Resolution',
    },
  };
  const resUpdateProf = createMockRes();
  await legalController.updateProfile(reqUpdateProf, resUpdateProf);
  assert.strictEqual(resUpdateProf.getStatusCode(), 200);
  assert.strictEqual(resUpdateProf.getResponseData().data.barCouncilNumber, 'GUJ/2012/984');
  console.log('✓ Test 3 passed.');

  // Ensure a consultation exists for testing
  let consultation = await prisma.legalConsultation.findFirst({
    where: { consultantId: consultantUser.id },
  });
  if (!consultation) {
    const buyer = await prisma.user.findFirst({ where: { role: { name: 'BUYER' } } });
    consultation = await prisma.legalConsultation.create({
      data: {
        buyerId: buyer.id,
        consultantId: consultantUser.id,
        serviceType: 'TITLE_VERIFICATION',
        subject: 'Title Search & Encumbrance Verification for Bodakdev Flat',
        description: 'Verify 30-year revenue search history and municipal layout sanctions.',
        fee: 7500,
        isPaid: true,
        status: 'REQUESTED',
      },
    });
  }

  // Ensure a document review exists for testing
  let docReview = await prisma.documentReview.findFirst({
    where: { consultationId: consultation.id },
  });
  if (!docReview) {
    docReview = await prisma.documentReview.create({
      data: {
        consultationId: consultation.id,
        documentTitle: 'Index II & Sale Deed 2018',
        documentUrl: 'https://storage.garcity.com/docs/sample-sale-deed.pdf',
        status: 'UPLOADED',
      },
    });
  }

  // Test 4: Dashboard Summary
  console.log('Test 4: Retrieve legal consultant dashboard summary...');
  const reqSummary = { userId: consultantUser.id };
  const resSummary = createMockRes();
  await legalController.getDashboardSummary(reqSummary, resSummary);
  assert.strictEqual(resSummary.getStatusCode(), 200);
  const sumData = resSummary.getResponseData().data;
  assert.ok(sumData.metrics);
  assert.ok(typeof sumData.metrics.totalConsultations === 'number');
  assert.ok(typeof sumData.metrics.totalDocs === 'number');
  console.log('✓ Test 4 passed.');

  // Test 5: Get Consultations
  console.log('Test 5: Retrieve consultations list...');
  const reqCons = { userId: consultantUser.id, query: {} };
  const resCons = createMockRes();
  await legalController.getConsultations(reqCons, resCons);
  assert.strictEqual(resCons.getStatusCode(), 200);
  assert.ok(Array.isArray(resCons.getResponseData().data));
  assert.ok(resCons.getResponseData().data.length > 0);
  console.log('✓ Test 5 passed.');

  // Test 6: Schedule Consultation Appointment
  console.log('Test 6: Schedule consultation appointment...');
  const reqSchedule = {
    userId: consultantUser.id,
    params: { id: consultation.id },
    body: {
      status: 'ACCEPTED',
      scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString(),
      timeSlot: '04:00 PM - 05:00 PM',
      remarks: 'Please bring original 7/12 extract and municipal tax receipts.',
    },
  };
  const resSchedule = createMockRes();
  await legalController.updateConsultationStatus(reqSchedule, resSchedule);
  assert.strictEqual(resSchedule.getStatusCode(), 200);
  assert.strictEqual(resSchedule.getResponseData().data.status, 'ACCEPTED');
  console.log('✓ Test 6 passed.');

  // Test 7: Complete Consultation
  console.log('Test 7: Mark consultation completed with legal opinion...');
  const reqComplete = {
    userId: consultantUser.id,
    params: { id: consultation.id },
    body: {
      status: 'COMPLETED',
      remarks: 'Title search is 100% clear. No encumbrances or litigation on revenue record.',
    },
  };
  const resComplete = createMockRes();
  await legalController.updateConsultationStatus(reqComplete, resComplete);
  assert.strictEqual(resComplete.getStatusCode(), 200);
  assert.strictEqual(resComplete.getResponseData().data.status, 'COMPLETED');
  console.log('✓ Test 7 passed.');

  // Test 8: Get Document Reviews
  console.log('Test 8: Retrieve document reviews...');
  const reqDocs = { userId: consultantUser.id, query: {} };
  const resDocs = createMockRes();
  await legalController.getDocumentReviews(reqDocs, resDocs);
  assert.strictEqual(resDocs.getStatusCode(), 200);
  assert.ok(Array.isArray(resDocs.getResponseData().data));
  console.log('✓ Test 8 passed.');

  // Test 9: Update Document Review
  console.log('Test 9: Update document review status & scrutiny notes...');
  const reqUpdateDoc = {
    userId: consultantUser.id,
    params: { id: docReview.id },
    body: {
      status: 'COMPLETED',
      consultantNotes: 'Index II registration verified against Sub-Registrar Ahmedabad-4 records. Verified clear.',
    },
  };
  const resUpdateDoc = createMockRes();
  await legalController.updateDocumentReview(reqUpdateDoc, resUpdateDoc);
  assert.strictEqual(resUpdateDoc.getStatusCode(), 200);
  assert.strictEqual(resUpdateDoc.getResponseData().data.status, 'COMPLETED');
  assert.ok(resUpdateDoc.getResponseData().data.reviewedAt);
  console.log('✓ Test 9 passed.');

  // Test 10: Fee Records Ledger
  console.log('Test 10: Retrieve fee records ledger...');
  const reqFees = { userId: consultantUser.id };
  const resFees = createMockRes();
  await legalController.getFeeRecords(reqFees, resFees);
  assert.strictEqual(resFees.getStatusCode(), 200);
  assert.ok(resFees.getResponseData().data.summary);
  assert.ok(Array.isArray(resFees.getResponseData().data.ledger));
  console.log('✓ Test 10 passed.');

  console.log('\n--- ALL LEGAL CONSULTANT MANAGEMENT TESTS PASSED SUCCESSFULLY ---');
  await prisma.$disconnect();
}

runLegalTests().catch((err) => {
  console.error('Test execution failed:', err);
  prisma.$disconnect();
  process.exit(1);
});
