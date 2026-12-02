const assert = require('assert');
const prisma = require('../src/config/prisma');
const paymentService = require('../src/services/payment.service');
const paymentController = require('../src/controllers/payment.controller');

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

async function runPaymentTests() {
  console.log('--- STARTING RAZORPAY GATEWAY & RECEIPTS TESTS ---');

  // Test 1: Razorpay Order Creation Service
  console.log('Test 1: Razorpay order creation service...');
  const order = await paymentService.createGatewayOrder({
    amount: 50000,
    currency: 'INR',
    receipt: 'test_rcpt_001',
    notes: { type: 'TOKEN_ADVANCE' },
  });
  assert.ok(order.id.startsWith('order_'));
  assert.strictEqual(order.amount, 5000000); // 50000 in paise
  assert.strictEqual(order.currency, 'INR');
  assert.strictEqual(order.status, 'created');
  console.log('✓ Test 1 passed.');

  // Test 2: Cryptographic Signature Verification
  console.log('Test 2: HMAC-SHA256 signature verification...');
  const testOrderId = 'order_test_12345';
  const testPaymentId = 'pay_test_99887';
  const validSignature = paymentService.generateTestSignature(testOrderId, testPaymentId);

  const isVerified = paymentService.verifyPaymentSignature({
    orderId: testOrderId,
    paymentId: testPaymentId,
    signature: validSignature,
  });
  assert.strictEqual(isVerified, true, 'Valid signature must verify');

  const isForged = paymentService.verifyPaymentSignature({
    orderId: testOrderId,
    paymentId: testPaymentId,
    signature: 'forged_fake_signature_abc123',
  });
  assert.strictEqual(isForged, false, 'Forged signature must be rejected');
  console.log('✓ Test 2 passed.');

  // Test 3: Webhook Signature Verification
  console.log('Test 3: Webhook HMAC-SHA256 signature verification...');
  const webhookBody = JSON.stringify({ event: 'payment.captured', id: 'evt_1' });
  const webhookSecret = 'test_webhook_secret_123';
  const crypto = require('crypto');
  const validWebhookSig = crypto
    .createHmac('sha256', webhookSecret)
    .update(webhookBody)
    .digest('hex');

  const isValidWebhook = paymentService.verifyWebhookSignature(webhookBody, validWebhookSig, webhookSecret);
  assert.strictEqual(isValidWebhook, true);

  const isBadWebhook = paymentService.verifyWebhookSignature(webhookBody, 'invalid_sig', webhookSecret);
  assert.strictEqual(isBadWebhook, false);
  console.log('✓ Test 3 passed.');

  // Find Seed Buyer and Booking
  const buyerUser = await prisma.user.findFirst({
    where: { role: { name: 'BUYER' } },
  });
  assert.ok(buyerUser, 'Seed buyer must exist');

  const booking = await prisma.booking.findFirst({
    include: { installments: true },
  });
  assert.ok(booking, 'At least one booking must exist from seed/Phase 19');

  // Test 4: Controller Validation on Order Creation
  console.log('Test 4: Order initialization validation...');
  const reqInvalid = {
    userId: buyerUser.id,
    body: { purpose: 'BOOKING_TOKEN' }, // Missing targetId and amount
  };
  const resInvalid = createMockRes();
  await paymentController.createOrder(reqInvalid, resInvalid);
  assert.strictEqual(resInvalid.getStatusCode(), 400);
  assert.strictEqual(resInvalid.getResponseData().success, false);
  console.log('✓ Test 4 passed.');

  // Test 5: Initialize Order for Booking Token
  console.log('Test 5: Create Razorpay order for booking advance...');
  const reqOrder = {
    userId: buyerUser.id,
    body: {
      purpose: 'BOOKING_TOKEN',
      targetId: booking.id,
      amount: 75000,
    },
  };
  const resOrder = createMockRes();
  await paymentController.createOrder(reqOrder, resOrder);
  assert.strictEqual(resOrder.getStatusCode(), 201);
  const orderRes = resOrder.getResponseData().data;
  assert.ok(orderRes.order.id);
  assert.strictEqual(orderRes.amount, 75000);
  assert.ok(orderRes.paymentId);
  console.log('✓ Test 5 passed.');

  // Test 6: Verify Payment Rejection on Bad Signature
  console.log('Test 6: Reject forged payment signature...');
  const reqBadVerify = {
    userId: buyerUser.id,
    body: {
      razorpayOrderId: orderRes.order.id,
      razorpayPaymentId: 'pay_tampered_001',
      razorpaySignature: 'bad_signature_hex_code',
    },
  };
  const resBadVerify = createMockRes();
  await paymentController.verifyPayment(reqBadVerify, resBadVerify);
  assert.strictEqual(resBadVerify.getStatusCode(), 400);
  assert.strictEqual(resBadVerify.getResponseData().error, 'SignatureVerificationFailed');

  // Verify payment was recorded as FAILED
  const failedPayment = await prisma.payment.findUnique({ where: { orderId: orderRes.order.id } });
  assert.strictEqual(failedPayment.status, 'FAILED');
  console.log('✓ Test 6 passed.');

  // Test 7: Settle Payment with Valid Cryptographic Signature
  console.log('Test 7: Settle payment with valid Razorpay cryptographic signature...');
  const validPaymentId = `pay_valid_${Date.now().toString(36)}`;
  const validPaymentSig = paymentService.generateTestSignature(orderRes.order.id, validPaymentId);

  const reqGoodVerify = {
    userId: buyerUser.id,
    body: {
      razorpayOrderId: orderRes.order.id,
      razorpayPaymentId: validPaymentId,
      razorpaySignature: validPaymentSig,
      paymentMethod: 'UPI',
    },
  };
  const resGoodVerify = createMockRes();
  await paymentController.verifyPayment(reqGoodVerify, resGoodVerify);
  assert.strictEqual(resGoodVerify.getStatusCode(), 200);
  const verifyResult = resGoodVerify.getResponseData().data;
  assert.strictEqual(verifyResult.status, 'SUCCESS');
  assert.strictEqual(verifyResult.transactionRef, validPaymentId);
  assert.ok(verifyResult.receiptUrl);

  // Check DB state
  const settledPayment = await prisma.payment.findUnique({ where: { orderId: orderRes.order.id } });
  assert.strictEqual(settledPayment.status, 'SUCCESS');
  console.log('✓ Test 7 passed.');

  // Test 8: Milestone Installment Payment Settlement
  if (booking.installments && booking.installments.length > 0) {
    console.log('Test 8: Milestone installment Razorpay flow...');
    const targetInstallment = booking.installments[0];
    const reqInstOrder = {
      userId: buyerUser.id,
      body: {
        purpose: 'INSTALLMENT',
        targetId: targetInstallment.id,
        amount: Number(targetInstallment.amount),
      },
    };
    const resInstOrder = createMockRes();
    await paymentController.createOrder(reqInstOrder, resInstOrder);
    assert.strictEqual(resInstOrder.getStatusCode(), 201);
    const instOrderData = resInstOrder.getResponseData().data;

    // Simulate mock complete
    const reqMock = {
      body: { orderId: instOrderData.order.id },
      userId: buyerUser.id,
    };
    const resMock = createMockRes();
    await paymentController.simulateMockPayment(reqMock, resMock);
    assert.strictEqual(resMock.getStatusCode(), 200);
    assert.strictEqual(resMock.getResponseData().data.status, 'SUCCESS');
    console.log('✓ Test 8 passed.');
  }

  // Test 9: Webhook processing
  console.log('Test 9: Webhook handling for captured events...');
  const webhookOrder = await paymentService.createGatewayOrder({ amount: 25000 });
  const pendingWebhookPayment = await prisma.payment.create({
    data: {
      userId: buyerUser.id,
      orderId: webhookOrder.id,
      amount: 25000,
      status: 'INITIATED',
    },
  });

  const webhookPayload = {
    event: 'payment.captured',
    payload: {
      payment: {
        entity: {
          id: 'pay_webhook_captured_998',
          order_id: webhookOrder.id,
          amount: 2500000,
          status: 'captured',
        },
      },
    },
  };
  const webhookSig = paymentService.generateTestSignature ? crypto
    .createHmac('sha256', paymentService.RAZORPAY_WEBHOOK_SECRET)
    .update(JSON.stringify(webhookPayload))
    .digest('hex') : '';

  const reqWebhook = {
    headers: { 'x-razorpay-signature': webhookSig },
    body: webhookPayload,
  };
  const resWebhook = createMockRes();
  await paymentController.handleWebhook(reqWebhook, resWebhook);
  assert.strictEqual(resWebhook.getStatusCode(), 200);

  const updatedWebhookPayment = await prisma.payment.findUnique({
    where: { orderId: webhookOrder.id },
  });
  assert.strictEqual(updatedWebhookPayment.status, 'SUCCESS');
  console.log('✓ Test 9 passed.');

  // Test 10: Digital Payment Receipt Retrieval
  console.log('Test 10: Digital payment receipt voucher generation...');
  const reqReceipt = { params: { id: settledPayment.id } };
  const resReceipt = createMockRes();
  await paymentController.getReceipt(reqReceipt, resReceipt);
  assert.strictEqual(resReceipt.getStatusCode(), 200);
  const receipt = resReceipt.getResponseData().data;
  assert.ok(receipt.receiptNumber.startsWith('GC-VOUCHER-'));
  assert.strictEqual(receipt.status, 'SUCCESS');
  assert.strictEqual(receipt.orderId, orderRes.order.id);
  assert.strictEqual(receipt.securitySeal, 'VERIFIED_DIGITAL_SIGNATURE_256_BIT');
  console.log('✓ Test 10 passed.');

  console.log('=== ALL 10 RAZORPAY GATEWAY & RECEIPTS TESTS COMPLETED SUCCESSFULLY ===');
}

runPaymentTests()
  .catch((err) => {
    console.error('Test run failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
