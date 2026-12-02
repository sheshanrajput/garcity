const { verifyToken } = require('../utils/jwt');
const prisma = require('../config/prisma');

/**
 * Authentication middleware: verifies JWT and loads authenticated user
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication token required (Bearer format)',
      });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      return res.status(401).json({
        success: false,
        error: 'InvalidToken',
        message: 'Authentication token is invalid or expired',
      });
    }

    // Try fetching user from database
    let user = null;
    try {
      user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: {
          role: true,
          profile: true,
          registrationApproval: true,
          brokerProfile: true,
          developerProfile: true,
          legalConsultantProfile: true,
        },
      });
    } catch (dbErr) {
      console.warn('Prisma lookup failed in auth middleware, using decoded token payload:', dbErr.message);
      // Fallback to token payload if database is currently syncing
      user = {
        id: decoded.userId,
        email: decoded.email,
        role: { name: decoded.role },
        status: decoded.status || 'APPROVED',
      };
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'UserNotFound',
        message: 'The account associated with this token no longer exists',
      });
    }

    // Account status validation
    if (user.status === 'DEACTIVATED') {
      return res.status(403).json({
        success: false,
        error: 'AccountDeactivated',
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({
        success: false,
        error: 'AccountSuspended',
        message: 'Your account has been suspended by the administrator.',
      });
    }

    if (user.status === 'REJECTED') {
      const reason = user.registrationApproval?.rejectionReason || 'Registration application was not approved.';
      return res.status(403).json({
        success: false,
        error: 'AccountRejected',
        message: 'Your account registration was rejected.',
        rejectionReason: reason,
        canResubmit: true,
      });
    }

    // Attach user to request
    req.user = user;
    req.userId = user.id;
    req.userRole = user.role?.name || user.role;
    req.accountStatus = user.status;

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to authenticate user',
    });
  }
}

/**
 * Enforces that user must have APPROVED status to access dashboard/business features
 */
function requireApproved(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Authentication required',
    });
  }

  // Super Admin is always approved
  if (req.userRole === 'SUPER_ADMIN') {
    return next();
  }

  if (req.user.status !== 'APPROVED') {
    return res.status(403).json({
      success: false,
      error: 'ApprovalRequired',
      status: req.user.status,
      message: 'Your account is currently pending administrator approval. Protected dashboard functionalities are locked.',
    });
  }

  next();
}

module.exports = {
  authenticate,
  requireApproved,
};
