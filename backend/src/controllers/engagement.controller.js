const prisma = require('../config/prisma');

/**
 * Submit New Property or Project Enquiry
 * POST /api/engagement/enquiries
 */
async function submitEnquiry(req, res) {
  try {
    const buyerId = req.userId;
    const { propertyId, projectId, subject, message, assignedBrokerId, source } = req.body;

    if (!message || message.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Enquiry message must be at least 5 characters long',
      });
    }

    if (!propertyId && !projectId) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Either propertyId or projectId must be specified',
      });
    }

    let targetOwnerId = null;
    let initialBrokerId = assignedBrokerId || null;
    let targetTitle = 'Listing';

    if (propertyId) {
      const property = await prisma.property.findUnique({
        where: { id: propertyId },
        select: { sellerId: true, brokerId: true, title: true },
      });
      if (property) {
        targetOwnerId = property.sellerId;
        if (!initialBrokerId && property.brokerId) {
          initialBrokerId = property.brokerId;
        }
        targetTitle = property.title;
      }
    } else if (projectId) {
      const project = await prisma.project.findUnique({
        where: { id: projectId },
        select: { developerId: true, name: true },
      });
      if (project) {
        targetOwnerId = project.developerId;
        targetTitle = project.name;
      }
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        buyerId,
        propertyId: propertyId || null,
        projectId: projectId || null,
        assignedBrokerId: initialBrokerId,
        subject: subject ? subject.trim() : `Inquiry for ${targetTitle}`,
        message: message.trim(),
        status: 'NEW',
        source: source || 'MARKETPLACE',
      },
      include: {
        property: { select: { id: true, title: true, slug: true, price: true } },
        project: { select: { id: true, name: true, slug: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    // Notify listing owner
    if (targetOwnerId) {
      await prisma.notification.create({
        data: {
          userId: targetOwnerId,
          title: 'New Listing Inquiry Received',
          message: `A prospective buyer submitted an inquiry on "${targetTitle}".`,
          type: 'NEW_ENQUIRY',
          link: '/dashboard/seller/enquiries',
        },
      });
    }

    // If broker is assigned, notify broker
    if (initialBrokerId && initialBrokerId !== targetOwnerId) {
      await prisma.notification.create({
        data: {
          userId: initialBrokerId,
          title: 'New Client Lead Assigned',
          message: `You have been assigned an inquiry on "${targetTitle}".`,
          type: 'LEAD_ASSIGNMENT',
          link: '/dashboard/broker/leads',
        },
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully. A representative will contact you shortly.',
      data: enquiry,
    });
  } catch (error) {
    console.error('submitEnquiry error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to submit enquiry',
    });
  }
}

/**
 * Get Cross-Role Enquiries
 * GET /api/engagement/enquiries
 */
async function getEnquiries(req, res) {
  try {
    const userId = req.userId;
    const userRole = req.userRole;
    const { status, search, assignedBrokerId, propertyId, projectId } = req.query;

    const where = {};

    // Role-specific scoping
    if (userRole === 'SUPER_ADMIN') {
      if (assignedBrokerId) where.assignedBrokerId = assignedBrokerId;
      if (propertyId) where.propertyId = propertyId;
      if (projectId) where.projectId = projectId;
    } else if (userRole === 'BUYER') {
      where.buyerId = userId;
    } else if (userRole === 'SELLER') {
      where.property = { sellerId: userId };
    } else if (userRole === 'BROKER') {
      where.OR = [{ assignedBrokerId: userId }, { property: { brokerId: userId } }];
    } else if (userRole === 'DEVELOPER') {
      where.project = { developerId: userId };
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search && search.trim()) {
      where.AND = [
        {
          OR: [
            { subject: { contains: search.trim(), mode: 'insensitive' } },
            { message: { contains: search.trim(), mode: 'insensitive' } },
          ],
        },
      ];
    }

    const enquiries = await prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          select: { id: true, title: true, slug: true, price: true, location: true },
        },
        project: {
          select: { id: true, name: true, slug: true, location: true },
        },
        buyer: {
          select: { id: true, email: true, phone: true, profile: true },
        },
        assignedBroker: {
          select: { id: true, email: true, phone: true, profile: true, brokerProfile: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: enquiries,
    });
  } catch (error) {
    console.error('getEnquiries error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve enquiries',
    });
  }
}

/**
 * Assign Lead to Broker (Super Admin or Listing Owner)
 * PATCH /api/engagement/enquiries/:id/assign
 */
async function assignLeadToBroker(req, res) {
  try {
    const { id } = req.params;
    const { brokerId } = req.body;

    if (!brokerId) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Target brokerId is required',
      });
    }

    // Verify target broker exists and has BROKER role
    const broker = await prisma.user.findFirst({
      where: { id: brokerId, role: { name: 'BROKER' } },
      include: { profile: true },
    });

    if (!broker) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Designated broker not found or does not have BROKER credentials',
      });
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: {
        assignedBrokerId: brokerId,
        status: 'CONTACTED',
      },
      include: {
        property: true,
        project: true,
      },
    });

    // Notify assigned broker
    await prisma.notification.create({
      data: {
        userId: brokerId,
        title: 'New Client Lead Assigned to You',
        message: `You have been assigned to handle inquiry on "${updated.property?.title || updated.project?.name || 'Listing'}".`,
        type: 'LEAD_ASSIGNMENT',
        link: '/dashboard/broker/leads',
      },
    });

    return res.status(200).json({
      success: true,
      message: `Lead assigned successfully to ${broker.profile?.firstName || 'Broker'} ${broker.profile?.lastName || ''}`,
      data: updated,
    });
  } catch (error) {
    console.error('assignLeadToBroker error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to assign lead',
    });
  }
}

/**
 * Update Enquiry Stage & Follow-up
 * PATCH /api/engagement/enquiries/:id/status
 */
async function updateEnquiryStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, internalNotes, followUpDate } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (internalNotes !== undefined) updateData.internalNotes = internalNotes;
    if (followUpDate !== undefined) {
      updateData.followUpDate = followUpDate ? new Date(followUpDate) : null;
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: `Enquiry status updated to ${updated.status}`,
      data: updated,
    });
  } catch (error) {
    console.error('updateEnquiryStatus error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update enquiry status',
    });
  }
}

/**
 * Request Site Visit Appointment
 * POST /api/engagement/site-visits
 */
async function requestSiteVisit(req, res) {
  try {
    const buyerId = req.userId;
    const { propertyId, projectId, visitDate, timeSlot, remarks } = req.body;

    if (!visitDate || !timeSlot || (!propertyId && !projectId)) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Target property/project, inspection date, and time slot are required',
      });
    }

    let hostUserId = null;
    let targetTitle = 'Property';

    if (propertyId) {
      const prop = await prisma.property.findUnique({
        where: { id: propertyId },
        select: { sellerId: true, brokerId: true, title: true },
      });
      if (prop) {
        hostUserId = prop.brokerId || prop.sellerId;
        targetTitle = prop.title;
      }
    } else if (projectId) {
      const proj = await prisma.project.findUnique({
        where: { id: projectId },
        select: { developerId: true, name: true },
      });
      if (proj) {
        hostUserId = proj.developerId;
        targetTitle = proj.name;
      }
    }

    if (!hostUserId) {
      const admin = await prisma.user.findFirst({ where: { role: { name: 'SUPER_ADMIN' } } });
      hostUserId = admin.id;
    }

    const visit = await prisma.siteVisit.create({
      data: {
        buyerId,
        propertyId: propertyId || null,
        projectId: projectId || null,
        hostUserId,
        visitDate: new Date(visitDate),
        timeSlot: timeSlot.trim(),
        status: 'REQUESTED',
        remarks: remarks ? remarks.trim() : null,
      },
      include: {
        property: { select: { title: true, location: true } },
        project: { select: { name: true, location: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    // Notify host
    await prisma.notification.create({
      data: {
        userId: hostUserId,
        title: 'New Site Inspection Request',
        message: `A client requested a site tour on ${new Date(visitDate).toLocaleDateString()} (${timeSlot}) for "${targetTitle}".`,
        type: 'SITE_VISIT',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Site visit request registered. The host representative will confirm your appointment slot.',
      data: visit,
    });
  } catch (error) {
    console.error('requestSiteVisit error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to request site visit',
    });
  }
}

/**
 * Get Cross-Role Site Visits
 * GET /api/engagement/site-visits
 */
async function getSiteVisits(req, res) {
  try {
    const userId = req.userId;
    const userRole = req.userRole;
    const { status } = req.query;

    const where = {};

    if (userRole === 'SUPER_ADMIN') {
      // Super Admin sees all platform visits
    } else if (userRole === 'BUYER') {
      where.buyerId = userId;
    } else if (userRole === 'SELLER') {
      where.OR = [{ property: { sellerId: userId } }, { hostUserId: userId }];
    } else if (userRole === 'BROKER') {
      where.OR = [{ hostUserId: userId }, { property: { brokerId: userId } }];
    } else if (userRole === 'DEVELOPER') {
      where.OR = [{ project: { developerId: userId } }, { hostUserId: userId }];
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    const visits = await prisma.siteVisit.findMany({
      where,
      orderBy: { visitDate: 'desc' },
      include: {
        property: {
          select: { id: true, title: true, slug: true, location: true },
        },
        project: {
          select: { id: true, name: true, slug: true, location: true },
        },
        buyer: {
          select: { id: true, email: true, phone: true, profile: true },
        },
        hostUser: {
          select: { id: true, email: true, phone: true, profile: true, role: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: visits,
    });
  } catch (error) {
    console.error('getSiteVisits error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve site visits',
    });
  }
}

/**
 * Update Site Visit Status (Confirm, Complete, Cancel)
 * PATCH /api/engagement/site-visits/:id/status
 */
async function updateSiteVisitStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, remarks, feedback } = req.body;

    const visit = await prisma.siteVisit.findUnique({
      where: { id },
      include: { property: true, project: true },
    });

    if (!visit) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Site visit not found',
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (remarks !== undefined) updateData.remarks = remarks;
    if (feedback !== undefined) updateData.feedback = feedback;

    const updated = await prisma.siteVisit.update({
      where: { id },
      data: updateData,
    });

    // Notify buyer
    if (status) {
      await prisma.notification.create({
        data: {
          userId: visit.buyerId,
          title: `Site Walkthrough ${status}`,
          message: `Your site visit for "${visit.property?.title || visit.project?.name || 'Property'}" is now marked as ${status}.`,
          type: 'SITE_VISIT',
          link: '/dashboard/buyer/site-visits',
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: `Site visit updated to ${status}`,
      data: updated,
    });
  } catch (error) {
    console.error('updateSiteVisitStatus error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update site visit status',
    });
  }
}

/**
 * Get User In-App Notifications
 * GET /api/engagement/notifications
 */
async function getNotifications(req, res) {
  try {
    const userId = req.userId;

    const [unreadCount, notifications] = await Promise.all([
      prisma.notification.count({ where: { userId, isRead: false } }),
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        unreadCount,
        notifications,
      },
    });
  } catch (error) {
    console.error('getNotifications error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve notifications',
    });
  }
}

/**
 * Mark Single Notification as Read
 * PATCH /api/engagement/notifications/:id/read
 */
async function markNotificationRead(req, res) {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const updated = await prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: updated,
    });
  } catch (error) {
    console.error('markNotificationRead error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to mark notification read',
    });
  }
}

/**
 * Mark All Notifications as Read
 * PATCH /api/engagement/notifications/read-all
 */
async function markAllNotificationsRead(req, res) {
  try {
    const userId = req.userId;

    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    console.error('markAllNotificationsRead error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to mark all notifications read',
    });
  }
}

module.exports = {
  submitEnquiry,
  getEnquiries,
  assignLeadToBroker,
  updateEnquiryStatus,
  requestSiteVisit,
  getSiteVisits,
  updateSiteVisitStatus,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};

