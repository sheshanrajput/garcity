const express = require('express');
const router = express.Router();
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles, requireSuperAdmin } = require('../middlewares/rbac.middleware');
const { ROLE_PERMISSIONS, ROLES } = require('../config/roles');

// 1. Get effective permissions for current user
router.get('/permissions', authenticate, (req, res) => {
  const role = req.userRole;
  const permissions = ROLE_PERMISSIONS[role] || [];

  return res.status(200).json({
    success: true,
    role,
    status: req.accountStatus,
    isSuperAdmin: role === ROLES.SUPER_ADMIN,
    permissions,
  });
});

// 2. Dashboard access verifier for each of the 6 roles
router.get('/dashboard/:role', authenticate, requireApproved, (req, res) => {
  const targetRole = req.params.role.toUpperCase();

  // Validate target role exists
  if (!ROLES[targetRole]) {
    return res.status(400).json({
      success: false,
      error: 'InvalidDashboard',
      message: `Unknown dashboard role: ${targetRole}`,
    });
  }

  // Super Admin can inspect any dashboard
  if (req.userRole === ROLES.SUPER_ADMIN) {
    return res.status(200).json({
      success: true,
      message: `Super Admin access granted to ${targetRole} dashboard view`,
      dashboardRole: targetRole,
      effectiveRole: req.userRole,
    });
  }

  // Users can only access their own dashboard
  if (req.userRole !== targetRole) {
    return res.status(403).json({
      success: false,
      error: 'DashboardAccessDenied',
      message: `Access denied. You are registered as ${req.userRole} and cannot access the ${targetRole} dashboard.`,
    });
  }

  return res.status(200).json({
    success: true,
    message: `Access granted to ${targetRole} dashboard`,
    dashboardRole: targetRole,
  });
});

// 3. Super Admin Exclusive route check
router.get('/admin-only', authenticate, requireSuperAdmin, (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Super Admin access confirmed. Full platform management authorized.',
  });
});

module.exports = router;
