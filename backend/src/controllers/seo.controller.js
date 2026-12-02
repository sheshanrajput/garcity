// GarCity Real Estate Platform - SEO & Metadata Controller
// Phase 24: Dynamic Sitemap, Schema.org JSON-LD & OpenGraph Metadata

const prisma = require('../config/prisma');

const BASE_URL = process.env.FRONTEND_URL || 'https://garcity.com';

/**
 * 1. Get Dynamic Sitemap Data
 * Returns all publicly indexable URLs with priorities and last modified timestamps
 */
exports.getSitemapData = async (req, res) => {
  try {
    const properties = await prisma.property.findMany({
      where: { approvalStatus: 'APPROVED' },
      select: {
        slug: true,
        updatedAt: true,
        createdAt: true,
      },
      take: 1000,
      orderBy: { updatedAt: 'desc' },
    });

    // Static High-Priority Routes
    const staticRoutes = [
      {
        url: `${BASE_URL}/`,
        lastModified: new Date().toISOString(),
        changeFrequency: 'daily',
        priority: 1.0,
      },
      {
        url: `${BASE_URL}/marketplace`,
        lastModified: new Date().toISOString(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
      {
        url: `${BASE_URL}/marketplace/compare`,
        lastModified: new Date().toISOString(),
        changeFrequency: 'weekly',
        priority: 0.8,
      },
      {
        url: `${BASE_URL}/auth/login`,
        lastModified: new Date().toISOString(),
        changeFrequency: 'monthly',
        priority: 0.5,
      },
      {
        url: `${BASE_URL}/auth/register`,
        lastModified: new Date().toISOString(),
        changeFrequency: 'monthly',
        priority: 0.5,
      },
    ];

    // Dynamic Property Detail Routes
    const propertyRoutes = properties.map((p) => ({
      url: `${BASE_URL}/marketplace/property/${p.slug}`,
      lastModified: (p.updatedAt || p.createdAt).toISOString(),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalRoutes: staticRoutes.length + propertyRoutes.length,
        routes: [...staticRoutes, ...propertyRoutes],
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Error fetching sitemap data:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve sitemap data',
      error: err.message,
    });
  }
};

/**
 * 2. Generate Schema.org JSON-LD Structured Data for a Property
 */
exports.getPropertySchemaJSONLD = async (req, res) => {
  try {
    const { slug } = req.params;

    const property = await prisma.property.findFirst({
      where: { slug },
      include: {
        location: true,
        category: true,
        images: true,
        seller: { include: { profile: true } },
      },
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: `Property not found for slug: ${slug}`,
      });
    }

    const primaryImage =
      property.images?.find((img) => img.isPrimary)?.imageUrl ||
      property.images?.[0]?.imageUrl ||
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';

    const schemaOrgData = {
      '@context': 'https://schema.org',
      '@type': property.bedrooms ? 'SingleFamilyResidence' : 'RealEstateListing',
      name: property.title,
      description: property.description,
      url: `${BASE_URL}/marketplace/property/${property.slug}`,
      image: primaryImage,
      offers: {
        '@type': 'Offer',
        price: Number(property.price),
        priceCurrency: 'INR',
        availability: property.isAvailable
          ? 'https://schema.org/InStock'
          : 'https://schema.org/SoldOut',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: property.address,
        addressLocality: property.location?.areaLocality || 'Ahmedabad',
        addressRegion: property.location?.city || 'Gujarat',
        addressCountry: 'IN',
        postalCode: property.location?.pincode || '380001',
      },
      numberOfRooms: property.bedrooms || undefined,
      numberOfBathroomsTotal: property.bathrooms || undefined,
      floorSize: property.carpetArea
        ? {
            '@type': 'QuantitativeValue',
            value: Number(property.carpetArea),
            unitCode: 'FTK',
          }
        : undefined,
      provider: {
        '@type': 'Organization',
        name: 'GarCity Real Estate Network',
        url: BASE_URL,
        logo: `${BASE_URL}/logo.png`,
      },
    };

    return res.status(200).json({
      success: true,
      data: schemaOrgData,
    });
  } catch (err) {
    console.error('Error generating Schema.org data:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate schema.org JSON-LD',
      error: err.message,
    });
  }
};

/**
 * 3. Get OpenGraph Meta Tags for a Target Route
 */
exports.getOpenGraphMeta = async (req, res) => {
  try {
    const { slug } = req.query;

    if (!slug) {
      // Platform Default OpenGraph
      return res.status(200).json({
        success: true,
        data: {
          title: 'GarCity | Gujarat Premier Verified Real Estate Marketplace',
          description:
            'Discover verified luxury villas, high-rise apartments, and commercial projects across Ahmedabad, Gandhinagar, Surat, and Vadodara.',
          url: `${BASE_URL}/marketplace`,
          siteName: 'GarCity',
          images: [
            {
              url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
              width: 1200,
              height: 630,
              alt: 'GarCity Gujarat Properties',
            },
          ],
          type: 'website',
          locale: 'en_IN',
        },
      });
    }

    const property = await prisma.property.findFirst({
      where: { slug },
      include: { location: true },
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found for OpenGraph metadata',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        title: `${property.title} | GarCity`,
        description: `${property.title} located in ${property.location?.city || 'Gujarat'}. Price: ₹${property.price}. Verified by GarCity Gujarat network.`,
        url: `${BASE_URL}/marketplace/property/${property.slug}`,
        siteName: 'GarCity',
        type: 'article',
        locale: 'en_IN',
      },
    });
  } catch (err) {
    console.error('Error fetching OpenGraph meta:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch OpenGraph metadata',
      error: err.message,
    });
  }
};
