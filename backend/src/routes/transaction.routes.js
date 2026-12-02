const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All transaction routes require authentication and approval
router.use(authenticate, requireApproved);

// Financial Ledger & Transactions
router.get('/', bookingController.getTransactions);
router.post('/manual', requireRoles(ROLES.SUPER_ADMIN, ROLES.DEVELOPER, ROLES.SELLER), bookingController.recordManualTransaction);

module.exports = router;
