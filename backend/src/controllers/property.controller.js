const prisma = require('../config/prisma');

/**
 * Helper to generate URL-safe slugs
 */
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

/**
 * Create a new property listing
 * POST /api/properties
 * Seller, Broker, or Super Admin
 */
async function createProperty(req, res) {
  try {
    const userId = req.userId;
    const {
      title,
      description,
      purpose,
      categoryId,
      locationId,
      constructionStatus,
      price,
      builtUpArea,
      carpetArea,
      bedrooms = 0,
      bathrooms = 0,
      balconies = 0,
      parkingSpots = 0,
      furnishingStatus,
      floorNumber,
      totalFloors,
      facing,
      address,
      amenityIds = [],
      images = [],
      isDraft = false,
    } = req.body;

    // 1. Validation
    if (!title || !description || !purpose || !categoryId || !locationId || !constructionStatus || !price || !builtUpArea || !carpetArea) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Title, description, purpose, categoryId, locationId, constructionStatus, price, builtUpArea, and carpetArea are required',
      });
    }

    const numPrice = parseFloat(price);
    const numBuiltUp = parseFloat(builtUpArea);
    const numCarpet = parseFloat(carpetArea);

    if (numPrice <= 0 || numBuiltUp <= 0 || numCarpet <= 0) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Price, built-up area, and carpet area must be positive numbers',
      });
    }

    // 2. Duplicate Listing Detection
    const duplicateCheck = await prisma.property.findFirst({
      where: {
        sellerId: userId,
        locationId,
        title: { equals: title.trim(), mode: 'insensitive' },
        price: numPrice,
      },
    });

    if (duplicateCheck) {
      return res.status(409).json({
        success: false,
        error: 'DuplicateListing',
        message: 'A property listing with identical title, location, and price already exists under your account.',
        duplicatePropertyId: duplicateCheck.id,
      });
    }

    // 3. Generate unique slug
    const baseSlug = slugify(title);
    const randomSuffix = Math.random().toString(36).substring(2, 7);
    const slug = `${baseSlug}-${randomSuffix}`;

    const pricePerSqFt = numPrice / numBuiltUp;

    // 4. Create property with amenities & images in transaction
    const newProperty = await prisma.$transaction(async (tx) => {
      const prop = await tx.property.create({
        data: {
          sellerId: userId,
          title: title.trim(),
          slug,
          description: description.trim(),
          purpose: purpose.toUpperCase(),
          categoryId,
          locationId,
          constructionStatus: constructionStatus.toUpperCase(),
          price: numPrice,
          pricePerSqFt,
          builtUpArea: numBuiltUp,
          carpetArea: numCarpet,
          bedrooms: parseInt(bedrooms, 10) || 0,
          bathrooms: parseInt(bathrooms, 10) || 0,
          balconies: parseInt(balconies, 10) || 0,
          parkingSpots: parseInt(parkingSpots, 10) || 0,
          furnishingStatus: furnishingStatus || null,
          floorNumber: floorNumber ? parseInt(floorNumber, 10) : null,
          totalFloors: totalFloors ? parseInt(totalFloors, 10) : null,
          facing: facing || null,
          address: address || null,
          approvalStatus: isDraft ? 'DRAFT' : 'PENDING_APPROVAL',
          isAvailable: true,
        },
      });

      // Connect amenities
      if (Array.isArray(amenityIds) && amenityIds.length > 0) {
        await tx.propertyAmenity.createMany({
          data: amenityIds.map((amenityId) => ({
            propertyId: prop.id,
            amenityId,
          })),
        });
      }

      // Add property images
      if (Array.isArray(images) && images.length > 0) {
        await tx.propertyImage.createMany({
          data: images.map((img, idx) => ({
            propertyId: prop.id,
            imageUrl: typeof img === 'string' ? img : img.url,
            caption: img.caption || null,
            isPrimary: idx === 0,
            displayOrder: idx,
          })),
        });
      }

      // Audit log
      await tx.auditLog.create({
        data: {
          userId,
          action: isDraft ? 'PROPERTY_DRAFT_CREATED' : 'PROPERTY_SUBMITTED_FOR_APPROVAL',
          module: 'PROPERTY_MANAGEMENT',
          details: {
            propertyId: prop.id,
            title: prop.title,
            price: numPrice,
            status: prop.approvalStatus,
          },
        },
      });

      return prop;
    });

    return res.status(201).json({
      success: true,
      message: isDraft
        ? 'Property saved as draft'
        : 'Property submitted successfully and is awaiting Super Admin verification.',
      data: newProperty,
    });
  } catch (error) {
    console.error('createProperty error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to create property listing',
    });
  }
}

/**
 * Get properties owned by the current seller / broker
 * GET /api/properties/my-listings
 */
async function getMyListings(req, res) {
  try {
    const userId = req.userId;
    const { status, page = 1, limit = 15 } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const take = parseInt(limit, 10) || 15;
    const skip = (pageNum - 1) * take;

    const where = {
      OR: [{ sellerId: userId }, { brokerId: userId }],
    };

    if (status) {
      where.approvalStatus = status.toUpperCase();
    }

    const [total, properties] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { name: true, type: true } },
          location: { select: { city: true, areaLocality: true } },
          images: { take: 1, orderBy: { displayOrder: 'asc' } },
          _count: { select: { enquiries: true, siteVisits: true, shortlists: true } },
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
      data: properties,
    });
  } catch (error) {
    console.error('getMyListings error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve your listings',
    });
  }
}

/**
 * Get single property details
 * GET /api/properties/:id
 */
async function getPropertyById(req, res) {
  try {
    const { id } = req.params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            email: true,
            phone: true,
            profile: true,
          },
        },
        category: true,
        location: true,
        images: { orderBy: { displayOrder: 'asc' } },
        documents: true,
        amenities: { include: { amenity: true } },
      },
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Property not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: property,
    });
  } catch (error) {
    console.error('getPropertyById error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve property',
    });
  }
}

/**
 * Toggle property availability
 * PATCH /api/properties/:id/availability
 */
async function toggleAvailability(req, res) {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const userRole = req.userRole;

    const property = await prisma.property.findUnique({ where: { id } });
    if (!property) {
      return res.status(404).json({ success: false, error: 'NotFound', message: 'Property not found' });
    }

    // Ownership check (owner or Super Admin)
    if (userRole !== 'SUPER_ADMIN' && property.sellerId !== userId && property.brokerId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'OwnershipViolation',
        message: 'You are only authorized to update availability of your own listings',
      });
    }

    const updated = await prisma.property.update({
      where: { id },
      data: { isAvailable: !property.isAvailable },
    });

    return res.status(200).json({
      success: true,
      message: `Property availability set to ${updated.isAvailable ? 'Available' : 'Unavailable'}`,
      isAvailable: updated.isAvailable,
    });
  } catch (error) {
    console.error('toggleAvailability error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to update availability' });
  }
}

/**
 * Super Admin: List properties pending approval
 * GET /api/properties/admin/pending
 */
async function getPendingProperties(req, res) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page, 10) || 1;
    const take = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * take;

    const where = { approvalStatus: 'PENDING_APPROVAL' };

    const [total, pending] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          seller: { select: { id: true, email: true, profile: true } },
          category: true,
          location: true,
          images: { take: 1 },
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
      data: pending,
    });
  } catch (error) {
    console.error('getPendingProperties error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to retrieve pending properties' });
  }
}

/**
 * Super Admin: Approve property listing
 * POST /api/properties/admin/:id/approve
 */
async function approveProperty(req, res) {
  try {
    const { id } = req.params;
    const adminId = req.userId;

    const property = await prisma.property.findUnique({ where: { id } });
    if (!property) {
      return res.status(404).json({ success: false, error: 'NotFound', message: 'Property not found' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.property.update({
        where: { id },
        data: {
          approvalStatus: 'APPROVED',
          rejectionReason: null,
        },
      });

      // Notify seller
      await tx.notification.create({
        data: {
          userId: p.sellerId,
          title: 'Property Listing Approved',
          message: `Your property listing "${p.title}" has been approved and is now live on the GarCity marketplace.`,
          type: 'PROPERTY_APPROVAL',
          link: `/marketplace/property/${p.slug}`,
        },
      });

      // Audit Log
      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: 'PROPERTY_APPROVED',
          module: 'PROPERTY_MANAGEMENT',
          details: { propertyId: id, title: p.title },
        },
      });

      return p;
    });

    return res.status(200).json({
      success: true,
      message: `Property "${updated.title}" has been approved successfully and is now active.`,
      data: updated,
    });
  } catch (error) {
    console.error('approveProperty error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to approve property' });
  }
}

/**
 * Super Admin: Reject property listing
 * POST /api/properties/admin/:id/reject
 */
async function rejectProperty(req, res) {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;
    const adminId = req.userId;

    if (!rejectionReason || rejectionReason.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'A clear rejection reason (minimum 5 characters) is required',
      });
    }

    const property = await prisma.property.findUnique({ where: { id } });
    if (!property) {
      return res.status(404).json({ success: false, error: 'NotFound', message: 'Property not found' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.property.update({
        where: { id },
        data: {
          approvalStatus: 'REJECTED',
          rejectionReason: rejectionReason.trim(),
        },
      });

      // Notify seller
      await tx.notification.create({
        data: {
          userId: p.sellerId,
          title: 'Property Listing Rejected',
          message: `Your property listing "${p.title}" was not approved. Reason: ${rejectionReason.trim()}`,
          type: 'PROPERTY_APPROVAL',
          link: `/dashboard/seller/properties`,
        },
      });

      // Audit Log
      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: 'PROPERTY_REJECTED',
          module: 'PROPERTY_MANAGEMENT',
          details: { propertyId: id, title: p.title, rejectionReason },
        },
      });

      return p;
    });

    return res.status(200).json({
      success: true,
      message: `Property "${updated.title}" has been rejected.`,
      data: updated,
    });
  } catch (error) {
    console.error('rejectProperty error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to reject property' });
  }
}

module.exports = {
  createProperty,
  getMyListings,
  getPropertyById,
  toggleAvailability,
  getPendingProperties,
  approveProperty,
  rejectProperty,
};
