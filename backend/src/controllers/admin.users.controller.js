const prisma = require('../config/prisma');

/**
 * List all users with pagination, filters, and search
 * GET /api/admin/users
 * Super Admin Exclusive
 */
async function listUsers(req, res) {
  try {
    const { role, status, search, page = 1, limit = 15, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const take = parseInt(limit, 10) || 15;
    const skip = (pageNum - 1) * take;

    const where = {};

    if (role) {
      where.role = { name: role.toUpperCase() };
    }

    if (status) {
      where.status = status.toUpperCase();
    }

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { profile: { firstName: { contains: search, mode: 'insensitive' } } },
        { profile: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy]: sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc' },
        select: {
          id: true,
          email: true,
          phone: true,
          status: true,
          isEmailVerified: true,
          isPhoneVerified: true,
          createdAt: true,
          updatedAt: true,
          role: { select: { id: true, name: true, displayName: true } },
          profile: true,
          brokerProfile: { select: { agencyName: true, reraNumber: true, isVerified: true } },
          developerProfile: { select: { companyName: true, reraNumber: true, isVerified: true } },
          legalConsultantProfile: { select: { barCouncilNumber: true, isVerified: true } },
          registrationApproval: { select: { status: true, rejectionReason: true, remarks: true } },
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      pagination: {
        total,
        page: pageNum,
        totalPages: Math.ceil(total / take),
        limit: take,
      },
      data: users,
    });
  } catch (error) {
    console.error('listUsers error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve users',
    });
  }
}

/**
 * Get complete user dossier & activity history
 * GET /api/admin/users/:userId
 * Super Admin Exclusive
 */
async function getUserDetails(req, res) {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: true,
        profile: true,
        brokerProfile: true,
        developerProfile: true,
        legalConsultantProfile: true,
        registrationApproval: {
          include: {
            reviewedByAdmin: {
              select: { id: true, email: true, profile: true },
            },
          },
        },
        _count: {
          select: {
            sellerProperties: true,
            developerProjects: true,
            buyerEnquiries: true,
            buyerSiteVisits: true,
            buyerConsultations: true,
            buyerBookings: true,
            payments: true,
            filedComplaints: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'User account not found',
      });
    }

    const { passwordHash, ...safeUser } = user;

    return res.status(200).json({
      success: true,
      data: safeUser,
    });
  } catch (error) {
    console.error('getUserDetails error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve user details',
    });
  }
}

/**
 * Update user account status (Suspend, Deactivate, Reactivate)
 * PATCH /api/admin/users/:userId/status
 * Super Admin Exclusive
 */
async function updateUserStatus(req, res) {
  try {
    const { userId } = req.params;
    const { status, remarks } = req.body;
    const adminId = req.userId;

    const validStatuses = ['APPROVED', 'SUSPENDED', 'DEACTIVATED', 'PENDING', 'REJECTED'];
    if (!status || !validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: `Invalid status. Valid statuses: ${validStatuses.join(', ')}`,
      });
    }

    const targetStatus = status.toUpperCase();

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'User not found',
      });
    }

    // Protect Super Admin account from being locked out
    if (user.role.name === 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'ForbiddenAction',
        message: 'The Super Admin account cannot be suspended, deactivated, or modified',
      });
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id: userId },
        data: { status: targetStatus },
        include: { role: true, profile: true },
      });

      // Notification
      await tx.notification.create({
        data: {
          userId,
          title: 'Account Status Updated',
          message: `Your GarCity account status has been changed to ${targetStatus}.${remarks ? ` Note: ${remarks}` : ''}`,
          type: 'ACCOUNT_STATUS',
        },
      });

      // Audit Log
      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: `USER_STATUS_CHANGE_${targetStatus}`,
          module: 'USER_MANAGEMENT',
          details: {
            targetUserId: userId,
            targetEmail: user.email,
            previousStatus: user.status,
            newStatus: targetStatus,
            remarks,
          },
        },
      });

      return u;
    });

    return res.status(200).json({
      success: true,
      message: `User ${updatedUser.email} status updated to ${targetStatus}`,
      data: {
        userId: updatedUser.id,
        status: updatedUser.status,
      },
    });
  } catch (error) {
    console.error('updateUserStatus error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update user status',
    });
  }
}

/**
 * Get audit logs specifically for a target user
 * GET /api/admin/users/:userId/audit
 * Super Admin Exclusive
 */
async function getUserAuditLogs(req, res) {
  try {
    const { userId } = req.params;

    const auditLogs = await prisma.auditLog.findMany({
      where: {
        OR: [
          { userId },
          { details: { path: ['targetUserId'], equals: userId } },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return res.status(200).json({
      success: true,
      data: auditLogs,
    });
  } catch (error) {
    console.error('getUserAuditLogs error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve user audit logs',
    });
  }
}

module.exports = {
  listUsers,
  getUserDetails,
  updateUserStatus,
  getUserAuditLogs,
};
