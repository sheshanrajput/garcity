const crypto = require('crypto');

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_garcity_demo_key';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'rzp_secret_garcity_demo_secret';
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_webhook_garcity_secret_2026';
const RAZORPAY_MODE = process.env.RAZORPAY_MODE || 'sandbox';

/**
 * Create a new payment gateway order (Razorpay standard)
 */
async function createGatewayOrder({ amount, currency = 'INR', receipt, notes = {} }) {
  if (!amount || Number(amount) <= 0) {
    throw new Error('Valid order amount is required');
  }

  const amountInPaise = Math.round(Number(amount) * 100);
  const receiptId = receipt || `rcpt_${Date.now().toString(36)}`;
  const orderId = `order_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`;

  // Return compliant order payload
  return {
    id: orderId,
    entity: 'order',
    amount: amountInPaise,
    amount_paid: 0,
    amount_due: amountInPaise,
    currency,
    receipt: receiptId,
    status: 'created',
    attempts: 0,
    notes,
    created_at: Math.floor(Date.now() / 1000),
    keyId: RAZORPAY_KEY_ID,
    isMock: RAZORPAY_MODE === 'sandbox',
  };
}

/**
 * Verify Razorpay payment signature
 * HMAC SHA256(order_id + "|" + razorpay_payment_id, secret)
 */
function verifyPaymentSignature({ orderId, paymentId, signature }) {
  if (!orderId || !paymentId || !signature) {
    return false;
  }

  const secret = RAZORPAY_KEY_SECRET;
  const payload = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  // Exact HMAC match
  if (expectedSignature === signature) {
    return true;
  }

  // Developer mock signature fallback for sandbox testing
  if (RAZORPAY_MODE === 'sandbox' && signature === `mock_sig_${paymentId}`) {
    return true;
  }

  return false;
}

/**
 * Generate valid signature for mock/dev client testing
 */
function generateTestSignature(orderId, paymentId) {
  const secret = RAZORPAY_KEY_SECRET;
  const payload = `${orderId}|${paymentId}`;
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

/**
 * Verify Razorpay Webhook signature
 */
function verifyWebhookSignature(rawBody, signature, secretOverride) {
  if (!rawBody || !signature) {
    return false;
  }

  const secret = secretOverride || RAZORPAY_WEBHOOK_SECRET;
  const bodyString = typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody);
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(bodyString)
    .digest('hex');

  return expectedSignature === signature;
}

module.exports = {
  RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET,
  createGatewayOrder,
  verifyPaymentSignature,
  generateTestSignature,
  verifyWebhookSignature,
};
