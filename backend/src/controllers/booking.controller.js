const prisma = require('../config/prisma');

/**
 * Helper to generate human-readable booking reference
 */
function generateBookingReference() {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `GC-BK-${timestamp}-${random}`;
}

/**
 * Helper to generate human-readable transaction / order reference
 */
function generateOrderReference(prefix = 'GC-ORD') {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Create Property or Unit Booking with Token Advance & Installment Schedule
 * POST /api/bookings
 */
async function createBooking(req, res) {
  try {
    const userId = req.userId;
    const userRole = req.userRole;
    const {
      propertyId,
      unitId,
      buyerId: requestedBuyerId,
      tokenAmountPaid = 0,
      paymentMethod = 'NETBANKING',
      notes,
      customInstallments,
    } = req.body;

    const buyerId = (userRole === 'SUPER_ADMIN' && requestedBuyerId) ? requestedBuyerId : userId;

    if (!propertyId && !unitId) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Either propertyId or unitId must be provided to create a reservation',
      });
    }

    let totalAmount = 0;
    let targetTitle = 'Listing';
    let targetOwnerId = null;
    let propertyRecord = null;
    let unitRecord = null;

    if (propertyId) {
      propertyRecord = await prisma.property.findUnique({
        where: { id: propertyId },
      });

      if (!propertyRecord) {
        return res.status(404).json({
          success: false,
          error: 'NotFound',
          message: 'Target property listing was not found',
        });
      }

      if (!propertyRecord.isAvailable) {
        return res.status(400).json({
          success: false,
          error: 'NotAvailable',
          message: 'Target property is currently not available for booking',
        });
      }

      totalAmount = Number(propertyRecord.price);
      targetTitle = propertyRecord.title;
      targetOwnerId = propertyRecord.sellerId;
    } else if (unitId) {
      unitRecord = await prisma.unit.findUnique({
        where: { id: unitId },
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

      if (!unitRecord) {
        return res.status(404).json({
          success: false,
          error: 'NotFound',
          message: 'Target project unit was not found',
        });
      }

      if (unitRecord.status === 'SOLD' || unitRecord.status === 'BOOKED') {
        return res.status(400).json({
          success: false,
          error: 'NotAvailable',
          message: `Target unit ${unitRecord.unitNumber} is already marked as ${unitRecord.status}`,
        });
      }

      totalAmount = Number(unitRecord.price);
      targetTitle = `Unit ${unitRecord.unitNumber} (${unitRecord.configuration}) in ${unitRecord.floor.tower.project.name}`;
      targetOwnerId = unitRecord.floor.tower.project.developerId;
    }

    const tokenPaidNum = Number(tokenAmountPaid) || 0;
    if (tokenPaidNum > totalAmount) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Token advance cannot exceed total property value',
      });
    }

    const bookingReference = generateBookingReference();
    const initialStatus = tokenPaidNum > 0 ? 'CONFIRMED' : 'PENDING';

    // Execute atomic creation & resource reservation
    const booking = await prisma.$transaction(async (tx) => {
      // 1. Create booking record
      const createdBooking = await tx.booking.create({
        data: {
          buyerId,
          propertyId: propertyId || null,
          unitId: unitId || null,
          bookingReference,
          totalAmount,
          tokenAmountPaid: tokenPaidNum,
          status: initialStatus,
          notes: notes ? notes.trim() : null,
        },
      });

      // 2. Lock unit or property
      if (propertyId) {
        await tx.property.update({
          where: { id: propertyId },
          data: { isAvailable: false },
        });
      } else if (unitId) {
        await tx.unit.update({
          where: { id: unitId },
          data: { status: initialStatus === 'CONFIRMED' ? 'BOOKED' : 'RESERVED' },
        });
      }

      // 3. Generate Installment Milestones
      if (Array.isArray(customInstallments) && customInstallments.length > 0) {
        for (let i = 0; i < customInstallments.length; i++) {
          const item = customInstallments[i];
          await tx.installment.create({
            data: {
              bookingId: createdBooking.id,
              installmentNumber: i + 1,
              title: item.title || `Milestone ${i + 1}`,
              amount: Number(item.amount),
              dueDate: new Date(item.dueDate || Date.now() + 86400000 * 30 * (i + 1)),
              status: item.status || 'PENDING',
            },
          });
        }
      } else {
        // Standard 4-Tier Milestones
        const remainingAfterToken = Math.max(0, totalAmount - tokenPaidNum);
        const milestone2Amount = Math.round(remainingAfterToken * 0.35);
        const milestone3Amount = Math.round(remainingAfterToken * 0.35);
        const milestone4Amount = Math.max(0, remainingAfterToken - milestone2Amount - milestone3Amount);

        // Milestone 1: Token Advance
        await tx.installment.create({
          data: {
            bookingId: createdBooking.id,
            installmentNumber: 1,
            title: 'Token Advance & Booking Registration',
            amount: tokenPaidNum > 0 ? tokenPaidNum : Math.round(totalAmount * 0.1),
            dueDate: new Date(),
            status: tokenPaidNum > 0 ? 'PAID' : 'PENDING',
            paidDate: tokenPaidNum > 0 ? new Date() : null,
            paymentReference: tokenPaidNum > 0 ? bookingReference : null,
          },
        });

        // Milestone 2: Foundation & Plinth
        await tx.installment.create({
          data: {
            bookingId: createdBooking.id,
            installmentNumber: 2,
            title: 'Foundation & Plinth Level Clearance',
            amount: milestone2Amount,
            dueDate: new Date(Date.now() + 86400000 * 45), // 45 days
            status: 'PENDING',
          },
        });

        // Milestone 3: Superstructure & Casting
        await tx.installment.create({
          data: {
            bookingId: createdBooking.id,
            installmentNumber: 3,
            title: 'Superstructure & RCC Slab Casting',
            amount: milestone3Amount,
            dueDate: new Date(Date.now() + 86400000 * 90), // 90 days
            status: 'PENDING',
          },
        });

        // Milestone 4: Finishing & Handover
        await tx.installment.create({
          data: {
            bookingId: createdBooking.id,
            installmentNumber: 4,
            title: 'Finishing, Flooring & Possession Handover',
            amount: milestone4Amount,
            dueDate: new Date(Date.now() + 86400000 * 150), // 150 days
            status: 'PENDING',
          },
        });
      }

      // 4. Record token payment transaction if paid
      if (tokenPaidNum > 0) {
        await tx.payment.create({
          data: {
            userId: buyerId,
            bookingId: createdBooking.id,
            orderId: generateOrderReference('GC-ORD'),
            transactionRef: generateOrderReference('GC-TXN'),
            amount: tokenPaidNum,
            currency: 'INR',
            status: 'SUCCESS',
            paymentMethod,
            paymentGateway: 'MOCK_GATEWAY',
          },
        });
      }

      return createdBooking;
    });

    // Send In-App Notifications
    await prisma.notification.create({
      data: {
        userId: buyerId,
        title: `Booking Confirmed: ${bookingReference}`,
        message: `Your reservation for "${targetTitle}" has been placed successfully. Reference: ${bookingReference}`,
        type: 'BOOKING_UPDATE',
        link: '/dashboard/buyer/bookings',
      },
    });

    if (targetOwnerId && targetOwnerId !== buyerId) {
      await prisma.notification.create({
        data: {
          userId: targetOwnerId,
          title: `New Reservation Placed: ${bookingReference}`,
          message: `A client placed a booking on "${targetTitle}". Token paid: ₹${tokenPaidNum.toLocaleString('en-IN')}`,
          type: 'BOOKING_UPDATE',
          link: '/dashboard/super-admin/transactions',
        },
      });
    }

    // Retrieve full booking response
    const fullBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
      include: {
        buyer: { select: { id: true, email: true, phone: true, profile: true } },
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
        installments: { orderBy: { installmentNumber: 'asc' } },
        payments: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Booking reservation confirmed and milestone installments scheduled',
      data: fullBooking,
    });
  } catch (error) {
    console.error('createBooking error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to process booking reservation',
    });
  }
}

/**
 * Retrieve Bookings with Role Authorization & Filters
 * GET /api/bookings
 */
async function getBookings(req, res) {
  try {
    const userId = req.userId;
    const userRole = req.userRole;
    const { status, page = 1, limit = 20, search } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const take = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * take;

    const where = {};

    if (userRole === 'SUPER_ADMIN') {
      // Super admin sees all platform bookings
    } else if (userRole === 'BUYER') {
      where.buyerId = userId;
    } else if (userRole === 'SELLER') {
      where.property = { sellerId: userId };
    } else if (userRole === 'DEVELOPER') {
      where.unit = {
        floor: {
          tower: {
            project: { developerId: userId },
          },
        },
      };
    } else if (userRole === 'BROKER') {
      where.property = { brokerId: userId };
    } else {
      where.buyerId = userId;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search && search.trim()) {
      where.OR = [
        { bookingReference: { contains: search.trim(), mode: 'insensitive' } },
        { property: { title: { contains: search.trim(), mode: 'insensitive' } } },
      ];
    }

    const [total, bookings] = await Promise.all([
      prisma.booking.count({ where }),
      prisma.booking.findMany({
        where,
        include: {
          buyer: { select: { id: true, email: true, phone: true, profile: true } },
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
          installments: { orderBy: { installmentNumber: 'asc' } },
          payments: { orderBy: { createdAt: 'desc' } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        page: pageNum,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    console.error('getBookings error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve bookings',
    });
  }
}

/**
 * Get Booking By ID
 * GET /api/bookings/:id
 */
async function getBookingById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const userRole = req.userRole;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        buyer: { select: { id: true, email: true, phone: true, profile: true } },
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
        installments: { orderBy: { installmentNumber: 'asc' } },
        payments: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Booking not found',
      });
    }

    // Authorization check
    if (userRole !== 'SUPER_ADMIN' && booking.buyerId !== userId) {
      if (booking.property?.sellerId !== userId && booking.property?.brokerId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You are not authorized to view this booking',
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error('getBookingById error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve booking details',
    });
  }
}

/**
 * Update Booking Lifecycle Status
 * PATCH /api/bookings/:id/status
 */
async function updateBookingStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const validStatuses = ['PENDING', 'CONFIRMED', 'CANCELLED', 'REFUNDED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { property: true, unit: true },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Booking not found',
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.update({
        where: { id },
        data: {
          status,
          notes: notes !== undefined ? notes : booking.notes,
        },
      });

      // Release inventory if cancelled or refunded
      if (status === 'CANCELLED' || status === 'REFUNDED') {
        if (booking.propertyId) {
          await tx.property.update({
            where: { id: booking.propertyId },
            data: { isAvailable: true },
          });
        }
        if (booking.unitId) {
          await tx.unit.update({
            where: { id: booking.unitId },
            data: { status: 'AVAILABLE' },
          });
        }

        // Cancel pending installments
        await tx.installment.updateMany({
          where: { bookingId: id, status: 'PENDING' },
          data: { status: 'CANCELLED' },
        });
      } else if (status === 'CONFIRMED') {
        if (booking.unitId) {
          await tx.unit.update({
            where: { id: booking.unitId },
            data: { status: 'BOOKED' },
          });
        }
      }

      return b;
    });

    // Notify buyer
    await prisma.notification.create({
      data: {
        userId: booking.buyerId,
        title: `Booking Status Update: ${status}`,
        message: `Your booking reservation ${booking.bookingReference} has been marked as ${status}.`,
        type: 'BOOKING_UPDATE',
        link: '/dashboard/buyer/bookings',
      },
    });

    return res.status(200).json({
      success: true,
      message: `Booking status successfully updated to ${status}`,
      data: updated,
    });
  } catch (error) {
    console.error('updateBookingStatus error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update booking status',
    });
  }
}

/**
 * Record Installment Payment
 * POST /api/bookings/:id/installments/:installmentId/pay
 */
async function recordInstallmentPayment(req, res) {
  try {
    const { id: bookingId, installmentId } = req.params;
    const userId = req.userId;
    const { amount, paymentMethod = 'NETBANKING', transactionRef, paymentGateway = 'MOCK_GATEWAY' } = req.body;

    const installment = await prisma.installment.findFirst({
      where: { id: installmentId, bookingId },
      include: { booking: true },
    });

    if (!installment) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Installment milestone not found for this booking',
      });
    }

    if (installment.status === 'PAID') {
      return res.status(400).json({
        success: false,
        error: 'AlreadyPaid',
        message: 'This installment milestone has already been marked as PAID',
      });
    }

    const payAmount = amount ? Number(amount) : Number(installment.amount);
    const txnRef = transactionRef || generateOrderReference('GC-TXN');
    const orderId = generateOrderReference('GC-ORD');

    const result = await prisma.$transaction(async (tx) => {
      // 1. Mark installment as PAID
      const updatedInstallment = await tx.installment.update({
        where: { id: installmentId },
        data: {
          status: 'PAID',
          paidDate: new Date(),
          paymentReference: txnRef,
        },
      });

      // 2. Create payment record
      const payment = await tx.payment.create({
        data: {
          userId,
          bookingId,
          orderId,
          transactionRef: txnRef,
          amount: payAmount,
          currency: 'INR',
          status: 'SUCCESS',
          paymentMethod,
          paymentGateway,
        },
      });

      // 3. Accumulate paid amount in booking
      const updatedBooking = await tx.booking.update({
        where: { id: bookingId },
        data: {
          tokenAmountPaid: { increment: payAmount },
        },
      });

      return { installment: updatedInstallment, payment, booking: updatedBooking };
    });

    // Notify buyer
    await prisma.notification.create({
      data: {
        userId,
        title: `Payment Received: ₹${payAmount.toLocaleString('en-IN')}`,
        message: `Milestone "${installment.title}" payment cleared. Ref: ${txnRef}`,
        type: 'PAYMENT',
        link: '/dashboard/buyer/bookings',
      },
    });

    return res.status(200).json({
      success: true,
      message: `Installment milestone payment of ₹${payAmount.toLocaleString('en-IN')} successfully registered`,
      data: result,
    });
  } catch (error) {
    console.error('recordInstallmentPayment error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to process installment milestone payment',
    });
  }
}

/**
 * Get Cross-Platform Transactions Ledger
 * GET /api/transactions
 */
async function getTransactions(req, res) {
  try {
    const userId = req.userId;
    const userRole = req.userRole;
    const { status, paymentGateway, page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const take = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * take;

    const where = {};

    if (userRole === 'SUPER_ADMIN') {
      // Super Admin sees all payments
    } else {
      where.userId = userId;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (paymentGateway && paymentGateway !== 'ALL') {
      where.paymentGateway = paymentGateway;
    }

    const [total, payments, aggregateStats] = await Promise.all([
      prisma.payment.count({ where }),
      prisma.payment.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, phone: true, profile: true } },
          booking: {
            include: {
              property: { select: { id: true, title: true } },
              unit: { select: { id: true, unitNumber: true } },
            },
          },
          consultation: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.payment.aggregate({
        where: userRole === 'SUPER_ADMIN' ? {} : { userId },
        _sum: { amount: true },
        _count: { id: true },
      }),
    ]);

    const successfulStats = await prisma.payment.aggregate({
      where: {
        ...(userRole === 'SUPER_ADMIN' ? {} : { userId }),
        status: 'SUCCESS',
      },
      _sum: { amount: true },
    });

    return res.status(200).json({
      success: true,
      data: payments,
      summary: {
        totalTransactions: aggregateStats._count.id || 0,
        totalGrossVolume: Number(aggregateStats._sum.amount || 0),
        totalSuccessfulVolume: Number(successfulStats._sum.amount || 0),
      },
      pagination: {
        page: pageNum,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    console.error('getTransactions error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve transactions ledger',
    });
  }
}

/**
 * Record Offline / Manual Payment
 * POST /api/transactions/manual
 */
async function recordManualTransaction(req, res) {
  try {
    const {
      buyerId,
      bookingId,
      amount,
      paymentMethod = 'CHEQUE',
      transactionRef,
      receiptUrl,
    } = req.body;

    if (!buyerId || !amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Buyer ID and valid payment amount are required',
      });
    }

    const orderId = generateOrderReference('GC-OFFLINE');
    const txnRef = transactionRef || generateOrderReference('GC-MANUAL');

    const payment = await prisma.$transaction(async (tx) => {
      const p = await tx.payment.create({
        data: {
          userId: buyerId,
          bookingId: bookingId || null,
          orderId,
          transactionRef: txnRef,
          amount: Number(amount),
          currency: 'INR',
          status: 'SUCCESS',
          paymentMethod,
          paymentGateway: 'MANUAL_OFFLINE',
          receiptUrl: receiptUrl || null,
        },
        include: {
          user: { select: { email: true, profile: true } },
          booking: true,
        },
      });

      if (bookingId) {
        await tx.booking.update({
          where: { id: bookingId },
          data: {
            tokenAmountPaid: { increment: Number(amount) },
          },
        });
      }

      return p;
    });

    return res.status(201).json({
      success: true,
      message: 'Manual offline transaction successfully logged in financial ledger',
      data: payment,
    });
  } catch (error) {
    console.error('recordManualTransaction error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to record manual transaction',
    });
  }
}

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  recordInstallmentPayment,
  getTransactions,
  recordManualTransaction,
};
