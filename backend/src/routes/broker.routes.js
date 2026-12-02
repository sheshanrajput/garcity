const express = require('express');
const router = express.Router();
const brokerController = require('../controllers/broker.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All broker routes require authentication, approval, and BROKER or SUPER_ADMIN role
router.use(authenticate, requireApproved, requireRoles(ROLES.BROKER, ROLES.SUPER_ADMIN));

// CRM Overview
router.get('/dashboard-summary', brokerController.getDashboardSummary);

// Broker Profile
router.get('/profile', brokerController.getProfile);
router.patch('/profile', brokerController.updateProfile);

// Leads & Client Management
router.get('/leads', brokerController.getLeads);
router.patch('/leads/:id', brokerController.updateLead);

// Deals Pipeline
router.get('/deals', brokerController.getDeals);

// Commissions Ledger
router.get('/commissions', brokerController.getCommissions);

// Site Visits
router.get('/site-visits', brokerController.getSiteVisits);
router.patch('/site-visits/:id', brokerController.updateSiteVisit);

module.exports = router;
