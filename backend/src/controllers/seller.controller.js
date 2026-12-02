const prisma = require('../config/prisma');

/**
 * Get Seller Dashboard Summary & Metrics
 * GET /api/seller/dashboard-summary
 */
async function getDashboardSummary(req, res) {
  try {
    const sellerId = req.userId;

    // Fetch property metrics
    const [
      totalProperties,
      approvedProperties,
      pendingProperties,
      rejectedProperties,
      availableProperties,
      propertiesWithViews,
    ] = await Promise.all([
      prisma.property.count({ where: { sellerId } }),
      prisma.property.count({ where: { sellerId, approvalStatus: 'APPROVED' } }),
      prisma.property.count({ where: { sellerId, approvalStatus: 'PENDING_APPROVAL' } }),
      prisma.property.count({ where: { sellerId, approvalStatus: 'REJECTED' } }),
      prisma.property.count({ where: { sellerId, approvalStatus: 'APPROVED', isAvailable: true } }),
      prisma.property.aggregate({
        where: { sellerId },
        _sum: { viewCount: true, price: true },
      }),
    ]);

    // Fetch enquiries for seller's properties
    const [totalEnquiries, newEnquiries] = await Promise.all([
      prisma.enquiry.count({
        where: { property: { sellerId } },
      }),
      prisma.enquiry.count({
        where: { property: { sellerId }, status: 'NEW' },
      }),
    ]);

    // Fetch site visits for seller's properties
    const [totalVisits, upcomingVisitsCount] = await Promise.all([
      prisma.siteVisit.count({
        where: {
          OR: [{ property: { sellerId } }, { hostUserId: sellerId }],
        },
      }),
      prisma.siteVisit.count({
        where: {
          OR: [{ property: { sellerId } }, { hostUserId: sellerId }],
          status: { in: ['REQUESTED', 'ACCEPTED'] },
        },
      }),
    ]);

    // Recent 5 enquiries
    const recentEnquiries = await prisma.enquiry.findMany({
      where: { property: { sellerId } },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        property: { select: { id: true, title: true, slug: true, price: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    // Recent 5 upcoming site visits
    const upcomingVisits = await prisma.siteVisit.findMany({
      where: {
        OR: [{ property: { sellerId } }, { hostUserId: sellerId }],
        status: { in: ['REQUESTED', 'ACCEPTED'] },
      },
      take: 5,
      orderBy: { visitDate: 'asc' },
      include: {
        property: { select: { id: true, title: true, slug: true, location: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalProperties,
          approvedProperties,
          pendingProperties,
          rejectedProperties,
          availableProperties,
          totalViews: propertiesWithViews._sum.viewCount || 0,
          portfolioValue: propertiesWithViews._sum.price || 0,
          totalEnquiries,
          newEnquiries,
          totalVisits,
          upcomingVisits: upcomingVisitsCount,
        },
        recentEnquiries,
        upcomingVisits,
      },
    });
  } catch (error) {
    console.error('getSellerDashboardSummary error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve seller dashboard summary',
    });
  }
}

/**
 * Get Seller Properties with Filtering & Pagination
 * GET /api/seller/properties
 */
async function getSellerProperties(req, res) {
  try {
    const sellerId = req.userId;
    const { status, purpose, isAvailable, search } = req.query;

    const where = { sellerId };

    if (status) {
      where.approvalStatus = status.toUpperCase();
    }
    if (purpose) {
      where.purpose = purpose.toUpperCase();
    }
    if (isAvailable !== undefined && isAvailable !== '') {
      where.isAvailable = isAvailable === 'true';
    }
    if (search && search.trim()) {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        { address: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    const properties = await prisma.property.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        location: true,
        images: { orderBy: { displayOrder: 'asc' }, take: 1 },
        broker: { select: { email: true, profile: true } },
        _count: {
          select: { enquiries: true, siteVisits: true, shortlists: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: properties,
    });
  } catch (error) {
    console.error('getSellerProperties error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve seller properties',
    });
  }
}

/**
 * Get Single Property Details for Seller
 * GET /api/seller/properties/:id
 */
async function getSellerPropertyById(req, res) {
  try {
    const sellerId = req.userId;
    const { id } = req.params;

    const property = await prisma.property.findFirst({
      where: { id, sellerId },
      include: {
        category: true,
        location: true,
        images: true,
        documents: true,
        amenities: { include: { amenity: true } },
        enquiries: {
          orderBy: { createdAt: 'desc' },
          include: { buyer: { select: { email: true, phone: true, profile: true } } },
        },
        siteVisits: {
          orderBy: { visitDate: 'desc' },
          include: { buyer: { select: { email: true, phone: true, profile: true } } },
        },
      },
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Property not found or does not belong to you',
      });
    }

    return res.status(200).json({
      success: true,
      data: property,
    });
  } catch (error) {
    console.error('getSellerPropertyById error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve property details',
    });
  }
}

/**
 * Update Property Listing
 * PATCH /api/seller/properties/:id
 */
async function updateSellerProperty(req, res) {
  try {
    const sellerId = req.userId;
    const { id } = req.params;
    const {
      title,
      description,
      price,
      builtUpArea,
      carpetArea,
      bedrooms,
      bathrooms,
      furnishingStatus,
      isAvailable,
      address,
    } = req.body;

    const existing = await prisma.property.findFirst({
      where: { id, sellerId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Property not found or does not belong to you',
      });
    }

    const updateData = {};
    if (title) updateData.title = title.trim();
    if (description) updateData.description = description.trim();
    if (price !== undefined) updateData.price = parseFloat(price);
    if (builtUpArea !== undefined) updateData.builtUpArea = parseFloat(builtUpArea);
    if (carpetArea !== undefined) updateData.carpetArea = parseFloat(carpetArea);
    if (bedrooms !== undefined) updateData.bedrooms = parseInt(bedrooms, 10);
    if (bathrooms !== undefined) updateData.bathrooms = parseInt(bathrooms, 10);
    if (furnishingStatus) updateData.furnishingStatus = furnishingStatus;
    if (isAvailable !== undefined) updateData.isAvailable = Boolean(isAvailable);
    if (address) updateData.address = address.trim();

    const updated = await prisma.property.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: 'Property listing updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('updateSellerProperty error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update property listing',
    });
  }
}

/**
 * Toggle Property Availability
 * PATCH /api/seller/properties/:id/availability
 */
async function togglePropertyAvailability(req, res) {
  try {
    const sellerId = req.userId;
    const { id } = req.params;

    const existing = await prisma.property.findFirst({
      where: { id, sellerId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Property not found or does not belong to you',
      });
    }

    const updated = await prisma.property.update({
      where: { id },
      data: { isAvailable: !existing.isAvailable },
    });

    return res.status(200).json({
      success: true,
      message: `Property is now marked as ${updated.isAvailable ? 'Available' : 'Unavailable/Sold'}`,
      data: updated,
    });
  } catch (error) {
    console.error('togglePropertyAvailability error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to toggle property availability',
    });
  }
}

/**
 * Delete Property Listing
 * DELETE /api/seller/properties/:id
 */
async function deleteSellerProperty(req, res) {
  try {
    const sellerId = req.userId;
    const { id } = req.params;

    const existing = await prisma.property.findFirst({
      where: { id, sellerId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Property not found or does not belong to you',
      });
    }

    await prisma.property.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: 'Property listing removed successfully',
    });
  } catch (error) {
    console.error('deleteSellerProperty error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to delete property listing',
    });
  }
}

/**
 * Get Enquiries for Seller's Properties
 * GET /api/seller/enquiries
 */
async function getSellerEnquiries(req, res) {
  try {
    const sellerId = req.userId;

    const enquiries = await prisma.enquiry.findMany({
      where: { property: { sellerId } },
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          select: { id: true, title: true, slug: true, price: true, location: true },
        },
        buyer: {
          select: { email: true, phone: true, profile: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: enquiries,
    });
  } catch (error) {
    console.error('getSellerEnquiries error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve enquiries',
    });
  }
}

/**
 * Update Enquiry Status & Notes
 * PATCH /api/seller/enquiries/:id/status
 */
async function updateEnquiryStatus(req, res) {
  try {
    const sellerId = req.userId;
    const { id } = req.params;
    const { status, internalNotes } = req.body;

    // Check ownership
    const enquiry = await prisma.enquiry.findFirst({
      where: { id, property: { sellerId } },
      include: { property: true },
    });

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Enquiry not found or not associated with your properties',
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (internalNotes !== undefined) updateData.internalNotes = internalNotes;

    const updated = await prisma.enquiry.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: 'Enquiry status updated successfully',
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
 * Get Site Visits for Seller's Properties
 * GET /api/seller/site-visits
 */
async function getSellerSiteVisits(req, res) {
  try {
    const sellerId = req.userId;

    const visits = await prisma.siteVisit.findMany({
      where: {
        OR: [{ property: { sellerId } }, { hostUserId: sellerId }],
      },
      orderBy: { visitDate: 'desc' },
      include: {
        property: {
          select: { id: true, title: true, slug: true, location: true },
        },
        buyer: {
          select: { email: true, phone: true, profile: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: visits,
    });
  } catch (error) {
    console.error('getSellerSiteVisits error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve site visits',
    });
  }
}

/**
 * Update Site Visit Status (Accept / Reject / Reschedule / Complete)
 * PATCH /api/seller/site-visits/:id/status
 */
async function updateSiteVisitStatus(req, res) {
  try {
    const sellerId = req.userId;
    const { id } = req.params;
    const { status, remarks, feedback } = req.body;

    const visit = await prisma.siteVisit.findFirst({
      where: {
        id,
        OR: [{ property: { sellerId } }, { hostUserId: sellerId }],
      },
      include: { property: true },
    });

    if (!visit) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Site visit not found or does not belong to your listing',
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

    // Notify Buyer about status update
    await prisma.notification.create({
      data: {
        userId: visit.buyerId,
        title: `Site Visit ${status}`,
        message: `Your site visit for "${visit.property?.title || 'Property'}" has been updated to ${status}.`,
        type: 'SITE_VISIT',
        link: '/dashboard/buyer/site-visits',
      },
    });

    return res.status(200).json({
      success: true,
      message: `Site visit status updated to ${status}`,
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

module.exports = {
  getDashboardSummary,
  getSellerProperties,
  getSellerPropertyById,
  updateSellerProperty,
  togglePropertyAvailability,
  deleteSellerProperty,
  getSellerEnquiries,
  updateEnquiryStatus,
  getSellerSiteVisits,
  updateSiteVisitStatus,
};
