const express = require('express');
const router = express.Router();
const buyerController = require('../controllers/buyer.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All buyer routes require authentication, approval, and BUYER or SUPER_ADMIN role
router.use(authenticate, requireApproved, requireRoles(ROLES.BUYER, ROLES.SUPER_ADMIN));

// Dashboard summary & KPI counts
router.get('/dashboard-summary', buyerController.getDashboardSummary);

// Shortlists
router.get('/shortlists', buyerController.getShortlists);
router.post('/shortlists/:propertyId', buyerController.toggleShortlist);

// Enquiries
router.get('/enquiries', buyerController.getEnquiries);
router.post('/enquiries', buyerController.createEnquiry);

// Site Visits
router.get('/site-visits', buyerController.getSiteVisits);
router.post('/site-visits', buyerController.requestSiteVisit);

// Legal Consultations
router.get('/consultations', buyerController.getConsultations);

module.exports = router;
