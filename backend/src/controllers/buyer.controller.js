const prisma = require('../config/prisma');

/**
 * Get Buyer Dashboard Summary & Metrics
 * GET /api/buyer/dashboard-summary
 */
async function getDashboardSummary(req, res) {
  try {
    const buyerId = req.userId;

    const [shortlistsCount, enquiriesCount, visitsCount, consultationsCount, bookingsCount] = await Promise.all([
      prisma.shortlist.count({ where: { userId: buyerId } }),
      prisma.enquiry.count({ where: { buyerId } }),
      prisma.siteVisit.count({ where: { buyerId } }),
      prisma.legalConsultation.count({ where: { buyerId } }),
      prisma.booking.count({ where: { buyerId } }),
    ]);

    const recentEnquiries = await prisma.enquiry.findMany({
      where: { buyerId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        property: { select: { id: true, title: true, slug: true, price: true } },
        assignedBroker: { select: { email: true, profile: { select: { firstName: true, lastName: true } } } },
      },
    });

    const upcomingVisits = await prisma.siteVisit.findMany({
      where: { buyerId, status: { in: ['REQUESTED', 'ACCEPTED'] } },
      take: 5,
      orderBy: { visitDate: 'asc' },
      include: {
        property: { select: { id: true, title: true, slug: true, location: true } },
        hostUser: { select: { email: true, profile: { select: { firstName: true, lastName: true } } } },
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          shortlists: shortlistsCount,
          enquiries: enquiriesCount,
          siteVisits: visitsCount,
          consultations: consultationsCount,
          bookings: bookingsCount,
        },
        recentEnquiries,
        upcomingVisits,
      },
    });
  } catch (error) {
    console.error('getDashboardSummary error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve buyer dashboard summary',
    });
  }
}

/**
 * Get Buyer Shortlisted Properties
 * GET /api/buyer/shortlists
 */
async function getShortlists(req, res) {
  try {
    const buyerId = req.userId;

    const shortlists = await prisma.shortlist.findMany({
      where: { userId: buyerId },
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          include: {
            category: true,
            location: true,
            images: { take: 1, orderBy: { displayOrder: 'asc' } },
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: shortlists.map((s) => s.property),
    });
  } catch (error) {
    console.error('getShortlists error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve shortlists',
    });
  }
}

/**
 * Toggle Property Shortlist (Add if not exists, remove if exists)
 * POST /api/buyer/shortlists/:propertyId
 */
async function toggleShortlist(req, res) {
  try {
    const buyerId = req.userId;
    const { propertyId } = req.params;

    const existing = await prisma.shortlist.findUnique({
      where: {
        userId_propertyId: { userId: buyerId, propertyId },
      },
    });

    if (existing) {
      await prisma.shortlist.delete({
        where: { id: existing.id },
      });
      return res.status(200).json({
        success: true,
        isShortlisted: false,
        message: 'Property removed from your shortlist',
      });
    }

    await prisma.shortlist.create({
      data: {
        userId: buyerId,
        propertyId,
      },
    });

    return res.status(201).json({
      success: true,
      isShortlisted: true,
      message: 'Property added to your shortlist',
    });
  } catch (error) {
    console.error('toggleShortlist error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update shortlist',
    });
  }
}

/**
 * Get Buyer Enquiries
 * GET /api/buyer/enquiries
 */
async function getEnquiries(req, res) {
  try {
    const buyerId = req.userId;

    const enquiries = await prisma.enquiry.findMany({
      where: { buyerId },
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          include: { location: true },
        },
        assignedBroker: {
          select: {
            email: true,
            phone: true,
            profile: true,
            brokerProfile: true,
          },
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
 * Submit New Property Enquiry
 * POST /api/buyer/enquiries
 */
async function createEnquiry(req, res) {
  try {
    const buyerId = req.userId;
    const { propertyId, projectId, subject, message } = req.body;

    if (!message || message.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Message must be at least 5 characters long',
      });
    }

    let assignedBrokerId = null;
    let targetSellerId = null;

    if (propertyId) {
      const prop = await prisma.property.findUnique({
        where: { id: propertyId },
        select: { sellerId: true, brokerId: true, title: true },
      });
      if (prop) {
        targetSellerId = prop.sellerId;
        assignedBrokerId = prop.brokerId || null;
      }
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        buyerId,
        propertyId: propertyId || null,
        projectId: projectId || null,
        assignedBrokerId,
        subject: subject ? subject.trim() : 'Property Inquiry',
        message: message.trim(),
        status: 'NEW',
        source: 'BUYER_DASHBOARD',
      },
    });

    // Notify seller or broker
    if (targetSellerId) {
      await prisma.notification.create({
        data: {
          userId: targetSellerId,
          title: 'New Property Inquiry Received',
          message: `A buyer submitted an inquiry on your listing.`,
          type: 'NEW_ENQUIRY',
          link: '/dashboard/seller/enquiries',
        },
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully. The property representative will contact you shortly.',
      data: enquiry,
    });
  } catch (error) {
    console.error('createEnquiry error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to submit inquiry',
    });
  }
}

/**
 * Get Buyer Site Visits
 * GET /api/buyer/site-visits
 */
async function getSiteVisits(req, res) {
  try {
    const buyerId = req.userId;

    const visits = await prisma.siteVisit.findMany({
      where: { buyerId },
      orderBy: { visitDate: 'desc' },
      include: {
        property: {
          include: { location: true },
        },
        hostUser: {
          select: {
            email: true,
            phone: true,
            profile: true,
          },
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
 * Request a Site Visit
 * POST /api/buyer/site-visits
 */
async function requestSiteVisit(req, res) {
  try {
    const buyerId = req.userId;
    const { propertyId, projectId, visitDate, timeSlot, remarks } = req.body;

    if (!visitDate || !timeSlot || (!propertyId && !projectId)) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Target property/project, visit date, and preferred time slot are required',
      });
    }

    let hostUserId = null;
    if (propertyId) {
      const prop = await prisma.property.findUnique({
        where: { id: propertyId },
        select: { sellerId: true, brokerId: true },
      });
      hostUserId = prop?.brokerId || prop?.sellerId;
    }

    if (!hostUserId) {
      // Fallback to first superadmin or seller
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
        remarks: remarks || null,
      },
    });

    // Notify host
    await prisma.notification.create({
      data: {
        userId: hostUserId,
        title: 'New Site Visit Request',
        message: `A buyer requested a site visit on ${new Date(visitDate).toLocaleDateString()} (${timeSlot}).`,
        type: 'SITE_VISIT',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Site visit request sent successfully. You will be notified once confirmed.',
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
 * Get Buyer Legal Consultations
 * GET /api/buyer/consultations
 */
async function getConsultations(req, res) {
  try {
    const buyerId = req.userId;

    const consultations = await prisma.legalConsultation.findMany({
      where: { buyerId },
      orderBy: { createdAt: 'desc' },
      include: {
        consultant: {
          select: {
            email: true,
            phone: true,
            profile: true,
            legalConsultantProfile: true,
          },
        },
        documentReviews: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: consultations,
    });
  } catch (error) {
    console.error('getConsultations error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve legal consultations',
    });
  }
}

module.exports = {
  getDashboardSummary,
  getShortlists,
  toggleShortlist,
  getEnquiries,
  createEnquiry,
  getSiteVisits,
  requestSiteVisit,
  getConsultations,
};
