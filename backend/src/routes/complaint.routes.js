const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaint.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/rbac.middleware');

// Complainant endpoints (Any authenticated user)
router.post('/', authenticate, complaintController.fileComplaint);
router.get('/my', authenticate, complaintController.getMyComplaints);
router.get('/:id', authenticate, complaintController.getComplaintById);

// Admin-exclusive endpoints
router.get('/', authenticate, requireSuperAdmin, complaintController.getAllComplaints);
router.patch('/:id/status', authenticate, requireSuperAdmin, complaintController.updateComplaintStatus);

module.exports = router;
