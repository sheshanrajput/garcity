const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All notification routes require authentication and approval
router.use(authenticate, requireApproved);

// Notifications Stream & Directory
router.get('/stream', notificationController.streamNotifications);
router.get('/', notificationController.getNotifications);
router.patch('/read-all', notificationController.markAllAsRead);
router.patch('/:id/read', notificationController.markAsRead);
router.delete('/:id', notificationController.deleteNotification);

// Admin Reminders Automation Triggers
router.post('/reminders/run', requireRoles(ROLES.SUPER_ADMIN), notificationController.triggerRemindersRun);
router.post('/test-dispatch', requireRoles(ROLES.SUPER_ADMIN), notificationController.sendTestNotification);

module.exports = router;
