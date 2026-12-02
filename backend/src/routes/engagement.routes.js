const express = require('express');
const router = express.Router();
const engagementController = require('../controllers/engagement.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All engagement routes require authentication and account approval
router.use(authenticate, requireApproved);

// Enquiries / Leads
router.post('/enquiries', engagementController.submitEnquiry);
router.get('/enquiries', engagementController.getEnquiries);
router.patch('/enquiries/:id/assign', requireRoles(ROLES.SUPER_ADMIN, ROLES.SELLER, ROLES.DEVELOPER), engagementController.assignLeadToBroker);
router.patch('/enquiries/:id/status', engagementController.updateEnquiryStatus);

// Site Visits
router.post('/site-visits', engagementController.requestSiteVisit);
router.get('/site-visits', engagementController.getSiteVisits);
router.patch('/site-visits/:id/status', engagementController.updateSiteVisitStatus);

// Notifications
router.get('/notifications', engagementController.getNotifications);
router.patch('/notifications/read-all', engagementController.markAllNotificationsRead);
router.patch('/notifications/:id/read', engagementController.markNotificationRead);

module.exports = router;
