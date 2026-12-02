const express = require('express');
const router = express.Router();
const approvalController = require('../controllers/approval.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/rbac.middleware');

// Public/Applicant resubmission route (requires valid JWT for a REJECTED account)
router.post('/resubmit', authenticate, approvalController.resubmitRegistration);

// Super Admin exclusive approval management routes
router.get('/pending', authenticate, requireSuperAdmin, approvalController.getPendingRegistrations);
router.get('/:userId', authenticate, requireSuperAdmin, approvalController.getRegistrationDetail);
router.post('/:userId/approve', authenticate, requireSuperAdmin, approvalController.approveRegistration);
router.post('/:userId/reject', authenticate, requireSuperAdmin, approvalController.rejectRegistration);
router.patch('/:userId/status', authenticate, requireSuperAdmin, approvalController.updateAccountStatus);

module.exports = router;
