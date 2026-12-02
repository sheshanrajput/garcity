const express = require('express');
const router = express.Router();
const sellerController = require('../controllers/seller.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All seller routes require authentication, approval, and SELLER or SUPER_ADMIN role
router.use(authenticate, requireApproved, requireRoles(ROLES.SELLER, ROLES.SUPER_ADMIN));

// Dashboard summary & KPI counts
router.get('/dashboard-summary', sellerController.getDashboardSummary);

// Properties management
router.get('/properties', sellerController.getSellerProperties);
router.get('/properties/:id', sellerController.getSellerPropertyById);
router.patch('/properties/:id', sellerController.updateSellerProperty);
router.patch('/properties/:id/availability', sellerController.togglePropertyAvailability);
router.delete('/properties/:id', sellerController.deleteSellerProperty);

// Enquiries
router.get('/enquiries', sellerController.getSellerEnquiries);
router.patch('/enquiries/:id/status', sellerController.updateEnquiryStatus);

// Site Visits
router.get('/site-visits', sellerController.getSellerSiteVisits);
router.patch('/site-visits/:id/status', sellerController.updateSiteVisitStatus);

module.exports = router;
