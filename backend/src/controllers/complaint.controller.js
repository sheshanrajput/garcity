const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * 1. File a New Complaint (Complainant)
 */
exports.fileComplaint = async (req, res) => {
  try {
    const { targetType, targetId, subject, description } = req.body;

    if (!subject || !subject.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Complaint subject is required',
      });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Complaint description is required',
      });
    }

    const validTargets = ['PROPERTY', 'BROKER', 'DEVELOPER', 'LEGAL_CONSULTANT', 'PLATFORM'];
    const chosenTarget = targetType && validTargets.includes(targetType.toUpperCase())
      ? targetType.toUpperCase()
      : 'PLATFORM';

    const complaint = await prisma.complaint.create({
      data: {
        userId: req.user.id,
        targetType: chosenTarget,
        targetId: targetId || null,
        subject: subject.trim(),
        description: description.trim(),
        status: 'OPEN',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: {
              select: { firstName: true, lastName: true },
            },
          },
        },
      },
    });

    // Notify Super Admin of new complaint
    try {
      const adminUsers = await prisma.user.findMany({
        where: { role: { name: 'SUPER_ADMIN' } },
        take: 5,
      });

      for (const admin of adminUsers) {
        await prisma.notification.create({
          data: {
            userId: admin.id,
            title: `New Grievance Ticket #${complaint.id.slice(0, 8)}`,
            message: `Subject: ${complaint.subject} filed by ${req.user.email}`,
            type: 'SYSTEM',
            link: `/dashboard/super-admin/complaints`,
          },
        });
      }
    } catch (notifErr) {
      console.warn('Notification to admin failed:', notifErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Complaint registered successfully. Our dispute resolution team will review it shortly.',
      data: complaint,
    });
  } catch (error) {
    console.error('Error filing complaint:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: error.message,
    });
  }
};

/**
 * 2. Get User's Own Filed Complaints
 */
exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        assignedAdmin: {
          select: {
            id: true,
            email: true,
            profile: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: complaints,
    });
  } catch (error) {
    console.error('Error fetching user complaints:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: error.message,
    });
  }
};

/**
 * 3. Super Admin: List All Complaints with Filters
 */
exports.getAllComplaints = async (req, res) => {
  try {
    const { status, targetType, search, page = 1, limit = 20 } = req.query;

    const where = {};
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (targetType && targetType !== 'ALL') {
      where.targetType = targetType;
    }
    if (search && search.trim()) {
      where.OR = [
        { subject: { contains: search.trim(), mode: 'insensitive' } },
        { description: { contains: search.trim(), mode: 'insensitive' } },
        { user: { email: { contains: search.trim(), mode: 'insensitive' } } },
      ];
    }

    const take = parseInt(limit) || 20;
    const skip = (Math.max(1, parseInt(page)) - 1) * take;

    const [total, complaints, statusCounts] = await Promise.all([
      prisma.complaint.count({ where }),
      prisma.complaint.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: { select: { name: true } },
              profile: { select: { firstName: true, lastName: true, phone: true } },
            },
          },
          assignedAdmin: {
            select: {
              id: true,
              email: true,
              profile: { select: { firstName: true, lastName: true } },
            },
          },
        },
      }),
      prisma.complaint.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
    ]);

    const counts = {
      TOTAL: 0,
      OPEN: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
      CLOSED: 0,
      REJECTED: 0,
    };

    statusCounts.forEach((s) => {
      counts[s.status] = s._count.status;
      counts.TOTAL += s._count.status;
    });

    return res.status(200).json({
      success: true,
      data: {
        complaints,
        counts,
        pagination: {
          total,
          page: parseInt(page),
          limit: take,
          totalPages: Math.ceil(total / take),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching all complaints:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: error.message,
    });
  }
};

/**
 * 4. Get Complaint Detail by ID
 */
exports.getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: { select: { name: true } },
            profile: { select: { firstName: true, lastName: true, phone: true } },
          },
        },
        assignedAdmin: {
          select: {
            id: true,
            email: true,
            profile: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Complaint ticket not found',
      });
    }

    // Authorization: User can only see their own complaint unless they are Super Admin
    const isAdmin = req.user.role?.name === 'SUPER_ADMIN';
    if (!isAdmin && complaint.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'You are not authorized to view this complaint ticket',
      });
    }

    return res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    console.error('Error fetching complaint by id:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: error.message,
    });
  }
};

/**
 * 5. Super Admin: Update Complaint Status & Resolution Notes
 */
exports.updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes, assignedAdminId } = req.body;

    const existing = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Complaint ticket not found',
      });
    }

    const data = {};
    if (status) {
      data.status = status;
      if (status === 'RESOLVED' || status === 'CLOSED') {
        data.resolvedAt = new Date();
      }
    }
    if (resolutionNotes !== undefined) {
      data.resolutionNotes = resolutionNotes;
    }
    if (assignedAdminId !== undefined) {
      data.assignedAdminId = assignedAdminId || req.user.id;
    }

    const updated = await prisma.complaint.update({
      where: { id },
      data,
      include: {
        user: { select: { id: true, email: true } },
        assignedAdmin: { select: { id: true, email: true } },
      },
    });

    // Notify the user of the resolution update
    try {
      await prisma.notification.create({
        data: {
          userId: updated.userId,
          title: `Update on Ticket #${updated.id.slice(0, 8)}: ${updated.status}`,
          message: resolutionNotes
            ? `Admin response: ${resolutionNotes}`
            : `Your grievance ticket status has been changed to ${updated.status}.`,
          type: 'SYSTEM',
          link: `/dashboard/buyer/complaints`,
        },
      });
    } catch (nErr) {
      console.warn('Failed to notify complainant of resolution:', nErr.message);
    }

    return res.status(200).json({
      success: true,
      message: `Complaint ticket updated to ${updated.status}`,
      data: updated,
    });
  } catch (error) {
    console.error('Error updating complaint status:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: error.message,
    });
  }
};
