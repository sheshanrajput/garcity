const prisma = require('../config/prisma');

/**
 * Get Legal Consultant Dashboard Summary
 * GET /api/legal/dashboard-summary
 */
async function getDashboardSummary(req, res) {
  try {
    const consultantId = req.userId;

    // Advocate profile
    const profile = await prisma.legalConsultantProfile.findUnique({
      where: { userId: consultantId },
    });

    // Consultations counts
    const [
      totalConsultations,
      requestedCount,
      acceptedCount,
      inProgressCount,
      completedCount,
    ] = await Promise.all([
      prisma.legalConsultation.count({ where: { consultantId } }),
      prisma.legalConsultation.count({ where: { consultantId, status: 'REQUESTED' } }),
      prisma.legalConsultation.count({ where: { consultantId, status: 'ACCEPTED' } }),
      prisma.legalConsultation.count({ where: { consultantId, status: 'IN_PROGRESS' } }),
      prisma.legalConsultation.count({ where: { consultantId, status: 'COMPLETED' } }),
    ]);

    // Document review counts
    const [
      totalDocs,
      pendingDocs,
      completedDocs,
    ] = await Promise.all([
      prisma.documentReview.count({ where: { consultation: { consultantId } } }),
      prisma.documentReview.count({
        where: { consultation: { consultantId }, status: { in: ['UPLOADED', 'PENDING_REVIEW', 'UNDER_REVIEW'] } },
      }),
      prisma.documentReview.count({
        where: { consultation: { consultantId }, status: { in: ['REVIEWED', 'COMPLETED'] } },
      }),
    ]);

    // Financial fee totals
    const [paidFees, pendingFees] = await Promise.all([
      prisma.legalConsultation.aggregate({
        where: { consultantId, isPaid: true },
        _sum: { fee: true },
      }),
      prisma.legalConsultation.aggregate({
        where: { consultantId, isPaid: false },
        _sum: { fee: true },
      }),
    ]);

    // Recent 5 consultation requests
    const recentConsultations = await prisma.legalConsultation.findMany({
      where: { consultantId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    // Upcoming 5 scheduled appointments
    const upcomingAppointments = await prisma.legalConsultation.findMany({
      where: {
        consultantId,
        status: { in: ['ACCEPTED', 'IN_PROGRESS'] },
        scheduledDate: { not: null },
      },
      take: 5,
      orderBy: { scheduledDate: 'asc' },
      include: {
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        profile,
        metrics: {
          totalConsultations,
          requestedCount,
          acceptedCount,
          inProgressCount,
          completedCount,
          totalDocs,
          pendingDocs,
          completedDocs,
          totalEarned: paidFees._sum.fee || 0,
          pendingFees: pendingFees._sum.fee || 0,
        },
        recentConsultations,
        upcomingAppointments,
      },
    });
  } catch (error) {
    console.error('getLegalDashboardSummary error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve legal consultant dashboard summary',
    });
  }
}

/**
 * Get Legal Consultant Profile
 * GET /api/legal/profile
 */
async function getProfile(req, res) {
  try {
    const consultantId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: consultantId },
      include: {
        profile: true,
        legalConsultantProfile: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Legal consultant user not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        email: user.email,
        phone: user.phone,
        profile: user.profile,
        legalProfile: user.legalConsultantProfile,
      },
    });
  } catch (error) {
    console.error('getLegalProfile error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve legal consultant profile',
    });
  }
}

/**
 * Update Legal Consultant Profile
 * PATCH /api/legal/profile
 */
async function updateProfile(req, res) {
  try {
    const consultantId = req.userId;
    const {
      barCouncilNumber,
      qualifications,
      experienceYears,
      consultationFee,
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
        where: { userId: consultantId },
        update: {
          ...(firstName && { firstName: firstName.trim() }),
          ...(lastName && { lastName: lastName.trim() }),
          ...(bio !== undefined && { bio: bio.trim() }),
          ...(city && { city: city.trim() }),
        },
        create: {
          userId: consultantId,
          firstName: firstName || 'Advocate',
          lastName: lastName || 'Consultant',
          bio: bio || '',
          city: city || 'Ahmedabad',
        },
      });
    }

    // Update Legal Consultant Profile
    const updatedLegalProfile = await prisma.legalConsultantProfile.upsert({
      where: { userId: consultantId },
      update: {
        ...(barCouncilNumber && { barCouncilNumber: barCouncilNumber.trim() }),
        ...(qualifications && { qualifications: qualifications.trim() }),
        ...(experienceYears !== undefined && { experienceYears: parseInt(experienceYears, 10) }),
        ...(consultationFee !== undefined && { consultationFee: parseFloat(consultationFee) }),
        ...(specialization && { specialization: specialization.trim() }),
        ...(documentUrl && { documentUrl }),
      },
      create: {
        userId: consultantId,
        barCouncilNumber: barCouncilNumber || 'GUJ/2026/001',
        qualifications: qualifications || 'LL.B., High Court of Gujarat',
        experienceYears: experienceYears ? parseInt(experienceYears, 10) : 5,
        consultationFee: consultationFee ? parseFloat(consultationFee) : 5000,
        specialization: specialization || 'Title Verification & RERA Scrutiny',
        documentUrl: documentUrl || null,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Advocate profile updated successfully',
      data: updatedLegalProfile,
    });
  } catch (error) {
    console.error('updateLegalProfile error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update legal consultant profile',
    });
  }
}

/**
 * Get Legal Consultations
 * GET /api/legal/consultations
 */
async function getConsultations(req, res) {
  try {
    const consultantId = req.userId;
    const { status } = req.query;

    const where = { consultantId };
    if (status && status !== 'ALL') {
      where.status = status;
    }

    const consultations = await prisma.legalConsultation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        buyer: {
          select: { email: true, phone: true, profile: true },
        },
        documentReviews: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: consultations,
    });
  } catch (error) {
    console.error('getLegalConsultations error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve consultations',
    });
  }
}

/**
 * Update Consultation Status / Appointment
 * PATCH /api/legal/consultations/:id
 */
async function updateConsultationStatus(req, res) {
  try {
    const consultantId = req.userId;
    const { id } = req.params;
    const { status, scheduledDate, timeSlot, fee, remarks } = req.body;

    const consultation = await prisma.legalConsultation.findFirst({
      where: { id, consultantId },
    });

    if (!consultation) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Consultation request not found or not assigned to you',
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (scheduledDate !== undefined) {
      updateData.scheduledDate = scheduledDate ? new Date(scheduledDate) : null;
    }
    if (timeSlot !== undefined) updateData.timeSlot = timeSlot;
    if (fee !== undefined) updateData.fee = parseFloat(fee);
    if (remarks !== undefined) updateData.remarks = remarks;

    const updated = await prisma.legalConsultation.update({
      where: { id },
      data: updateData,
    });

    // Notify buyer
    if (status) {
      await prisma.notification.create({
        data: {
          userId: consultation.buyerId,
          title: `Legal Consultation ${status}`,
          message: `Your legal consultation request "${consultation.subject}" is now ${status}.`,
          type: 'CONSULTATION',
          link: '/dashboard/buyer/consultations',
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: `Consultation updated successfully to ${status}`,
      data: updated,
    });
  } catch (error) {
    console.error('updateConsultationStatus error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update consultation',
    });
  }
}

/**
 * Get Document Reviews
 * GET /api/legal/documents
 */
async function getDocumentReviews(req, res) {
  try {
    const consultantId = req.userId;
    const { status } = req.query;

    const where = {
      consultation: { consultantId },
      ...(status && status !== 'ALL' && { status }),
    };

    const documents = await prisma.documentReview.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        consultation: {
          include: {
            buyer: { select: { email: true, phone: true, profile: true } },
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    console.error('getDocumentReviews error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve document reviews',
    });
  }
}

/**
 * Update Document Review Status & Notes
 * PATCH /api/legal/documents/:id
 */
async function updateDocumentReview(req, res) {
  try {
    const consultantId = req.userId;
    const { id } = req.params;
    const { status, consultantNotes } = req.body;

    const doc = await prisma.documentReview.findFirst({
      where: { id, consultation: { consultantId } },
      include: { consultation: true },
    });

    if (!doc) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Document review not found or not assigned to you',
      });
    }

    const updateData = {};
    if (status) {
      updateData.status = status;
      if (status === 'REVIEWED' || status === 'COMPLETED') {
        updateData.reviewedAt = new Date();
      }
    }
    if (consultantNotes !== undefined) updateData.consultantNotes = consultantNotes;

    const updated = await prisma.documentReview.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: 'Document review opinion updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('updateDocumentReview error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update document review',
    });
  }
}

/**
 * Get Fee Records
 * GET /api/legal/fees
 */
async function getFeeRecords(req, res) {
  try {
    const consultantId = req.userId;

    const consultations = await prisma.legalConsultation.findMany({
      where: { consultantId },
      orderBy: { createdAt: 'desc' },
      include: {
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    let totalBilled = 0;
    let totalPaid = 0;
    let pendingPayment = 0;

    const ledger = consultations.map((c) => {
      const feeAmount = Number(c.fee || 0);
      totalBilled += feeAmount;
      if (c.isPaid) {
        totalPaid += feeAmount;
      } else {
        pendingPayment += feeAmount;
      }

      return {
        id: c.id,
        serviceType: c.serviceType,
        subject: c.subject,
        fee: feeAmount,
        isPaid: c.isPaid,
        status: c.status,
        date: c.scheduledDate || c.createdAt,
        clientName: c.buyer?.profile ? `${c.buyer.profile.firstName} ${c.buyer.profile.lastName}` : 'Client',
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalBilled,
          totalPaid,
          pendingPayment,
          totalCases: consultations.length,
        },
        ledger,
      },
    });
  } catch (error) {
    console.error('getFeeRecords error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve fee records',
    });
  }
}

module.exports = {
  getDashboardSummary,
  getProfile,
  updateProfile,
  getConsultations,
  updateConsultationStatus,
  getDocumentReviews,
  updateDocumentReview,
  getFeeRecords,
};
