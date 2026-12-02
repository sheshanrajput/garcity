const prisma = require('../config/prisma');

// Fixed system enums
const PROPERTY_PURPOSES = [
  { value: 'BUY', label: 'Buy (For Sale)' },
  { value: 'RENT', label: 'Rent / Lease' },
  { value: 'RESALE', label: 'Resale' },
];

const CONSTRUCTION_STATUSES = [
  { value: 'NEW_LAUNCH', label: 'New Launch / Pre-Launch' },
  { value: 'UNDER_CONSTRUCTION', label: 'Under Construction' },
  { value: 'READY_TO_MOVE', label: 'Ready to Move / Completed' },
];

/**
 * Public: Get all active taxonomies & metadata
 * GET /api/taxonomies/all
 */
async function getAllTaxonomies(req, res) {
  try {
    const [categories, locations, amenities] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { properties: true } },
        },
      }),
      prisma.location.findMany({
        where: { isActive: true },
        orderBy: [{ city: 'asc' }, { areaLocality: 'asc' }],
        include: {
          _count: { select: { properties: true, projects: true } },
        },
      }),
      prisma.amenity.findMany({
        orderBy: { name: 'asc' },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        purposes: PROPERTY_PURPOSES,
        constructionStatuses: CONSTRUCTION_STATUSES,
        categories,
        locations,
        amenities,
      },
    });
  } catch (error) {
    console.error('getAllTaxonomies error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve platform taxonomies',
    });
  }
}

/**
 * Public: List categories
 * GET /api/taxonomies/categories
 */
async function listCategories(req, res) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { properties: true } } },
    });
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    console.error('listCategories error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to list categories' });
  }
}

/**
 * Super Admin: Create category
 * POST /api/taxonomies/categories
 */
async function createCategory(req, res) {
  try {
    const { name, slug, type, description, icon } = req.body;
    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Category name and slug are required',
      });
    }

    const cleanSlug = slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-');

    const existing = await prisma.category.findFirst({
      where: { OR: [{ slug: cleanSlug }, { name: name.trim() }] },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'Category with this name or slug already exists',
      });
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
        type: type || 'RESIDENTIAL',
        description: description || null,
        icon: icon || null,
        isActive: true,
      },
    });

    return res.status(201).json({ success: true, message: 'Category created successfully', data: category });
  } catch (error) {
    console.error('createCategory error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to create category' });
  }
}

/**
 * Super Admin: Update category
 * PATCH /api/taxonomies/categories/:id
 */
async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name, type, description, icon, isActive } = req.body;

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: name ? name.trim() : undefined,
        type: type || undefined,
        description: description !== undefined ? description : undefined,
        icon: icon !== undefined ? icon : undefined,
        isActive: typeof isActive === 'boolean' ? isActive : undefined,
      },
    });

    return res.status(200).json({ success: true, message: 'Category updated', data: category });
  } catch (error) {
    console.error('updateCategory error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to update category' });
  }
}

/**
 * Public: List locations
 * GET /api/taxonomies/locations
 */
async function listLocations(req, res) {
  try {
    const locations = await prisma.location.findMany({
      orderBy: [{ city: 'asc' }, { areaLocality: 'asc' }],
      include: { _count: { select: { properties: true, projects: true } } },
    });
    return res.status(200).json({ success: true, data: locations });
  } catch (error) {
    console.error('listLocations error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to list locations' });
  }
}

/**
 * Super Admin: Create location
 * POST /api/taxonomies/locations
 */
async function createLocation(req, res) {
  try {
    const { state, city, areaLocality, pincode, latitude, longitude } = req.body;

    if (!state || !city || !areaLocality) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'State, city, and areaLocality are required',
      });
    }

    const existing = await prisma.location.findUnique({
      where: {
        state_city_areaLocality: {
          state: state.trim(),
          city: city.trim(),
          areaLocality: areaLocality.trim(),
        },
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'This location locality already exists',
      });
    }

    const location = await prisma.location.create({
      data: {
        state: state.trim(),
        city: city.trim(),
        areaLocality: areaLocality.trim(),
        pincode: pincode ? pincode.trim() : null,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        isActive: true,
      },
    });

    return res.status(201).json({ success: true, message: 'Location added successfully', data: location });
  } catch (error) {
    console.error('createLocation error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to create location' });
  }
}

/**
 * Super Admin: Create amenity
 * POST /api/taxonomies/amenities
 */
async function createAmenity(req, res) {
  try {
    const { name, category, icon } = req.body;
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Amenity name is required',
      });
    }

    const amenity = await prisma.amenity.upsert({
      where: { name: name.trim() },
      update: { category: category || 'General', icon: icon || null },
      create: { name: name.trim(), category: category || 'General', icon: icon || null },
    });

    return res.status(201).json({ success: true, message: 'Amenity created', data: amenity });
  } catch (error) {
    console.error('createAmenity error:', error);
    return res.status(500).json({ success: false, error: 'ServerError', message: 'Failed to create amenity' });
  }
}

module.exports = {
  PROPERTY_PURPOSES,
  CONSTRUCTION_STATUSES,
  getAllTaxonomies,
  listCategories,
  createCategory,
  updateCategory,
  listLocations,
  createLocation,
  createAmenity,
};
