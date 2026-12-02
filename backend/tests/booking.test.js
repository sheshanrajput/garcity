const assert = require('assert');
const prisma = require('../src/config/prisma');
const bookingController = require('../src/controllers/booking.controller');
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

async function runBookingTests() {
  console.log('--- STARTING BOOKINGS, INSTALLMENTS & TRANSACTIONS TESTS ---');

  // Test 1: Role protection check for status updates and manual offline payments
  console.log('Test 1: Role check on booking status modification...');
  const reqBuyerRole = { user: { id: 'buyer-id' }, userRole: ROLES.BUYER };
  const resBuyerRole = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.SUPER_ADMIN, ROLES.DEVELOPER, ROLES.SELLER)(reqBuyerRole, resBuyerRole, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Buyer must be blocked from updating booking status');
  assert.strictEqual(resBuyerRole.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Find Seed Users, Property & Unit
  const buyerUser = await prisma.user.findFirst({
    where: { role: { name: 'BUYER' } },
  });
  const superAdminUser = await prisma.user.findFirst({
    where: { role: { name: 'SUPER_ADMIN' } },
  });
  const sellerUser = await prisma.user.findFirst({
    where: { role: { name: 'SELLER' } },
  });
  const property = await prisma.property.findFirst({
    where: { approvalStatus: 'APPROVED' },
  });
  const unit = await prisma.unit.findFirst({
    where: { status: 'AVAILABLE' },
    include: {
      floor: {
        include: {
          tower: {
            include: { project: true },
          },
        },
      },
    },
  });

  assert.ok(buyerUser, 'Seed buyer must exist');
  assert.ok(superAdminUser, 'Seed super admin must exist');
  assert.ok(property, 'Seed property must exist');

  // Test 2: Validation check on create booking
  console.log('Test 2: Validation on booking creation without target...');
  const reqInvalid = {
    userId: buyerUser.id,
    userRole: ROLES.BUYER,
    body: { tokenAmountPaid: 50000 },
  };
  const resInvalid = createMockRes();
  await bookingController.createBooking(reqInvalid, resInvalid);
  assert.strictEqual(resInvalid.getStatusCode(), 400);
  assert.strictEqual(resInvalid.getResponseData().success, false);
  console.log('✓ Test 2 passed.');

  // Ensure property is set to available before test booking
  await prisma.property.update({
    where: { id: property.id },
    data: { isAvailable: true },
  });

  // Test 3: Create Property Booking with Token Advance
  console.log('Test 3: Create property booking with token payment & schedule...');
  const reqBooking = {
    userId: buyerUser.id,
    userRole: ROLES.BUYER,
    body: {
      propertyId: property.id,
      tokenAmountPaid: 200000,
      paymentMethod: 'NETBANKING',
      notes: 'Customer token advance via HDFC Netbanking.',
    },
  };
  const resBooking = createMockRes();
  await bookingController.createBooking(reqBooking, resBooking);
  assert.strictEqual(resBooking.getStatusCode(), 201);
  const createdBooking = resBooking.getResponseData().data;
  assert.ok(createdBooking.id);
  assert.ok(createdBooking.bookingReference.startsWith('GC-BK-'));
  assert.strictEqual(createdBooking.status, 'CONFIRMED');
  assert.strictEqual(Number(createdBooking.tokenAmountPaid), 200000);
  assert.strictEqual(createdBooking.installments.length, 4, 'Must create 4 milestone installments');
  assert.strictEqual(createdBooking.installments[0].status, 'PAID', 'First installment must be marked PAID');
  assert.strictEqual(createdBooking.payments.length, 1, 'Payment transaction must be logged');

  // Verify property is locked
  const updatedProp = await prisma.property.findUnique({ where: { id: property.id } });
  assert.strictEqual(updatedProp.isAvailable, false, 'Property must be locked after booking');
  console.log('✓ Test 3 passed.');

  // Test 4: Retrieve Bookings for Super Admin and Buyer
  console.log('Test 4: Retrieve bookings by role...');
  const reqAdminList = {
    userId: superAdminUser.id,
    userRole: ROLES.SUPER_ADMIN,
    query: { page: 1, limit: 10 },
  };
  const resAdminList = createMockRes();
  await bookingController.getBookings(reqAdminList, resAdminList);
  assert.strictEqual(resAdminList.getStatusCode(), 200);
  assert.ok(Array.isArray(resAdminList.getResponseData().data));
  assert.ok(resAdminList.getResponseData().data.length > 0);

  const reqBuyerList = {
    userId: buyerUser.id,
    userRole: ROLES.BUYER,
    query: {},
  };
  const resBuyerList = createMockRes();
  await bookingController.getBookings(reqBuyerList, resBuyerList);
  assert.strictEqual(resBuyerList.getStatusCode(), 200);
  console.log('✓ Test 4 passed.');

  // Test 5: Get Single Booking by ID
  console.log('Test 5: Retrieve booking details with milestones and payments...');
  const reqGetOne = {
    params: { id: createdBooking.id },
    userId: buyerUser.id,
    userRole: ROLES.BUYER,
  };
  const resGetOne = createMockRes();
  await bookingController.getBookingById(reqGetOne, resGetOne);
  assert.strictEqual(resGetOne.getStatusCode(), 200);
  assert.strictEqual(resGetOne.getResponseData().data.id, createdBooking.id);
  console.log('✓ Test 5 passed.');

  // Test 6: Record Milestone Installment Payment (Milestone 2)
  console.log('Test 6: Pay milestone 2 installment...');
  const milestone2 = createdBooking.installments[1];
  assert.ok(milestone2, 'Milestone 2 must exist');
  assert.strictEqual(milestone2.status, 'PENDING');

  const reqPay = {
    params: { id: createdBooking.id, installmentId: milestone2.id },
    userId: buyerUser.id,
    body: {
      amount: milestone2.amount,
      paymentMethod: 'UPI',
      transactionRef: 'UPI-AXIS-99882233',
    },
  };
  const resPay = createMockRes();
  await bookingController.recordInstallmentPayment(reqPay, resPay);
  assert.strictEqual(resPay.getStatusCode(), 200);
  assert.strictEqual(resPay.getResponseData().data.installment.status, 'PAID');
  assert.strictEqual(resPay.getResponseData().data.installment.paymentReference, 'UPI-AXIS-99882233');
  console.log('✓ Test 6 passed.');

  // Test 7: Update Booking Status & Inventory Release
  console.log('Test 7: Cancel booking and verify automatic inventory release...');
  const reqCancel = {
    params: { id: createdBooking.id },
    body: { status: 'CANCELLED', notes: 'Client cancelled reservation prior to casting.' },
  };
  const resCancel = createMockRes();
  await bookingController.updateBookingStatus(reqCancel, resCancel);
  assert.strictEqual(resCancel.getStatusCode(), 200);
  assert.strictEqual(resCancel.getResponseData().data.status, 'CANCELLED');

  // Verify property is released
  const releasedProp = await prisma.property.findUnique({ where: { id: property.id } });
  assert.strictEqual(releasedProp.isAvailable, true, 'Property must be released back to available');
  console.log('✓ Test 7 passed.');

  // Test 8: Unit Booking on Developer Project
  if (unit) {
    console.log('Test 8: Unit booking on developer project inventory...');
    const reqUnitBooking = {
      userId: buyerUser.id,
      userRole: ROLES.BUYER,
      body: {
        unitId: unit.id,
        tokenAmountPaid: 100000,
        paymentMethod: 'CREDIT_CARD',
      },
    };
    const resUnitBooking = createMockRes();
    await bookingController.createBooking(reqUnitBooking, resUnitBooking);
    assert.strictEqual(resUnitBooking.getStatusCode(), 201);
    const unitBooking = resUnitBooking.getResponseData().data;
    assert.ok(unitBooking.unitId === unit.id);

    // Verify unit status is now BOOKED
    const updatedUnit = await prisma.unit.findUnique({ where: { id: unit.id } });
    assert.strictEqual(updatedUnit.status, 'BOOKED');
    console.log('✓ Test 8 passed.');
  } else {
    console.log('Skipping Test 8 (no available unit found in seed).');
  }

  // Test 9: Get Financial Transactions Ledger & Volume Aggregates
  console.log('Test 9: Retrieve transactions financial ledger...');
  const reqTxn = {
    userId: superAdminUser.id,
    userRole: ROLES.SUPER_ADMIN,
    query: { page: 1, limit: 10 },
  };
  const resTxn = createMockRes();
  await bookingController.getTransactions(reqTxn, resTxn);
  assert.strictEqual(resTxn.getStatusCode(), 200);
  assert.ok(Array.isArray(resTxn.getResponseData().data));
  assert.ok(resTxn.getResponseData().summary.totalGrossVolume > 0);
  assert.ok(resTxn.getResponseData().summary.totalSuccessfulVolume > 0);
  console.log('✓ Test 9 passed.');

  // Test 10: Record Manual Offline Transaction
  console.log('Test 10: Record manual offline bank draft payment...');
  const reqManual = {
    body: {
      buyerId: buyerUser.id,
      bookingId: createdBooking.id,
      amount: 150000,
      paymentMethod: 'DEMAND_DRAFT',
      transactionRef: 'DD-SBI-55443322',
      receiptUrl: '/receipts/offline-dd-55443322.pdf',
    },
  };
  const resManual = createMockRes();
  await bookingController.recordManualTransaction(reqManual, resManual);
  assert.strictEqual(resManual.getStatusCode(), 201);
  assert.strictEqual(resManual.getResponseData().data.paymentMethod, 'DEMAND_DRAFT');
  assert.strictEqual(resManual.getResponseData().data.paymentGateway, 'MANUAL_OFFLINE');
  console.log('✓ Test 10 passed.');

  console.log('=== ALL 10 BOOKINGS & TRANSACTIONS TESTS COMPLETED SUCCESSFULLY ===');
}

runBookingTests()
  .catch((err) => {
    console.error('Test run failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
