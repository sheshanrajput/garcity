const assert = require('assert');
const prisma = require('../src/config/prisma');
const engagementController = require('../src/controllers/engagement.controller');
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

async function runEngagementTests() {
  console.log('--- STARTING ENGAGEMENT, LEADS & SITE VISITS TESTS ---');

  // Test 1: Role protection check for Lead Assignment (Buyer cannot assign lead)
  console.log('Test 1: Role protection on lead re-assignment...');
  const reqBuyerRole = { user: { id: 'buyer-id' }, userRole: ROLES.BUYER };
  const resBuyerRole = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.SUPER_ADMIN, ROLES.SELLER, ROLES.DEVELOPER)(reqBuyerRole, resBuyerRole, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Buyer must be blocked from lead assignment');
  assert.strictEqual(resBuyerRole.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Find Seed Users & Property
  const buyerUser = await prisma.user.findFirst({
    where: { role: { name: 'BUYER' } },
  });
  const brokerUser = await prisma.user.findFirst({
    where: { role: { name: 'BROKER' } },
  });
  const superAdminUser = await prisma.user.findFirst({
    where: { role: { name: 'SUPER_ADMIN' } },
  });
  const property = await prisma.property.findFirst({
    where: { approvalStatus: 'APPROVED' },
  });

  assert.ok(buyerUser, 'Seed buyer must exist');
  assert.ok(brokerUser, 'Seed broker must exist');
  assert.ok(superAdminUser, 'Seed super admin must exist');
  assert.ok(property, 'At least one approved property must exist');

  // Test 2: Validation on Submit Enquiry
  console.log('Test 2: Validation check on enquiry submission...');
  const reqInvalid = {
    userId: buyerUser.id,
    body: { message: 'Hi' }, // Too short, no property or project
  };
  const resInvalid = createMockRes();
  await engagementController.submitEnquiry(reqInvalid, resInvalid);
  assert.strictEqual(resInvalid.getStatusCode(), 400);
  assert.strictEqual(resInvalid.getResponseData().success, false);
  console.log('✓ Test 2 passed.');

  // Test 3: Submit Valid Enquiry
  console.log('Test 3: Submit valid property enquiry...');
  const reqSubmit = {
    userId: buyerUser.id,
    body: {
      propertyId: property.id,
      subject: 'Interested in site tour and loan assistance',
      message: 'Hello, I would like to know if bank loan pre-approvals are active for this property.',
      source: 'MARKETPLACE',
    },
  };
  const resSubmit = createMockRes();
  await engagementController.submitEnquiry(reqSubmit, resSubmit);
  assert.strictEqual(resSubmit.getStatusCode(), 201);
  const createdEnquiry = resSubmit.getResponseData().data;
  assert.ok(createdEnquiry.id, 'Enquiry ID must be returned');
  assert.strictEqual(createdEnquiry.status, 'NEW');
  console.log('✓ Test 3 passed.');

  // Test 4: Retrieve Enquiries for Super Admin and Buyer
  console.log('Test 4: Retrieve enquiries with role filters...');
  const reqAdminList = {
    userId: superAdminUser.id,
    userRole: ROLES.SUPER_ADMIN,
    query: { page: 1, limit: 10 },
  };
  const resAdminList = createMockRes();
  await engagementController.getEnquiries(reqAdminList, resAdminList);
  assert.strictEqual(resAdminList.getStatusCode(), 200);
  assert.ok(Array.isArray(resAdminList.getResponseData().data));
  assert.ok(resAdminList.getResponseData().data.length > 0);

  const reqBuyerList = {
    userId: buyerUser.id,
    userRole: ROLES.BUYER,
    query: {},
  };
  const resBuyerList = createMockRes();
  await engagementController.getEnquiries(reqBuyerList, resBuyerList);
  assert.strictEqual(resBuyerList.getStatusCode(), 200);
  console.log('✓ Test 4 passed.');

  // Test 5: Assign Lead to Broker
  console.log('Test 5: Re-assign lead / enquiry to registered broker...');
  const reqAssign = {
    params: { id: createdEnquiry.id },
    body: { brokerId: brokerUser.id, notes: 'Client requesting immediate call.' },
  };
  const resAssign = createMockRes();
  await engagementController.assignLeadToBroker(reqAssign, resAssign);
  assert.strictEqual(resAssign.getStatusCode(), 200);
  assert.strictEqual(resAssign.getResponseData().data.assignedBrokerId, brokerUser.id);
  console.log('✓ Test 5 passed.');

  // Test 6: Update Enquiry Status
  console.log('Test 6: Update enquiry lead status...');
  const reqStatus = {
    params: { id: createdEnquiry.id },
    body: {
      status: 'INTERESTED',
      responseNotes: 'Spoke with buyer; client requested weekend walkthrough.',
    },
  };
  const resStatus = createMockRes();
  await engagementController.updateEnquiryStatus(reqStatus, resStatus);
  assert.strictEqual(resStatus.getStatusCode(), 200);
  assert.strictEqual(resStatus.getResponseData().data.status, 'INTERESTED');
  console.log('✓ Test 6 passed.');

  // Test 7: Request Site Visit
  console.log('Test 7: Request property walkthrough inspection...');
  const visitDate = new Date();
  visitDate.setDate(visitDate.getDate() + 3);

  const reqVisit = {
    userId: buyerUser.id,
    body: {
      propertyId: property.id,
      preferredDate: visitDate.toISOString(),
      timeSlot: '11:00 AM - 01:00 PM',
      notes: 'Please ensure gate pass is pre-authorized.',
    },
  };
  const resVisit = createMockRes();
  await engagementController.requestSiteVisit(reqVisit, resVisit);
  assert.strictEqual(resVisit.getStatusCode(), 201);
  const createdVisit = resVisit.getResponseData().data;
  assert.ok(createdVisit.id);
  assert.strictEqual(createdVisit.status, 'REQUESTED');
  console.log('✓ Test 7 passed.');

  // Test 8: List Site Visits
  console.log('Test 8: Retrieve site visits list...');
  const reqListVisits = {
    userId: superAdminUser.id,
    userRole: ROLES.SUPER_ADMIN,
    query: {},
  };
  const resListVisits = createMockRes();
  await engagementController.getSiteVisits(reqListVisits, resListVisits);
  assert.strictEqual(resListVisits.getStatusCode(), 200);
  assert.ok(Array.isArray(resListVisits.getResponseData().data));
  console.log('✓ Test 8 passed.');

  // Test 9: Update Site Visit Status (ACCEPT/CONFIRM)
  console.log('Test 9: Accept/Confirm site visit booking...');
  const reqVisitUpdate = {
    params: { id: createdVisit.id },
    body: {
      status: 'ACCEPTED',
      remarks: 'Walkthrough confirmed. Sales executive assigned.',
    },
  };
  const resVisitUpdate = createMockRes();
  await engagementController.updateSiteVisitStatus(reqVisitUpdate, resVisitUpdate);
  assert.strictEqual(resVisitUpdate.getStatusCode(), 200);
  assert.strictEqual(resVisitUpdate.getResponseData().data.status, 'ACCEPTED');
  console.log('✓ Test 9 passed.');

  // Test 10: In-App Notifications
  console.log('Test 10: In-app notification center flow...');
  const reqNotif = { userId: buyerUser.id };
  const resNotif = createMockRes();
  await engagementController.getNotifications(reqNotif, resNotif);
  assert.strictEqual(resNotif.getStatusCode(), 200);
  const notifList = resNotif.getResponseData().data.notifications;
  assert.ok(Array.isArray(notifList));

  if (notifList.length > 0) {
    const notifId = notifList[0].id;
    const reqMark = { userId: buyerUser.id, params: { id: notifId } };
    const resMark = createMockRes();
    await engagementController.markNotificationRead(reqMark, resMark);
    assert.strictEqual(resMark.getStatusCode(), 200);
  }

  const reqMarkAll = { userId: buyerUser.id };
  const resMarkAll = createMockRes();
  await engagementController.markAllNotificationsRead(reqMarkAll, resMarkAll);
  assert.strictEqual(resMarkAll.getStatusCode(), 200);
  console.log('✓ Test 10 passed.');

  console.log('=== ALL 10 ENGAGEMENT & SITE VISIT TESTS COMPLETED SUCCESSFULLY ===');
}

runEngagementTests()
  .catch((err) => {
    console.error('Test run failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
