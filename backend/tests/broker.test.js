const assert = require('assert');
const prisma = require('../src/config/prisma');
const brokerController = require('../src/controllers/broker.controller');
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

async function runBrokerTests() {
  console.log('--- STARTING BROKER CRM & OPERATIONS TESTS ---');

  // Test 1: Role protection
  console.log('Test 1: Role protection on broker routes...');
  const reqBuyer = { user: { id: 'buyer-id' }, userRole: ROLES.BUYER };
  const resBuyer = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.BROKER, ROLES.SUPER_ADMIN)(reqBuyer, resBuyer, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Buyer must be blocked from broker routes');
  assert.strictEqual(resBuyer.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Find a broker from seed
  const brokerUser = await prisma.user.findFirst({
    where: { role: { name: 'BROKER' } },
    include: { brokerProfile: true },
  });
  assert.ok(brokerUser, 'Seed broker must exist');

  // Test 2: Get Broker Profile
  console.log('Test 2: Retrieve broker professional profile...');
  const reqProfile = { userId: brokerUser.id };
  const resProfile = createMockRes();
  await brokerController.getProfile(reqProfile, resProfile);
  assert.strictEqual(resProfile.getStatusCode(), 200);
  assert.strictEqual(resProfile.getResponseData().success, true);
  console.log('✓ Test 2 passed.');

  // Test 3: Update Broker Profile
  console.log('Test 3: Update broker professional details...');
  const reqUpdateProf = {
    userId: brokerUser.id,
    body: {
      agencyName: 'Apex Gujarat Realty Advisors',
      reraNumber: 'PR/GJ/AHMEDABAD/AA00123/2026',
      experienceYears: 12,
      specialization: 'Luxury High-Rise & Commercial Penthouses',
    },
  };
  const resUpdateProf = createMockRes();
  await brokerController.updateProfile(reqUpdateProf, resUpdateProf);
  assert.strictEqual(resUpdateProf.getStatusCode(), 200);
  assert.strictEqual(resUpdateProf.getResponseData().data.agencyName, 'Apex Gujarat Realty Advisors');
  console.log('✓ Test 3 passed.');

  // Ensure at least one property and lead is linked to this broker
  let assignedProp = await prisma.property.findFirst({
    where: { brokerId: brokerUser.id },
  });
  if (!assignedProp) {
    const anyProp = await prisma.property.findFirst();
    if (anyProp) {
      assignedProp = await prisma.property.update({
        where: { id: anyProp.id },
        data: { brokerId: brokerUser.id },
      });
    }
  }

  let assignedEnquiry = await prisma.enquiry.findFirst({
    where: {
      OR: [{ assignedBrokerId: brokerUser.id }, { property: { brokerId: brokerUser.id } }],
    },
  });
  if (!assignedEnquiry) {
    const buyer = await prisma.user.findFirst({ where: { role: { name: 'BUYER' } } });
    assignedEnquiry = await prisma.enquiry.create({
      data: {
        buyerId: buyer.id,
        propertyId: assignedProp ? assignedProp.id : null,
        assignedBrokerId: brokerUser.id,
        subject: 'Broker lead for luxury duplex',
        message: 'Interested in financing and floor layouts.',
        status: 'NEW',
      },
    });
  }

  // Ensure at least one booking/deal exists for testing
  let booking = await prisma.booking.findFirst({
    where: { property: { brokerId: brokerUser.id } },
  });
  if (!booking && assignedProp) {
    const buyer = await prisma.user.findFirst({ where: { role: { name: 'BUYER' } } });
    booking = await prisma.booking.create({
      data: {
        buyerId: buyer.id,
        propertyId: assignedProp.id,
        bookingReference: `BRK-DEAL-${Date.now()}`,
        totalAmount: 18000000,
        tokenAmountPaid: 500000,
        status: 'CONFIRMED',
      },
    });
  }

  // Test 4: Dashboard Summary
  console.log('Test 4: Retrieve broker CRM dashboard summary...');
  const reqSummary = { userId: brokerUser.id };
  const resSummary = createMockRes();
  await brokerController.getDashboardSummary(reqSummary, resSummary);
  assert.strictEqual(resSummary.getStatusCode(), 200);
  const summaryData = resSummary.getResponseData().data;
  assert.ok(summaryData.metrics, 'Metrics object must be present');
  assert.ok(typeof summaryData.metrics.totalLeads === 'number');
  assert.ok(typeof summaryData.metrics.totalCommissionsEarned === 'number');
  console.log('✓ Test 4 passed.');

  // Test 5: Get Leads
  console.log('Test 5: Retrieve leads list...');
  const reqLeads = { userId: brokerUser.id, query: {} };
  const resLeads = createMockRes();
  await brokerController.getLeads(reqLeads, resLeads);
  assert.strictEqual(resLeads.getStatusCode(), 200);
  assert.ok(Array.isArray(resLeads.getResponseData().data));
  assert.ok(resLeads.getResponseData().data.length > 0);
  console.log('✓ Test 5 passed.');

  // Test 6: Update Lead Stage & Follow-up
  console.log('Test 6: Update lead stage and follow-up date...');
  const reqUpdateLead = {
    userId: brokerUser.id,
    params: { id: assignedEnquiry.id },
    body: {
      status: 'INTERESTED',
      internalNotes: 'Client requested brochure. Sent via WhatsApp.',
      followUpDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    },
  };
  const resUpdateLead = createMockRes();
  await brokerController.updateLead(reqUpdateLead, resUpdateLead);
  assert.strictEqual(resUpdateLead.getStatusCode(), 200);
  assert.strictEqual(resUpdateLead.getResponseData().data.status, 'INTERESTED');
  console.log('✓ Test 6 passed.');

  // Test 7: Get Deals Pipeline
  console.log('Test 7: Retrieve broker deals pipeline...');
  const reqDeals = { userId: brokerUser.id };
  const resDeals = createMockRes();
  await brokerController.getDeals(reqDeals, resDeals);
  assert.strictEqual(resDeals.getStatusCode(), 200);
  const dealsData = resDeals.getResponseData().data;
  assert.ok(Array.isArray(dealsData));
  if (dealsData.length > 0) {
    assert.strictEqual(dealsData[0].commissionRate, '2.0%');
    assert.ok(typeof dealsData[0].commissionAmount === 'number');
  }
  console.log('✓ Test 7 passed.');

  // Test 8: Get Commissions Ledger
  console.log('Test 8: Retrieve broker commissions ledger...');
  const reqComm = { userId: brokerUser.id };
  const resComm = createMockRes();
  await brokerController.getCommissions(reqComm, resComm);
  assert.strictEqual(resComm.getStatusCode(), 200);
  assert.ok(resComm.getResponseData().data.summary);
  assert.ok(Array.isArray(resComm.getResponseData().data.ledger));
  console.log('✓ Test 8 passed.');

  // Test 9: Site Visits Management
  console.log('Test 9: Retrieve and update broker site visits...');
  let visit = await prisma.siteVisit.findFirst({
    where: {
      OR: [{ hostUserId: brokerUser.id }, { property: { brokerId: brokerUser.id } }],
    },
  });
  if (!visit && assignedProp) {
    const buyer = await prisma.user.findFirst({ where: { role: { name: 'BUYER' } } });
    visit = await prisma.siteVisit.create({
      data: {
        buyerId: buyer.id,
        propertyId: assignedProp.id,
        hostUserId: brokerUser.id,
        visitDate: new Date(Date.now() + 86400000 * 2),
        timeSlot: '03:00 PM - 04:00 PM',
        status: 'REQUESTED',
      },
    });
  }

  const reqVisits = { userId: brokerUser.id };
  const resVisits = createMockRes();
  await brokerController.getSiteVisits(reqVisits, resVisits);
  assert.strictEqual(resVisits.getStatusCode(), 200);
  assert.ok(Array.isArray(resVisits.getResponseData().data));

  if (visit) {
    const reqUpdateVisit = {
      userId: brokerUser.id,
      params: { id: visit.id },
      body: {
        status: 'COMPLETED',
        feedback: 'Client liked the layout. Discussing token payment.',
      },
    };
    const resUpdateVisit = createMockRes();
    await brokerController.updateSiteVisit(reqUpdateVisit, resUpdateVisit);
    assert.strictEqual(resUpdateVisit.getStatusCode(), 200);
    assert.strictEqual(resUpdateVisit.getResponseData().data.status, 'COMPLETED');
  }
  console.log('✓ Test 9 passed.');

  console.log('\n--- ALL BROKER CRM & OPERATIONS TESTS PASSED SUCCESSFULLY ---');
  await prisma.$disconnect();
}

runBrokerTests().catch((err) => {
  console.error('Test execution failed:', err);
  prisma.$disconnect();
  process.exit(1);
});
