const prisma = require('../config/prisma');

/**
 * Public Marketplace Search with Filters, Sorting, and Pagination
 * GET /api/marketplace/search
 */
async function searchProperties(req, res) {
  try {
    const {
      q,
      purpose,
      category,
      categoryId,
      locationId,
      city,
      locality,
      constructionStatus,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      isFeatured,
      sortBy = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const take = parseInt(limit, 10) || 12;
    const skip = (pageNum - 1) * take;

    // Strict marketplace rule: only approved and available listings appear
    const where = {
      approvalStatus: 'APPROVED',
      isAvailable: true,
    };

    // Keyword search in title, description, or locality
    if (q && q.trim()) {
      const keyword = q.trim();
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } },
        { location: { areaLocality: { contains: keyword, mode: 'insensitive' } } },
      ];
    }

    if (purpose) {
      where.purpose = purpose.toUpperCase();
    }

    if (categoryId) {
      where.categoryId = categoryId;
    } else if (category) {
      where.category = { slug: category.toLowerCase().trim() };
    }

    if (locationId) {
      where.locationId = locationId;
    } else if (city || locality) {
      where.location = {
        city: city ? { contains: city.trim(), mode: 'insensitive' } : undefined,
        areaLocality: locality ? { contains: locality.trim(), mode: 'insensitive' } : undefined,
      };
    }

    if (constructionStatus) {
      where.constructionStatus = constructionStatus.toUpperCase();
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (bedrooms) {
      where.bedrooms = parseInt(bedrooms, 10);
    }

    if (bathrooms) {
      where.bathrooms = { gte: parseInt(bathrooms, 10) };
    }

    if (isFeatured === 'true') {
      where.isFeatured = true;
    }

    // Determine sorting
    let orderBy = { createdAt: 'desc' };
    if (sortBy === 'price_asc') orderBy = { price: 'asc' };
    else if (sortBy === 'price_desc') orderBy = { price: 'desc' };
    else if (sortBy === 'area_desc') orderBy = { builtUpArea: 'desc' };
    else if (sortBy === 'popular') orderBy = { viewCount: 'desc' };

    const [total, properties] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          category: { select: { id: true, name: true, slug: true, type: true } },
          location: { select: { id: true, city: true, areaLocality: true, state: true } },
          images: { take: 1, orderBy: { displayOrder: 'asc' } },
          seller: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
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
    console.error('searchProperties error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to search marketplace properties',
    });
  }
}

/**
 * Get Featured Properties for Hero / Highlights
 * GET /api/marketplace/featured
 */
async function getFeaturedProperties(req, res) {
  try {
    const featured = await prisma.property.findMany({
      where: {
        approvalStatus: 'APPROVED',
        isAvailable: true,
        isFeatured: true,
      },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        location: true,
        images: { take: 1, orderBy: { displayOrder: 'asc' } },
      },
    });

    return res.status(200).json({
      success: true,
      data: featured,
    });
  } catch (error) {
    console.error('getFeaturedProperties error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve featured properties',
    });
  }
}

/**
 * Get Property Details by Slug (and increment view count)
 * GET /api/marketplace/property/:slug
 */
async function getPropertyBySlug(req, res) {
  try {
    const { slug } = req.params;

    const property = await prisma.property.findUnique({
      where: { slug },
      include: {
        seller: {
          select: {
            id: true,
            email: true,
            phone: true,
            profile: true,
            brokerProfile: true,
          },
        },
        category: true,
        location: true,
        images: { orderBy: { displayOrder: 'asc' } },
        amenities: { include: { amenity: true } },
        documents: {
          select: {
            id: true,
            title: true,
            documentType: true,
            isVerified: true,
          },
        },
      },
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Property listing not found',
      });
    }

    // Increment view count asynchronously
    prisma.property
      .update({
        where: { id: property.id },
        data: { viewCount: { increment: 1 } },
      })
      .catch((err) => console.warn('Failed to increment viewCount:', err.message));

    return res.status(200).json({
      success: true,
      data: property,
    });
  } catch (error) {
    console.error('getPropertyBySlug error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve property details',
    });
  }
}

/**
 * Get Similar Properties in same Category or Locality
 * GET /api/marketplace/similar/:id
 */
async function getSimilarProperties(req, res) {
  try {
    const { id } = req.params;

    const target = await prisma.property.findUnique({
      where: { id },
      select: { categoryId: true, locationId: true },
    });

    if (!target) {
      return res.status(404).json({ success: false, error: 'NotFound', message: 'Target property not found' });
    }

    const similar = await prisma.property.findMany({
      where: {
        id: { not: id },
        approvalStatus: 'APPROVED',
        isAvailable: true,
        OR: [{ categoryId: target.categoryId }, { locationId: target.locationId }],
      },
      take: 4,
      include: {
        category: true,
        location: true,
        images: { take: 1 },
      },
    });

    return res.status(200).json({
      success: true,
      data: similar,
    });
  } catch (error) {
    console.error('getSimilarProperties error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve similar properties',
    });
  }
}

module.exports = {
  searchProperties,
  getFeaturedProperties,
  getPropertyBySlug,
  getSimilarProperties,
};
