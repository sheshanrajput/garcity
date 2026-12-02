const prisma = require('../config/prisma');

// In-memory SSE clients registry for real-time live updates
const sseClients = new Map(); // userId -> Set of res objects

/**
 * Register SSE Client Connection
 */
function registerSSEClient(userId, res) {
  if (!sseClients.has(userId)) {
    sseClients.set(userId, new Set());
  }
  sseClients.get(userId).add(res);

  // Send initial connection event
  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', message: 'SSE Stream Active' })}\n\n`);

  // Cleanup on disconnect
  res.on('close', () => {
    const userClients = sseClients.get(userId);
    if (userClients) {
      userClients.delete(res);
      if (userClients.size === 0) {
        sseClients.delete(userId);
      }
    }
  });
}

/**
 * Broadcast Event to Active SSE Connections for a User
 */
function broadcastToUser(userId, data) {
  const userClients = sseClients.get(userId);
  if (userClients && userClients.size > 0) {
    const payload = `data: ${JSON.stringify(data)}\n\n`;
    for (const client of userClients) {
      try {
        client.write(payload);
      } catch (err) {
        console.error('SSE broadcast error:', err);
      }
    }
  }
}

/**
 * Send an In-App Notification and broadcast in real-time
 */
async function sendInAppNotification({ userId, title, message, type = 'SYSTEM', link = null }) {
  const notification = await prisma.notification.create({
    data: {
      userId,
      title: title.trim(),
      message: message.trim(),
      type,
      link,
      isRead: false,
    },
  });

  // Real-time broadcast
  broadcastToUser(userId, {
    type: 'NOTIFICATION_RECEIVED',
    notification,
  });

  return notification;
}

/**
 * Transactional Email Dispatcher (Simulated with production logger)
 */
async function dispatchEmail({ to, subject, template = 'GENERAL_ALERT', data = {} }) {
  const dispatchRecord = {
    channel: 'EMAIL',
    to,
    subject,
    template,
    data,
    dispatchedAt: new Date().toISOString(),
    status: 'DELIVERED',
  };
  console.log(`[EMAIL DISPATCH] Sent to ${to} | Subject: "${subject}" | Template: ${template}`);
  return dispatchRecord;
}

/**
 * Transactional SMS Dispatcher (Simulated)
 */
async function dispatchSms({ phone, message }) {
  const dispatchRecord = {
    channel: 'SMS',
    phone,
    message,
    dispatchedAt: new Date().toISOString(),
    status: 'DELIVERED',
  };
  console.log(`[SMS DISPATCH] Sent to ${phone} | Message: "${message}"`);
  return dispatchRecord;
}

/**
 * Process Automated Milestone Installment Reminders
 * - Reminds buyers of installments due within 7 days
 * - Flags and warns on overdue milestones
 */
async function processInstallmentReminders() {
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 86400000);

  // 1. Upcoming due installments (due within 7 days, currently PENDING)
  const upcomingMilestones = await prisma.installment.findMany({
    where: {
      status: 'PENDING',
      dueDate: {
        gte: now,
        lte: sevenDaysFromNow,
      },
    },
    include: {
      booking: {
        include: {
          buyer: { select: { id: true, email: true, phone: true } },
          property: { select: { title: true } },
          unit: { select: { unitNumber: true } },
        },
      },
    },
  });

  let dispatchedCount = 0;
  for (const item of upcomingMilestones) {
    if (item.booking?.buyer?.id) {
      const daysLeft = Math.ceil((new Date(item.dueDate) - now) / 86400000);
      const title = `Milestone Installment Due in ${daysLeft} Days`;
      const message = `Installment #${item.installmentNumber} (${item.title}) of ₹${Number(item.amount).toLocaleString('en-IN')} for "${item.booking.property?.title || 'Your Property'}" is due on ${new Date(item.dueDate).toLocaleDateString('en-IN')}.`;

      await sendInAppNotification({
        userId: item.booking.buyer.id,
        title,
        message,
        type: 'PAYMENT',
        link: '/dashboard/buyer/bookings',
      });

      if (item.booking.buyer.email) {
        await dispatchEmail({
          to: item.booking.buyer.email,
          subject: title,
          template: 'INSTALLMENT_DUE',
          data: { amount: item.amount, dueDate: item.dueDate },
        });
      }

      dispatchedCount++;
    }
  }

  // 2. Overdue Milestones
  const overdueMilestones = await prisma.installment.findMany({
    where: {
      status: 'PENDING',
      dueDate: {
        lt: now,
      },
    },
    include: {
      booking: {
        include: {
          buyer: { select: { id: true, email: true, phone: true } },
          property: { select: { title: true } },
        },
      },
    },
  });

  for (const item of overdueMilestones) {
    // Update to OVERDUE status
    await prisma.installment.update({
      where: { id: item.id },
      data: { status: 'OVERDUE' },
    });

    if (item.booking?.buyer?.id) {
      await sendInAppNotification({
        userId: item.booking.buyer.id,
        title: `Overdue Milestone Notice: ${item.title}`,
        message: `Your payment of ₹${Number(item.amount).toLocaleString('en-IN')} was due on ${new Date(item.dueDate).toLocaleDateString('en-IN')}. Please settle to avoid possession delays.`,
        type: 'PAYMENT',
        link: '/dashboard/buyer/bookings',
      });
      dispatchedCount++;
    }
  }

  return {
    processedUpcoming: upcomingMilestones.length,
    processedOverdue: overdueMilestones.length,
    totalDispatched: dispatchedCount,
  };
}

/**
 * Process Automated Site Visit Walkthrough Reminders
 * - Reminds buyer and host for visits scheduled in the next 24 hours
 */
async function processSiteVisitReminders() {
  const now = new Date();
  const twentyFourHoursLater = new Date(now.getTime() + 24 * 3600000);

  const upcomingVisits = await prisma.siteVisit.findMany({
    where: {
      status: 'ACCEPTED',
      visitDate: {
        gte: now,
        lte: twentyFourHoursLater,
      },
    },
    include: {
      buyer: { select: { id: true, email: true, phone: true } },
      hostUser: { select: { id: true, email: true } },
      property: { select: { title: true } },
      project: { select: { name: true } },
    },
  });

  let dispatchedCount = 0;
  for (const visit of upcomingVisits) {
    const venueName = visit.property?.title || visit.project?.name || 'Property Walkthrough';

    // Notify Buyer
    if (visit.buyer?.id) {
      await sendInAppNotification({
        userId: visit.buyer.id,
        title: 'Upcoming Site Walkthrough Reminder',
        message: `Your property inspection for "${venueName}" is scheduled within the next 24 hours at ${visit.timeSlot}.`,
        type: 'SITE_VISIT',
        link: '/dashboard/buyer/site-visits',
      });
      dispatchedCount++;
    }

    // Notify Host / Broker
    if (visit.hostUser?.id) {
      await sendInAppNotification({
        userId: visit.hostUser.id,
        title: 'Host Escort Reminder: Site Inspection',
        message: `You are hosting a client walkthrough for "${venueName}" tomorrow at ${visit.timeSlot}.`,
        type: 'SITE_VISIT',
        link: '/dashboard/broker/site-visits',
      });
      dispatchedCount++;
    }
  }

  return {
    processedVisits: upcomingVisits.length,
    totalDispatched: dispatchedCount,
  };
}

module.exports = {
  registerSSEClient,
  broadcastToUser,
  sendInAppNotification,
  dispatchEmail,
  dispatchSms,
  processInstallmentReminders,
  processSiteVisitReminders,
};
