const { ROLES, hasPermission } = require('../config/roles');

/**
 * Enforces that the authenticated user possesses one of the allowed roles.
 * Note: SUPER_ADMIN possesses complete platform authority and always passes.
 * @param  {...string} allowedRoles 
 */
function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.userRole) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required before accessing this protected resource',
      });
    }

    // Super Admin has universal access
    if (req.userRole === ROLES.SUPER_ADMIN) {
      return next();
    }

    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        error: 'InsufficientRole',
        message: `Access denied. This endpoint is restricted to: ${allowedRoles.join(', ')}`,
        currentRole: req.userRole,
      });
    }

    next();
  };
}

/**
 * Strictly restricts an endpoint exclusively to the SUPER_ADMIN.
 * No other role can access this endpoint.
 */
function requireSuperAdmin(req, res, next) {
  if (!req.user || !req.userRole) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Super Admin authentication required',
    });
  }

  if (req.userRole !== ROLES.SUPER_ADMIN) {
    return res.status(403).json({
      success: false,
      error: 'SuperAdminExclusivity',
      message: 'Access restricted exclusively to the Platform Super Admin',
    });
  }

  next();
}

/**
 * Checks whether user has a specific granular permission
 * @param {string} permission 
 */
function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user || !req.userRole) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    if (!hasPermission(req.userRole, permission)) {
      return res.status(403).json({
        success: false,
        error: 'PermissionDenied',
        message: `Access denied. Missing required permission: '${permission}'`,
      });
    }

    next();
  };
}

/**
 * Verifies resource ownership or Super Admin authorization
 * @param {Function} getOwnerIdFn Async function (req) => ownerUserId
 */
function verifyOwnership(getOwnerIdFn) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // Super Admin bypasses ownership
      if (req.userRole === ROLES.SUPER_ADMIN) {
        return next();
      }

      const ownerId = await getOwnerIdFn(req);
      if (!ownerId) {
        return res.status(404).json({
          success: false,
          error: 'NotFound',
          message: 'Target resource not found',
        });
      }

      if (ownerId !== req.userId) {
        return res.status(403).json({
          success: false,
          error: 'OwnershipViolation',
          message: 'You are only authorized to manage your own resources',
        });
      }

      next();
    } catch (error) {
      console.error('Ownership verification error:', error);
      return res.status(500).json({
        success: false,
        error: 'ServerError',
        message: 'Failed to verify resource ownership',
      });
    }
  };
}

module.exports = {
  requireRoles,
  requireSuperAdmin,
  requirePermission,
  verifyOwnership,
};
