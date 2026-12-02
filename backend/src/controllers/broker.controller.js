const prisma = require('../config/prisma');

/**
 * Get Broker CRM Dashboard Summary
 * GET /api/broker/dashboard-summary
 */
async function getDashboardSummary(req, res) {
  try {
    const brokerId = req.userId;

    // Broker profile info
    const profile = await prisma.brokerProfile.findUnique({
      where: { userId: brokerId },
    });

    // Count assigned leads (Enquiries where broker is assigned directly or on broker's property)
    const [
      totalLeads,
      newLeads,
      inDiscussionLeads,
      convertedLeads,
    ] = await Promise.all([
      prisma.enquiry.count({
        where: {
          OR: [{ assignedBrokerId: brokerId }, { property: { brokerId } }],
        },
      }),
      prisma.enquiry.count({
        where: {
          OR: [{ assignedBrokerId: brokerId }, { property: { brokerId } }],
          status: 'NEW',
        },
      }),
      prisma.enquiry.count({
        where: {
          OR: [{ assignedBrokerId: brokerId }, { property: { brokerId } }],
          status: { in: ['CONTACTED', 'INTERESTED', 'FOLLOW_UP_REQUIRED', 'SITE_VISIT_SCHEDULED', 'NEGOTIATION'] },
        },
      }),
      prisma.enquiry.count({
        where: {
          OR: [{ assignedBrokerId: brokerId }, { property: { brokerId } }],
          status: 'CONVERTED',
        },
      }),
    ]);

    // Count site visits hosted by or assigned to broker
    const [totalVisits, upcomingVisitsCount] = await Promise.all([
      prisma.siteVisit.count({
        where: {
          OR: [{ hostUserId: brokerId }, { property: { brokerId } }],
        },
      }),
      prisma.siteVisit.count({
        where: {
          OR: [{ hostUserId: brokerId }, { property: { brokerId } }],
          status: { in: ['REQUESTED', 'ACCEPTED'] },
        },
      }),
    ]);

    // Count properties represented by broker
    const assignedPropertiesCount = await prisma.property.count({
      where: { brokerId },
    });

    // Bookings / Deals connected to broker
    const deals = await prisma.booking.findMany({
      where: {
        property: { brokerId },
      },
      include: {
        property: { select: { title: true, price: true, location: true } },
        buyer: { select: { email: true, profile: true } },
      },
    });

    // Calculate total deal value and 2% brokerage commission
    let totalDealVolume = 0;
    let totalCommissionsEarned = 0;

    deals.forEach((d) => {
      const amount = Number(d.totalAmount || 0);
      totalDealVolume += amount;
      // Standard 2% brokerage
      totalCommissionsEarned += amount * 0.02;
    });

    // Recent 5 leads
    const recentLeads = await prisma.enquiry.findMany({
      where: {
        OR: [{ assignedBrokerId: brokerId }, { property: { brokerId } }],
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        property: { select: { id: true, title: true, price: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    // Upcoming 5 site visits
    const upcomingVisits = await prisma.siteVisit.findMany({
      where: {
        OR: [{ hostUserId: brokerId }, { property: { brokerId } }],
        status: { in: ['REQUESTED', 'ACCEPTED'] },
      },
      take: 5,
      orderBy: { visitDate: 'asc' },
      include: {
        property: { select: { id: true, title: true, location: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        profile,
        metrics: {
          totalLeads,
          newLeads,
          inDiscussionLeads,
          convertedLeads,
          totalVisits,
          upcomingVisits: upcomingVisitsCount,
          assignedProperties: assignedPropertiesCount,
          totalDeals: deals.length,
          totalDealVolume,
          totalCommissionsEarned,
        },
        recentLeads,
        upcomingVisits,
      },
    });
  } catch (error) {
    console.error('getBrokerDashboardSummary error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve broker CRM dashboard summary',
    });
  }
}

/**
 * Get Broker Profile
 * GET /api/broker/profile
 */
async function getProfile(req, res) {
  try {
    const brokerId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: brokerId },
      include: {
        profile: true,
        brokerProfile: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Broker user not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        email: user.email,
        phone: user.phone,
        profile: user.profile,
        brokerProfile: user.brokerProfile,
      },
    });
  } catch (error) {
    console.error('getBrokerProfile error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve broker profile',
    });
  }
}

/**
 * Update Broker Professional Profile
 * PATCH /api/broker/profile
 */
async function updateProfile(req, res) {
  try {
    const brokerId = req.userId;
    const {
      licenseNumber,
      agencyName,
      reraNumber,
      experienceYears,
      specialization,
      documentUrl,
      firstName,
      lastName,
      bio,
      city,
    } = req.body;

    // Update User Profile
    if (firstName || lastName || bio || city) {
      await prisma.userProfile.upsert({
        where: { userId: brokerId },
        update: {
          ...(firstName && { firstName: firstName.trim() }),
          ...(lastName && { lastName: lastName.trim() }),
          ...(bio !== undefined && { bio: bio.trim() }),
          ...(city && { city: city.trim() }),
        },
        create: {
          userId: brokerId,
          firstName: firstName || 'Broker',
          lastName: lastName || 'Partner',
          bio: bio || '',
          city: city || 'Ahmedabad',
        },
      });
    }

    // Update Broker Profile
    const updatedBrokerProfile = await prisma.brokerProfile.upsert({
      where: { userId: brokerId },
      update: {
        ...(licenseNumber && { licenseNumber: licenseNumber.trim() }),
        ...(agencyName && { agencyName: agencyName.trim() }),
        ...(reraNumber && { reraNumber: reraNumber.trim() }),
        ...(experienceYears !== undefined && { experienceYears: parseInt(experienceYears, 10) }),
        ...(specialization && { specialization: specialization.trim() }),
        ...(documentUrl && { documentUrl }),
      },
      create: {
        userId: brokerId,
        licenseNumber: licenseNumber || null,
        agencyName: agencyName || null,
        reraNumber: reraNumber || null,
        experienceYears: experienceYears ? parseInt(experienceYears, 10) : 0,
        specialization: specialization || null,
        documentUrl: documentUrl || null,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Broker profile updated successfully',
      data: updatedBrokerProfile,
    });
  } catch (error) {
    console.error('updateBrokerProfile error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update broker profile',
    });
  }
}

/**
 * Get Broker Assigned Leads & Clients
 * GET /api/broker/leads
 */
async function getLeads(req, res) {
  try {
    const brokerId = req.userId;
    const { status, search } = req.query;

    const where = {
      OR: [{ assignedBrokerId: brokerId }, { property: { brokerId } }],
    };

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search && search.trim()) {
      where.AND = [
        {
          OR: [
            { subject: { contains: search.trim(), mode: 'insensitive' } },
            { message: { contains: search.trim(), mode: 'insensitive' } },
            { property: { title: { contains: search.trim(), mode: 'insensitive' } } },
          ],
        },
      ];
    }

    const leads = await prisma.enquiry.findMany({
      where,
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
      data: leads,
    });
  } catch (error) {
    console.error('getBrokerLeads error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve broker leads',
    });
  }
}

/**
 * Update Lead Stage, Internal Notes, or Follow-up Date
 * PATCH /api/broker/leads/:id
 */
async function updateLead(req, res) {
  try {
    const brokerId = req.userId;
    const { id } = req.params;
    const { status, internalNotes, followUpDate } = req.body;

    // Verify assignment
    const enquiry = await prisma.enquiry.findFirst({
      where: {
        id,
        OR: [{ assignedBrokerId: brokerId }, { property: { brokerId } }],
      },
    });

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Lead not found or not assigned to you',
      });
    }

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
      message: 'Lead updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('updateLead error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update lead details',
    });
  }
}

/**
 * Get Broker Deals Pipeline
 * GET /api/broker/deals
 */
async function getDeals(req, res) {
  try {
    const brokerId = req.userId;

    const bookings = await prisma.booking.findMany({
      where: {
        property: { brokerId },
      },
      orderBy: { bookingDate: 'desc' },
      include: {
        property: {
          include: { location: true, category: true },
        },
        buyer: {
          select: { email: true, phone: true, profile: true },
        },
        payments: true,
      },
    });

    const formattedDeals = bookings.map((b) => {
      const dealAmount = Number(b.totalAmount || 0);
      const commissionRate = 0.02; // 2% standard
      const commissionAmount = dealAmount * commissionRate;
      return {
        id: b.id,
        bookingReference: b.bookingReference,
        bookingDate: b.bookingDate,
        dealAmount,
        tokenPaid: Number(b.tokenAmountPaid || 0),
        status: b.status,
        commissionRate: '2.0%',
        commissionAmount,
        commissionStatus: b.status === 'CONFIRMED' ? 'APPROVED' : 'PENDING_CONFIRMATION',
        property: b.property,
        buyer: b.buyer,
        payments: b.payments,
      };
    });

    return res.status(200).json({
      success: true,
      data: formattedDeals,
    });
  } catch (error) {
    console.error('getBrokerDeals error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve broker deals pipeline',
    });
  }
}

/**
 * Get Broker Commissions Ledger
 * GET /api/broker/commissions
 */
async function getCommissions(req, res) {
  try {
    const brokerId = req.userId;

    const bookings = await prisma.booking.findMany({
      where: {
        property: { brokerId },
      },
      include: {
        property: { select: { title: true, slug: true, location: true } },
        buyer: { select: { profile: true } },
      },
      orderBy: { bookingDate: 'desc' },
    });

    let totalEarned = 0;
    let pendingClearance = 0;

    const ledger = bookings.map((b) => {
      const amount = Number(b.totalAmount || 0);
      const commission = amount * 0.02;
      const isCleared = b.status === 'CONFIRMED';

      if (isCleared) {
        totalEarned += commission;
      } else {
        pendingClearance += commission;
      }

      return {
        bookingId: b.id,
        bookingReference: b.bookingReference,
        dealDate: b.bookingDate,
        propertyTitle: b.property?.title || 'Residential Property',
        dealAmount: amount,
        commissionAmount: commission,
        payoutStatus: isCleared ? 'CLEARED' : 'PENDING',
        buyerName: b.buyer?.profile ? `${b.buyer.profile.firstName} ${b.buyer.profile.lastName}` : 'Buyer',
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalEarned,
          pendingClearance,
          totalDeals: bookings.length,
          standardRate: '2.0%',
        },
        ledger,
      },
    });
  } catch (error) {
    console.error('getBrokerCommissions error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve broker commissions ledger',
    });
  }
}

/**
 * Get Broker Assigned Site Visits
 * GET /api/broker/site-visits
 */
async function getSiteVisits(req, res) {
  try {
    const brokerId = req.userId;

    const visits = await prisma.siteVisit.findMany({
      where: {
        OR: [{ hostUserId: brokerId }, { property: { brokerId } }],
      },
      orderBy: { visitDate: 'desc' },
      include: {
        property: { select: { id: true, title: true, slug: true, location: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: visits,
    });
  } catch (error) {
    console.error('getBrokerSiteVisits error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve site visits',
    });
  }
}

/**
 * Update Site Visit (Complete / Add Feedback / Reschedule)
 * PATCH /api/broker/site-visits/:id
 */
async function updateSiteVisit(req, res) {
  try {
    const brokerId = req.userId;
    const { id } = req.params;
    const { status, remarks, feedback } = req.body;

    const visit = await prisma.siteVisit.findFirst({
      where: {
        id,
        OR: [{ hostUserId: brokerId }, { property: { brokerId } }],
      },
      include: { property: true },
    });

    if (!visit) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Site visit not found or not assigned to you',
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
          title: `Site Visit Updated by Broker`,
          message: `Your inspection for "${visit.property?.title || 'Property'}" is now marked as ${status}.`,
          type: 'SITE_VISIT',
          link: '/dashboard/buyer/site-visits',
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Site visit updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('updateBrokerSiteVisit error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update site visit',
    });
  }
}

module.exports = {
  getDashboardSummary,
  getProfile,
  updateProfile,
  getLeads,
  updateLead,
  getDeals,
  getCommissions,
  getSiteVisits,
  updateSiteVisit,
};
