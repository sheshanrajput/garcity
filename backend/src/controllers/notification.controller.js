const prisma = require('../config/prisma');
const notificationService = require('../services/notification.service');

/**
 * Get User In-App Notifications with Filters & Unread Count
 * GET /api/notifications
 */
async function getNotifications(req, res) {
  try {
    const userId = req.userId;
    const { type, unreadOnly, page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const take = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * take;

    const where = { userId };

    if (unreadOnly === 'true' || unreadOnly === true) {
      where.isRead = false;
    }

    if (type && type !== 'ALL') {
      where.type = type;
    }

    const [unreadCount, total, notifications] = await Promise.all([
      prisma.notification.count({ where: { userId, isRead: false } }),
      prisma.notification.count({ where }),
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        notifications,
        unreadCount,
        pagination: {
          page: pageNum,
          limit: take,
          total,
          totalPages: Math.ceil(total / take),
        },
      },
    });
  } catch (error) {
    console.error('getNotifications error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve notifications',
    });
  }
}

/**
 * Mark Single Notification as Read
 * PATCH /api/notifications/:id/read
 */
async function markAsRead(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const notification = await prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Notification not found or access denied',
      });
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: updated,
    });
  } catch (error) {
    console.error('markAsRead error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to mark notification as read',
    });
  }
}

/**
 * Mark All Notifications as Read
 * PATCH /api/notifications/read-all
 */
async function markAllAsRead(req, res) {
  try {
    const userId = req.userId;

    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    console.error('markAllAsRead error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to mark notifications read',
    });
  }
}

/**
 * Delete a Notification
 * DELETE /api/notifications/:id
 */
async function deleteNotification(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const notification = await prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Notification not found',
      });
    }

    await prisma.notification.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: 'Notification successfully deleted',
    });
  } catch (error) {
    console.error('deleteNotification error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to delete notification',
    });
  }
}

/**
 * Real-Time SSE Stream Endpoint
 * GET /api/notifications/stream
 */
async function streamNotifications(req, res) {
  const userId = req.userId;

  // Set SSE Headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  notificationService.registerSSEClient(userId, res);
}

/**
 * Trigger System Reminders Check (Milestones & Visits)
 * POST /api/notifications/reminders/run
 */
async function triggerRemindersRun(req, res) {
  try {
    const [installmentResults, visitResults] = await Promise.all([
      notificationService.processInstallmentReminders(),
      notificationService.processSiteVisitReminders(),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Automated platform reminders cycle completed',
      data: {
        installments: installmentResults,
        siteVisits: visitResults,
        executedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('triggerRemindersRun error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to execute reminders run',
    });
  }
}

/**
 * Dispatch Test Notification / Alert (Admin testing)
 * POST /api/notifications/test-dispatch
 */
async function sendTestNotification(req, res) {
  try {
    const { targetUserId, title, message, type = 'SYSTEM', link } = req.body;
    const userId = targetUserId || req.userId;

    const notification = await notificationService.sendInAppNotification({
      userId,
      title: title || 'GarCity Platform System Alert',
      message: message || 'This is a test notification verifying real-time dispatch.',
      type,
      link,
    });

    return res.status(201).json({
      success: true,
      message: 'Test notification created and broadcasted',
      data: notification,
    });
  } catch (error) {
    console.error('sendTestNotification error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to dispatch test notification',
    });
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  streamNotifications,
  triggerRemindersRun,
  sendTestNotification,
};
