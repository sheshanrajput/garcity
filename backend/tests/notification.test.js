const assert = require('assert');
const prisma = require('../src/config/prisma');
const notificationService = require('../src/services/notification.service');
const notificationController = require('../src/controllers/notification.controller');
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

async function runNotificationTests() {
  console.log('--- STARTING NOTIFICATIONS, REMINDERS & ALERTS TESTS ---');

  // Test 1: Role protection check on reminder execution
  console.log('Test 1: Role protection on reminders cron trigger...');
  const reqBuyer = { user: { id: 'buyer-id' }, userRole: ROLES.BUYER };
  const resBuyer = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.SUPER_ADMIN)(reqBuyer, resBuyer, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Buyer must be blocked from triggering platform reminders');
  assert.strictEqual(resBuyer.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Find Seed Buyer, Super Admin, and Broker
  const buyerUser = await prisma.user.findFirst({
    where: { role: { name: 'BUYER' } },
  });
  const superAdminUser = await prisma.user.findFirst({
    where: { role: { name: 'SUPER_ADMIN' } },
  });
  const brokerUser = await prisma.user.findFirst({
    where: { role: { name: 'BROKER' } },
  });
  assert.ok(buyerUser, 'Seed buyer must exist');
  assert.ok(superAdminUser, 'Seed super admin must exist');

  // Test 2: Dispatch Email & SMS Simulation
  console.log('Test 2: Transactional Email & SMS simulation...');
  const emailRes = await notificationService.dispatchEmail({
    to: buyerUser.email,
    subject: 'Escrow Milestone Clearance Notice',
    template: 'PAYMENT_CLEARANCE',
  });
  assert.strictEqual(emailRes.status, 'DELIVERED');
  assert.strictEqual(emailRes.channel, 'EMAIL');

  const smsRes = await notificationService.dispatchSms({
    phone: '+91 98765 43210',
    message: 'GarCity: Your site walkthrough has been confirmed for 11 AM.',
  });
  assert.strictEqual(smsRes.status, 'DELIVERED');
  assert.strictEqual(smsRes.channel, 'SMS');
  console.log('✓ Test 2 passed.');

  // Test 3: Create In-App Notification
  console.log('Test 3: Dispatch In-App Notification...');
  const createdNotif = await notificationService.sendInAppNotification({
    userId: buyerUser.id,
    title: 'Platform System Alert',
    message: 'Security settings updated for your GarCity account.',
    type: 'SYSTEM',
    link: '/dashboard/buyer',
  });
  assert.ok(createdNotif.id);
  assert.strictEqual(createdNotif.isRead, false);
  console.log('✓ Test 3 passed.');

  // Test 4: Retrieve User Notifications with Unread Count
  console.log('Test 4: Retrieve user notifications...');
  const reqGet = {
    userId: buyerUser.id,
    query: { page: 1, limit: 10 },
  };
  const resGet = createMockRes();
  await notificationController.getNotifications(reqGet, resGet);
  assert.strictEqual(resGet.getStatusCode(), 200);
  const getJson = resGet.getResponseData().data;
  assert.ok(Array.isArray(getJson.notifications));
  assert.ok(getJson.unreadCount >= 1);
  console.log('✓ Test 4 passed.');

  // Test 5: Filter Notifications by Type
  console.log('Test 5: Filter notifications by type...');
  const reqFilter = {
    userId: buyerUser.id,
    query: { type: 'SYSTEM' },
  };
  const resFilter = createMockRes();
  await notificationController.getNotifications(reqFilter, resFilter);
  assert.strictEqual(resFilter.getStatusCode(), 200);
  const filteredList = resFilter.getResponseData().data.notifications;
  assert.ok(filteredList.every((n) => n.type === 'SYSTEM'));
  console.log('✓ Test 5 passed.');

  // Test 6: Mark Single Notification as Read
  console.log('Test 6: Mark single notification read...');
  const reqMark = {
    userId: buyerUser.id,
    params: { id: createdNotif.id },
  };
  const resMark = createMockRes();
  await notificationController.markAsRead(reqMark, resMark);
  assert.strictEqual(resMark.getStatusCode(), 200);
  assert.strictEqual(resMark.getResponseData().data.isRead, true);
  console.log('✓ Test 6 passed.');

  // Test 7: Mark All Notifications Read
  console.log('Test 7: Mark all notifications read...');
  const reqMarkAll = { userId: buyerUser.id };
  const resMarkAll = createMockRes();
  await notificationController.markAllAsRead(reqMarkAll, resMarkAll);
  assert.strictEqual(resMarkAll.getStatusCode(), 200);

  const unreadAfter = await prisma.notification.count({
    where: { userId: buyerUser.id, isRead: false },
  });
  assert.strictEqual(unreadAfter, 0);
  console.log('✓ Test 7 passed.');

  // Test 8: Delete Notification
  console.log('Test 8: Delete notification item...');
  const notifToDelete = await notificationService.sendInAppNotification({
    userId: buyerUser.id,
    title: 'Temporary Message',
    message: 'To be deleted.',
  });
  const reqDel = {
    userId: buyerUser.id,
    params: { id: notifToDelete.id },
  };
  const resDel = createMockRes();
  await notificationController.deleteNotification(reqDel, resDel);
  assert.strictEqual(resDel.getStatusCode(), 200);

  const checkDeleted = await prisma.notification.findUnique({
    where: { id: notifToDelete.id },
  });
  assert.strictEqual(checkDeleted, null);
  console.log('✓ Test 8 passed.');

  // Test 9: Automated Installment Due Reminders
  console.log('Test 9: Automated installment due reminder cycle...');
  // Find a booking and ensure an installment is due in 3 days
  const booking = await prisma.booking.findFirst({
    include: { installments: true },
  });
  if (booking && booking.installments.length > 0) {
    const dueSoonDate = new Date(Date.now() + 86400000 * 3);
    await prisma.installment.update({
      where: { id: booking.installments[0].id },
      data: { dueDate: dueSoonDate, status: 'PENDING' },
    });

    const reminderStats = await notificationService.processInstallmentReminders();
    assert.ok(reminderStats.processedUpcoming >= 1);
    assert.ok(reminderStats.totalDispatched >= 1);
  }
  console.log('✓ Test 9 passed.');

  // Test 10: Automated Site Visit Reminders & Admin Trigger Endpoint
  console.log('Test 10: Automated site visit walkthrough reminders & admin endpoint...');
  const property = await prisma.property.findFirst();
  if (property) {
    const visitDate = new Date(Date.now() + 3600000 * 6); // in 6 hours
    await prisma.siteVisit.create({
      data: {
        buyerId: buyerUser.id,
        propertyId: property.id,
        hostUserId: brokerUser ? brokerUser.id : superAdminUser.id,
        visitDate,
        timeSlot: '02:00 PM - 03:30 PM',
        status: 'ACCEPTED',
      },
    });
  }

  const reqRun = { userId: superAdminUser.id, userRole: ROLES.SUPER_ADMIN };
  const resRun = createMockRes();
  await notificationController.triggerRemindersRun(reqRun, resRun);
  assert.strictEqual(resRun.getStatusCode(), 200);
  assert.strictEqual(resRun.getResponseData().success, true);
  console.log('✓ Test 10 passed.');

  console.log('=== ALL 10 NOTIFICATIONS & REMINDERS TESTS COMPLETED SUCCESSFULLY ===');
}

runNotificationTests()
  .catch((err) => {
    console.error('Test run failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
