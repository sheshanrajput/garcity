const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');

// Public Webhook handler (verified by HMAC-SHA256 signature)
router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);

// Public Receipt View (for printable verification links)
router.get('/:id/receipt', paymentController.getReceipt);

// Authenticated Gateway Endpoints
router.use(authenticate, requireApproved);

router.post('/create-order', paymentController.createOrder);
router.post('/verify', paymentController.verifyPayment);
router.post('/mock-complete', paymentController.simulateMockPayment);

module.exports = router;
