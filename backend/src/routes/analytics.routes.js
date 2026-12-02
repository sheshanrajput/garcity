const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/rbac.middleware');

// All analytics endpoints are Super Admin authority restricted
router.get('/kpis', authenticate, requireSuperAdmin, analyticsController.getOverviewKPIs);
router.get('/trends', authenticate, requireSuperAdmin, analyticsController.getRevenueTrends);
router.get('/export', authenticate, requireSuperAdmin, analyticsController.exportDataCSV);
router.get('/summary', authenticate, requireSuperAdmin, analyticsController.getExecutiveSummaryReport);

module.exports = router;
