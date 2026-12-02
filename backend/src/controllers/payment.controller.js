const prisma = require('../config/prisma');
const paymentService = require('../services/payment.service');

/**
 * Initialize Payment Order
 * POST /api/payments/create-order
 */
async function createOrder(req, res) {
  try {
    const userId = req.userId;
    const { purpose, targetId, amount, notes = {} } = req.body;

    if (!purpose || !targetId || !amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Purpose, targetId, and positive payment amount are required',
      });
    }

    let bookingId = null;
    let consultationId = null;
    let targetDescription = 'Payment';
    const numAmount = Number(amount);

    if (purpose === 'BOOKING_TOKEN') {
      const booking = await prisma.booking.findUnique({
        where: { id: targetId },
        include: { property: true, unit: true },
      });
      if (!booking) {
        return res.status(404).json({ success: false, error: 'NotFound', message: 'Booking reservation not found' });
      }
      bookingId = booking.id;
      targetDescription = `Token advance for ${booking.property?.title || (booking.unit ? `Unit ${booking.unit.unitNumber}` : 'Reservation')}`;
    } else if (purpose === 'INSTALLMENT') {
      const installment = await prisma.installment.findUnique({
        where: { id: targetId },
        include: { booking: true },
      });
      if (!installment) {
        return res.status(404).json({ success: false, error: 'NotFound', message: 'Milestone installment not found' });
      }
      bookingId = installment.bookingId;
      notes.installmentId = installment.id;
      notes.installmentTitle = installment.title;
      targetDescription = `Milestone: ${installment.title}`;
    } else if (purpose === 'CONSULTATION') {
      const consultation = await prisma.legalConsultation.findUnique({
        where: { id: targetId },
      });
      if (!consultation) {
        return res.status(404).json({ success: false, error: 'NotFound', message: 'Legal consultation not found' });
      }
      consultationId = consultation.id;
      targetDescription = `Legal Retainer Fee for ${consultation.title}`;
    }

    // Create Razorpay standard order payload
    const orderPayload = await paymentService.createGatewayOrder({
      amount: numAmount,
      currency: 'INR',
      receipt: `rcpt_${targetId.substring(0, 8)}_${Date.now().toString().slice(-4)}`,
      notes: {
        ...notes,
        userId,
        purpose,
        targetId,
      },
    });

    // Save INITIATED payment record in DB
    const payment = await prisma.payment.create({
      data: {
        userId,
        bookingId,
        consultationId,
        orderId: orderPayload.id,
        amount: numAmount,
        currency: 'INR',
        status: 'INITIATED',
        paymentGateway: 'RAZORPAY',
        gatewayResponse: orderPayload,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Razorpay payment order initialized',
      data: {
        order: orderPayload,
        paymentId: payment.id,
        keyId: paymentService.RAZORPAY_KEY_ID,
        amount: numAmount,
        currency: 'INR',
        description: targetDescription,
      },
    });
  } catch (error) {
    console.error('createOrder error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: error.message || 'Failed to initialize payment gateway order',
    });
  }
}

/**
 * Verify Razorpay Payment Signature and Settle Payment
 * POST /api/payments/verify
 */
async function verifyPayment(req, res) {
  try {
    const userId = req.userId;
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      paymentMethod = 'RAZORPAY_ONLINE',
    } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Order ID, Payment ID, and cryptographic Signature are required',
      });
    }

    // Find the initiated payment record
    const payment = await prisma.payment.findUnique({
      where: { orderId: razorpayOrderId },
      include: {
        booking: { include: { property: true, unit: true } },
        consultation: true,
      },
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'No initiated payment found for the provided order ID',
      });
    }

    // Verify HMAC-SHA256 signature
    const isValid = paymentService.verifyPaymentSignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    });

    if (!isValid) {
      // Record failure
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'FAILED',
          gatewayResponse: {
            ...payment.gatewayResponse,
            error: 'Signature verification mismatch',
            failedAt: new Date().toISOString(),
          },
        },
      });

      return res.status(400).json({
        success: false,
        error: 'SignatureVerificationFailed',
        message: 'Cryptographic payment signature verification failed. Transaction flagged.',
      });
    }

    // Execute atomic settlement
    const receiptCode = `GC-RCPT-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Update Payment record to SUCCESS
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'SUCCESS',
          transactionRef: razorpayPaymentId,
          paymentMethod,
          receiptUrl: `/receipts/${payment.id}`,
          gatewayResponse: {
            razorpayOrderId,
            razorpayPaymentId,
            verified: true,
            receiptCode,
            settledAt: new Date().toISOString(),
          },
        },
      });

      // 2. Settle Booking / Installment
      if (payment.bookingId) {
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: {
            status: 'CONFIRMED',
            tokenAmountPaid: { increment: payment.amount },
          },
        });

        // Check if an installment was linked via gateway notes
        const installmentId = payment.gatewayResponse?.notes?.installmentId;
        if (installmentId) {
          await tx.installment.update({
            where: { id: installmentId },
            data: {
              status: 'PAID',
              paidDate: new Date(),
              paymentReference: razorpayPaymentId,
            },
          });
        }
      }

      // 3. Settle Legal Consultation Fee
      if (payment.consultationId) {
        await tx.legalConsultation.update({
          where: { id: payment.consultationId },
          data: {
            status: 'ACCEPTED',
          },
        });
      }

      return updatedPayment;
    });

    // Send In-App Notification
    await prisma.notification.create({
      data: {
        userId,
        title: `Payment Cleared: ₹${Number(payment.amount).toLocaleString('en-IN')}`,
        message: `Your payment of ₹${Number(payment.amount).toLocaleString('en-IN')} has been authorized. Ref: ${razorpayPaymentId}`,
        type: 'PAYMENT',
        link: `/receipts/${payment.id}`,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Payment verified and settled successfully',
      data: {
        paymentId: result.id,
        orderId: razorpayOrderId,
        transactionRef: razorpayPaymentId,
        amount: Number(result.amount),
        status: 'SUCCESS',
        receiptCode,
        receiptUrl: `/receipts/${result.id}`,
      },
    });
  } catch (error) {
    console.error('verifyPayment error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to verify payment',
    });
  }
}

/**
 * Handle Razorpay Webhook Events
 * POST /api/payments/webhook
 */
async function handleWebhook(req, res) {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const event = req.body;

    if (!signature) {
      return res.status(400).json({ success: false, error: 'Signature missing' });
    }

    const isValid = paymentService.verifyWebhookSignature(event, signature);
    if (!isValid) {
      return res.status(400).json({ success: false, error: 'Invalid webhook signature' });
    }

    const eventName = event.event;
    console.log(`Razorpay Webhook Event Received: ${eventName}`);

    if (eventName === 'payment.captured' || eventName === 'order.paid') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const paymentId = paymentEntity?.id;

      if (orderId) {
        const paymentRecord = await prisma.payment.findUnique({ where: { orderId } });
        if (paymentRecord && paymentRecord.status !== 'SUCCESS') {
          await prisma.payment.update({
            where: { orderId },
            data: {
              status: 'SUCCESS',
              transactionRef: paymentId,
              gatewayResponse: event,
            },
          });
        }
      }
    } else if (eventName === 'payment.failed') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      if (orderId) {
        await prisma.payment.update({
          where: { orderId },
          data: {
            status: 'FAILED',
            gatewayResponse: event,
          },
        });
      }
    }

    return res.status(200).json({ success: true, received: true });
  } catch (error) {
    console.error('handleWebhook error:', error);
    return res.status(500).json({ success: false, error: 'Webhook processing error' });
  }
}

/**
 * Retrieve Comprehensive Digital Receipt
 * GET /api/payments/:id/receipt
 */
async function getReceipt(req, res) {
  try {
    const { id } = req.params;

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            profile: true,
          },
        },
        booking: {
          include: {
            property: true,
            unit: {
              include: {
                floor: {
                  include: {
                    tower: {
                      include: { project: true },
                    },
                  },
                },
              },
            },
          },
        },
        consultation: {
          include: {
            consultant: { select: { email: true, profile: true } },
          },
        },
      },
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Payment record not found',
      });
    }

    const receiptData = {
      receiptNumber: `GC-VOUCHER-${payment.id.substring(0, 8).toUpperCase()}`,
      issuedDate: payment.createdAt,
      status: payment.status,
      currency: payment.currency,
      amount: Number(payment.amount),
      paymentMethod: payment.paymentMethod || 'RAZORPAY_ONLINE',
      gateway: payment.paymentGateway,
      orderId: payment.orderId,
      transactionRef: payment.transactionRef || 'N/A',
      remitter: {
        name: payment.user?.profile
          ? `${payment.user.profile.firstName} ${payment.user.profile.lastName || ''}`
          : 'Garcity Registered Client',
        email: payment.user?.email,
        phone: payment.user?.phone,
      },
      itemDetails: payment.booking
        ? {
            type: 'PROPERTY_RESERVATION',
            reference: payment.booking.bookingReference,
            title:
              payment.booking.property?.title ||
              (payment.booking.unit
                ? `Unit ${payment.booking.unit.unitNumber} (${payment.booking.unit.configuration})`
                : 'Real Estate Reservation'),
            totalValue: Number(payment.booking.totalAmount),
            totalPaidToDate: Number(payment.booking.tokenAmountPaid),
          }
        : payment.consultation
        ? {
            type: 'LEGAL_CONSULTATION',
            reference: payment.consultation.id,
            title: `Legal Advice: ${payment.consultation.title}`,
            consultant: payment.consultation.consultant?.email,
          }
        : {
            type: 'PLATFORM_SERVICE',
            title: 'GarCity Digital Settlement',
          },
      securitySeal: 'VERIFIED_DIGITAL_SIGNATURE_256_BIT',
    };

    return res.status(200).json({
      success: true,
      data: receiptData,
    });
  } catch (error) {
    console.error('getReceipt error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to generate payment receipt voucher',
    });
  }
}

/**
 * Development & Testing Mock Payment Settlement
 * POST /api/payments/mock-complete
 */
async function simulateMockPayment(req, res) {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required' });
    }

    const payment = await prisma.payment.findUnique({ where: { orderId } });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment order not found' });
    }

    const mockPaymentId = `pay_mock_${Date.now().toString(36)}`;
    const mockSignature = paymentService.generateTestSignature(orderId, mockPaymentId);

    // Call verify logic
    req.body = {
      razorpayOrderId: orderId,
      razorpayPaymentId: mockPaymentId,
      razorpaySignature: mockSignature,
      paymentMethod: 'SANDBOX_SIMULATED',
    };

    return verifyPayment(req, res);
  } catch (error) {
    console.error('simulateMockPayment error:', error);
    return res.status(500).json({ success: false, message: 'Simulation error' });
  }
}

module.exports = {
  createOrder,
  verifyPayment,
  handleWebhook,
  getReceipt,
  simulateMockPayment,
};
