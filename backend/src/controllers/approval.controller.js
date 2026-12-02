const prisma = require('../config/prisma');

/**
 * List all pending registration applications
 * GET /api/approvals/pending
 * Super Admin exclusive
 */
async function getPendingRegistrations(req, res) {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const pageNum = parseInt(page, 10) || 1;
    const take = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * take;

    const where = {
      status: 'PENDING',
    };

    if (role) {
      where.role = {
        name: role.toUpperCase(),
      };
    }

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { profile: { firstName: { contains: search, mode: 'insensitive' } } },
        { profile: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, pendingUsers] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          phone: true,
          status: true,
          createdAt: true,
          role: { select: { id: true, name: true, displayName: true } },
          profile: true,
          registrationApproval: true,
          brokerProfile: true,
          developerProfile: true,
          legalConsultantProfile: true,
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
      data: pendingUsers,
    });
  } catch (error) {
    console.error('getPendingRegistrations error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve pending registrations',
    });
  }
}

/**
 * Get registration details for a single user
 * GET /api/approvals/:userId
 * Super Admin exclusive
 */
async function getRegistrationDetail(req, res) {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: true,
        profile: true,
        registrationApproval: {
          include: {
            reviewedByAdmin: {
              select: {
                id: true,
                email: true,
                profile: true,
              },
            },
          },
        },
        brokerProfile: true,
        developerProfile: true,
        legalConsultantProfile: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'User registration not found',
      });
    }

    // Exclude password hash from response
    const { passwordHash, ...safeUser } = user;

    return res.status(200).json({
      success: true,
      data: safeUser,
    });
  } catch (error) {
    console.error('getRegistrationDetail error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to fetch registration details',
    });
  }
}

/**
 * Approve a user registration
 * POST /api/approvals/:userId/approve
 * Super Admin exclusive
 */
async function approveRegistration(req, res) {
  try {
    const { userId } = req.params;
    const { remarks } = req.body;
    const adminId = req.userId;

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

    if (user.status === 'APPROVED') {
      return res.status(400).json({
        success: false,
        error: 'AlreadyApproved',
        message: 'This user account is already approved',
      });
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      // 1. Update user status
      const u = await tx.user.update({
        where: { id: userId },
        data: { status: 'APPROVED' },
        include: { role: true, profile: true },
      });

      // 2. Update RegistrationApproval record
      await tx.registrationApproval.upsert({
        where: { userId },
        update: {
          status: 'APPROVED',
          reviewedByAdminId: adminId,
          reviewedAt: new Date(),
          remarks: remarks || 'Approved by Super Admin',
          rejectionReason: null,
        },
        create: {
          userId,
          status: 'APPROVED',
          reviewedByAdminId: adminId,
          reviewedAt: new Date(),
          remarks: remarks || 'Approved by Super Admin',
        },
      });

      // 3. Update role verification flags
      if (u.role.name === 'BROKER') {
        await tx.brokerProfile.updateMany({
          where: { userId },
          data: { isVerified: true },
        });
      } else if (u.role.name === 'DEVELOPER') {
        await tx.developerProfile.updateMany({
          where: { userId },
          data: { isVerified: true },
        });
      } else if (u.role.name === 'LEGAL_CONSULTANT') {
        await tx.legalConsultantProfile.updateMany({
          where: { userId },
          data: { isVerified: true },
        });
      }

      // 4. Create in-app notification for the user
      await tx.notification.create({
        data: {
          userId,
          title: 'Account Approved',
          message: 'Congratulations! Your GarCity account registration has been approved. You now have full access to your dashboard.',
          type: 'ACCOUNT_STATUS',
          link: `/dashboard/${u.role.name.toLowerCase().replace('_', '-')}`,
        },
      });

      // 5. Create audit log
      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: 'REGISTRATION_APPROVED',
          module: 'USER_MANAGEMENT',
          details: {
            approvedUserId: userId,
            approvedUserEmail: u.email,
            role: u.role.name,
            remarks,
          },
        },
      });

      return u;
    });

    return res.status(200).json({
      success: true,
      message: `User ${updatedUser.email} (${updatedUser.role.name}) has been approved successfully.`,
      data: {
        userId: updatedUser.id,
        status: updatedUser.status,
      },
    });
  } catch (error) {
    console.error('approveRegistration error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to approve registration',
    });
  }
}

/**
 * Reject a user registration
 * POST /api/approvals/:userId/reject
 * Super Admin exclusive
 */
async function rejectRegistration(req, res) {
  try {
    const { userId } = req.params;
    const { rejectionReason, remarks } = req.body;
    const adminId = req.userId;

    if (!rejectionReason || rejectionReason.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'A clear rejection reason (minimum 5 characters) is required to reject an application',
      });
    }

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

    const updatedUser = await prisma.$transaction(async (tx) => {
      // 1. Update user status to REJECTED
      const u = await tx.user.update({
        where: { id: userId },
        data: { status: 'REJECTED' },
        include: { role: true, profile: true },
      });

      // 2. Update RegistrationApproval record
      await tx.registrationApproval.upsert({
        where: { userId },
        update: {
          status: 'REJECTED',
          reviewedByAdminId: adminId,
          reviewedAt: new Date(),
          rejectionReason: rejectionReason.trim(),
          remarks: remarks || null,
        },
        create: {
          userId,
          status: 'REJECTED',
          reviewedByAdminId: adminId,
          reviewedAt: new Date(),
          rejectionReason: rejectionReason.trim(),
          remarks: remarks || null,
        },
      });

      // 3. Create in-app notification
      await tx.notification.create({
        data: {
          userId,
          title: 'Registration Application Update',
          message: `Your registration application was not approved. Reason: ${rejectionReason.trim()}. You may update and resubmit your application.`,
          type: 'ACCOUNT_STATUS',
          link: '/auth/resubmit',
        },
      });

      // 4. Create audit log
      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: 'REGISTRATION_REJECTED',
          module: 'USER_MANAGEMENT',
          details: {
            rejectedUserId: userId,
            rejectedUserEmail: u.email,
            role: u.role.name,
            rejectionReason: rejectionReason.trim(),
          },
        },
      });

      return u;
    });

    return res.status(200).json({
      success: true,
      message: `Registration for ${updatedUser.email} has been rejected.`,
      data: {
        userId: updatedUser.id,
        status: updatedUser.status,
        rejectionReason: rejectionReason.trim(),
      },
    });
  } catch (error) {
    console.error('rejectRegistration error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to reject registration',
    });
  }
}

/**
 * Resubmit a previously rejected registration application
 * POST /api/approvals/resubmit
 * Authenticated user with REJECTED status
 */
async function resubmitRegistration(req, res) {
  try {
    const userId = req.userId;
    const {
      firstName,
      lastName,
      phone,
      address,
      city,
      state,
      pincode,
      // Role specifics
      agencyName,
      licenseNumber,
      reraNumber,
      companyName,
      registrationNumber,
      barCouncilNumber,
      qualifications,
      resubmissionNotes,
    } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true, profile: true },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'User account not found',
      });
    }

    if (user.status !== 'REJECTED') {
      return res.status(400).json({
        success: false,
        error: 'InvalidAction',
        message: `Only accounts with REJECTED status can resubmit. Current status: ${user.status}`,
      });
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      // 1. Transition status back to PENDING
      const u = await tx.user.update({
        where: { id: userId },
        data: {
          status: 'PENDING',
          phone: phone ? phone.trim() : user.phone,
        },
      });

      // 2. Update User Profile
      await tx.userProfile.update({
        where: { userId },
        data: {
          firstName: firstName ? firstName.trim() : user.profile?.firstName,
          lastName: lastName ? lastName.trim() : user.profile?.lastName,
          address: address || user.profile?.address,
          city: city || user.profile?.city,
          state: state || user.profile?.state,
          pincode: pincode || user.profile?.pincode,
        },
      });

      // 3. Update Role specific profile
      if (user.role.name === 'BROKER') {
        await tx.brokerProfile.updateMany({
          where: { userId },
          data: {
            agencyName: agencyName || undefined,
            licenseNumber: licenseNumber || undefined,
            reraNumber: reraNumber || undefined,
          },
        });
      } else if (user.role.name === 'DEVELOPER') {
        await tx.developerProfile.updateMany({
          where: { userId },
          data: {
            companyName: companyName || undefined,
            registrationNumber: registrationNumber || undefined,
            reraNumber: reraNumber || undefined,
          },
        });
      } else if (user.role.name === 'LEGAL_CONSULTANT') {
        await tx.legalConsultantProfile.updateMany({
          where: { userId },
          data: {
            barCouncilNumber: barCouncilNumber || undefined,
            qualifications: qualifications || undefined,
          },
        });
      }

      // 4. Update RegistrationApproval record
      await tx.registrationApproval.update({
        where: { userId },
        data: {
          status: 'PENDING',
          remarks: resubmissionNotes || 'Application resubmitted by user with corrected information.',
          reviewedAt: null,
          reviewedByAdminId: null,
        },
      });

      // 5. Create audit log
      await tx.auditLog.create({
        data: {
          userId,
          action: 'REGISTRATION_RESUBMITTED',
          module: 'AUTH',
          details: {
            email: user.email,
            resubmissionNotes,
          },
        },
      });

      return u;
    });

    return res.status(200).json({
      success: true,
      message: 'Your registration application has been resubmitted successfully and is now pending administrator review.',
      status: updatedUser.status,
    });
  } catch (error) {
    console.error('resubmitRegistration error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to resubmit application',
    });
  }
}

/**
 * Manage account status (SUSPEND, DEACTIVATE, REACTIVATE)
 * PATCH /api/approvals/:userId/status
 * Super Admin exclusive
 */
async function updateAccountStatus(req, res) {
  try {
    const { userId } = req.params;
    const { status, remarks } = req.body;
    const adminId = req.userId;

    const validStatuses = ['APPROVED', 'SUSPENDED', 'DEACTIVATED', 'PENDING'];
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

    // Protect Super Admin from being suspended or deactivated
    if (user.role.name === 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'ForbiddenAction',
        message: 'The Super Admin account cannot be suspended or deactivated',
      });
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id: userId },
        data: { status: targetStatus },
      });

      await tx.notification.create({
        data: {
          userId,
          title: 'Account Status Changed',
          message: `Your account status has been changed to ${targetStatus}.${remarks ? ` Reason: ${remarks}` : ''}`,
          type: 'ACCOUNT_STATUS',
        },
      });

      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: `USER_STATUS_${targetStatus}`,
          module: 'USER_MANAGEMENT',
          details: {
            targetUserId: userId,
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
      message: `User status changed to ${targetStatus}`,
      data: {
        userId: updatedUser.id,
        status: updatedUser.status,
      },
    });
  } catch (error) {
    console.error('updateAccountStatus error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update account status',
    });
  }
}

module.exports = {
  getPendingRegistrations,
  getRegistrationDetail,
  approveRegistration,
  rejectRegistration,
  resubmitRegistration,
  updateAccountStatus,
};
