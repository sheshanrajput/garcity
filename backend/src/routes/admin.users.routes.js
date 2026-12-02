const express = require('express');
const router = express.Router();
const adminUsersController = require('../controllers/admin.users.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/rbac.middleware');

// All endpoints in this module are strictly Super Admin exclusive
router.use(authenticate, requireSuperAdmin);

router.get('/', adminUsersController.listUsers);
router.get('/:userId', adminUsersController.getUserDetails);
router.patch('/:userId/status', adminUsersController.updateUserStatus);
router.get('/:userId/audit', adminUsersController.getUserAuditLogs);

module.exports = router;
