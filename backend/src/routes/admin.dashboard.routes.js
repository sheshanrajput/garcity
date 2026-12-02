const express = require('express');
const router = express.Router();
const adminDashboardController = require('../controllers/admin.dashboard.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/rbac.middleware');

// All routes here are strictly Super Admin exclusive
router.use(authenticate, requireSuperAdmin);

router.get('/stats', adminDashboardController.getDashboardStats);
router.get('/recent-activities', adminDashboardController.getRecentActivities);
router.get('/pending-queue', adminDashboardController.getPendingQueue);

module.exports = router;
