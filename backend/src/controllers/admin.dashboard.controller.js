const prisma = require('../config/prisma');

/**
 * Super Admin Dashboard Overview Statistics
 * GET /api/admin/dashboard/stats
 * Super Admin Exclusive
 */
async function getDashboardStats(req, res) {
  try {
    // Execute counts concurrently for optimal performance
    const [
      totalUsers,
      totalBuyers,
      totalSellers,
      totalBrokers,
      totalDevelopers,
      totalLegalConsultants,
      pendingRegistrations,
      activeUsers,
      suspendedUsers,
      totalProperties,
      approvedProperties,
      pendingProperties,
      totalProjects,
      approvedProjects,
      pendingProjects,
      totalEnquiries,
      totalSiteVisits,
      totalBookings,
      totalPayments,
      totalComplaints,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: { name: 'BUYER' } } }),
      prisma.user.count({ where: { role: { name: 'SELLER' } } }),
      prisma.user.count({ where: { role: { name: 'BROKER' } } }),
      prisma.user.count({ where: { role: { name: 'DEVELOPER' } } }),
      prisma.user.count({ where: { role: { name: 'LEGAL_CONSULTANT' } } }),
      prisma.user.count({ where: { status: 'PENDING' } }),
      prisma.user.count({ where: { status: 'APPROVED' } }),
      prisma.user.count({ where: { status: 'SUSPENDED' } }),
      prisma.property.count(),
      prisma.property.count({ where: { approvalStatus: 'APPROVED' } }),
      prisma.property.count({ where: { approvalStatus: 'PENDING_APPROVAL' } }),
      prisma.project.count(),
      prisma.project.count({ where: { approvalStatus: 'APPROVED' } }),
      prisma.project.count({ where: { approvalStatus: 'PENDING_APPROVAL' } }),
      prisma.enquiry.count(),
      prisma.siteVisit.count(),
      prisma.booking.count(),
      prisma.payment.count(),
      prisma.complaint.count({ where: { status: 'OPEN' } }),
    ]);

    // Aggregate payment revenue if any payments exist
    const paymentAggregate = await prisma.payment.aggregate({
      where: { status: 'SUCCESS' },
      _sum: { amount: true },
    });

    const totalRevenue = paymentAggregate._sum.amount || 0;

    return res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          buyers: totalBuyers,
          sellers: totalSellers,
          brokers: totalBrokers,
          developers: totalDevelopers,
          legalConsultants: totalLegalConsultants,
          active: activeUsers,
          pending: pendingRegistrations,
          suspended: suspendedUsers,
        },
        properties: {
          total: totalProperties,
          approved: approvedProperties,
          pending: pendingProperties,
        },
        projects: {
          total: totalProjects,
          approved: approvedProjects,
          pending: pendingProjects,
        },
        engagement: {
          enquiries: totalEnquiries,
          siteVisits: totalSiteVisits,
          bookings: totalBookings,
          transactions: totalPayments,
          openComplaints: totalComplaints,
          revenue: totalRevenue,
        },
      },
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve dashboard statistics',
    });
  }
}

/**
 * Super Admin Recent Platform Activities Feed
 * GET /api/admin/dashboard/recent-activities
 * Super Admin Exclusive
 */
async function getRecentActivities(req, res) {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;

    const auditLogs = await prisma.auditLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: { select: { name: true } },
            profile: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: auditLogs,
    });
  } catch (error) {
    console.error('getRecentActivities error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve recent activities',
    });
  }
}

/**
 * Super Admin Pending Items Queue
 * GET /api/admin/dashboard/pending-queue
 * Super Admin Exclusive
 */
async function getPendingQueue(req, res) {
  try {
    const [pendingUsers, pendingProperties, pendingProjects] = await Promise.all([
      prisma.user.findMany({
        where: { status: 'PENDING' },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { role: true, profile: true },
      }),
      prisma.property.findMany({
        where: { approvalStatus: 'PENDING_APPROVAL' },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { seller: { include: { profile: true } }, location: true },
      }),
      prisma.project.findMany({
        where: { approvalStatus: 'PENDING_APPROVAL' },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { developer: { include: { profile: true } }, location: true },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        pendingUsers,
        pendingProperties,
        pendingProjects,
      },
    });
  } catch (error) {
    console.error('getPendingQueue error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve pending queue',
    });
  }
}

module.exports = {
  getDashboardStats,
  getRecentActivities,
  getPendingQueue,
};
