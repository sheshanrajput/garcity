const express = require('express');
const router = express.Router();
const legalController = require('../controllers/legal.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All legal consultant routes require authentication, approval, and LEGAL_CONSULTANT or SUPER_ADMIN role
router.use(authenticate, requireApproved, requireRoles(ROLES.LEGAL_CONSULTANT, ROLES.SUPER_ADMIN));

// Overview & Dashboard
router.get('/dashboard-summary', legalController.getDashboardSummary);

// Advocate Profile
router.get('/profile', legalController.getProfile);
router.patch('/profile', legalController.updateProfile);

// Consultations & Appointments
router.get('/consultations', legalController.getConsultations);
router.patch('/consultations/:id', legalController.updateConsultationStatus);

// Document Reviews
router.get('/documents', legalController.getDocumentReviews);
router.patch('/documents/:id', legalController.updateDocumentReview);

// Fee Records
router.get('/fees', legalController.getFeeRecords);

module.exports = router;
