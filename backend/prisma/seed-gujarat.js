const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedGujarat() {
  console.log('--- SEEDING REAL GUJARAT PROPERTIES & LOCATIONS ---');

  // 1. Locations in Gujarat
  const gujaratLocations = [
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Kasindra', pincode: '382465' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Hathijan', pincode: '382445' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Ambawadi', pincode: '380006' },
    { state: 'Gujarat', city: 'Gandhinagar', areaLocality: 'Dahegam', pincode: '382305' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Sanathal', pincode: '382210' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Bodakdev', pincode: '380054' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Bopal', pincode: '380058' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'SG Highway', pincode: '380054' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Shela', pincode: '380058' },
    { state: 'Gujarat', city: 'Gandhinagar', areaLocality: 'GIFT City', pincode: '382355' },
  ];

  const locMap = {};
  for (const loc of gujaratLocations) {
    const l = await prisma.location.upsert({
      where: {
        state_city_areaLocality: {
          state: loc.state,
          city: loc.city,
          areaLocality: loc.areaLocality,
        },
      },
      update: {},
      create: loc,
    });
    locMap[loc.areaLocality] = l.id;
  }
  console.log('✓ Gujarat locations seeded.');

  // Find or create Categories
  const catVilla = await prisma.category.upsert({
    where: { slug: 'villa' },
    update: {},
    create: { name: 'Villa / Bungalow', slug: 'villa', type: 'RESIDENTIAL' },
  });
  const catApartment = await prisma.category.upsert({
    where: { slug: 'apartment' },
    update: {},
    create: { name: 'Apartment / Flat', slug: 'apartment', type: 'RESIDENTIAL' },
  });

  // Find Seller & Broker
  const seller = await prisma.user.findFirst({ where: { role: { name: 'SELLER' } } });
  const broker = await prisma.user.findFirst({ where: { role: { name: 'BROKER' } } });
  const developer = await prisma.user.findFirst({ where: { role: { name: 'DEVELOPER' } } });

  if (!seller) throw new Error('Seller user not found in DB');

  // 2. Exact Gujarat Properties matching user screenshots
  const gujaratProperties = [
    {
      title: 'Suvas Ananta',
      slug: 'suvas-ananta-kasindra-ahmedabad',
      description: 'Suvas Ananta is an exclusive villa community offering premium 4 BHK residences designed for luxurious and comfortable living. Featuring spacious layouts, private gardens, modern architecture, and three-side road connectivity.',
      purpose: 'BUY',
      categoryId: catVilla.id,
      locationId: locMap['Kasindra'],
      sellerId: seller.id,
      brokerId: broker ? broker.id : null,
      constructionStatus: 'UNDER_CONSTRUCTION',
      price: 17500000, // 1.75 Cr (Range 1.44 - 2.07 Cr)
      pricePerSqFt: 5220,
      builtUpArea: 3800,
      carpetArea: 3200,
      bedrooms: 4,
      bathrooms: 5,
      balconies: 3,
      parkingSpots: 2,
      furnishingStatus: 'Semi-Furnished',
      address: 'Opp. Shree Satya Sai Hospital, Kasindra to Tajpur Road, Kasindra, Daskroi, Ahmedabad',
      approvalStatus: 'APPROVED',
      isAvailable: true,
      isFeatured: true,
      isPromoted: true,
    },
    {
      title: 'Shyam Swastik',
      slug: 'shyam-swastik-hathijan-ahmedabad',
      description: 'Shyam Swastik by Shyam Group offers majestic 3 & 4 BHK luxury high-rise apartments in Hathijan with landscaped podium greens, sky lounge, and state-of-the-art sports amenities.',
      purpose: 'BUY',
      categoryId: catApartment.id,
      locationId: locMap['Hathijan'],
      sellerId: seller.id,
      brokerId: broker ? broker.id : null,
      constructionStatus: 'UNDER_CONSTRUCTION',
      price: 9950000, // 99.50 L (Range 87.01 L - 1.12 Cr)
      pricePerSqFt: 7770,
      builtUpArea: 1950,
      carpetArea: 1550,
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      parkingSpots: 1,
      furnishingStatus: 'Unfurnished',
      address: 'Near Hathijan Ring Road Circle, Hathijan, Ahmedabad',
      approvalStatus: 'APPROVED',
      isAvailable: true,
      isFeatured: true,
      isPromoted: true,
    },
    {
      title: 'Idlewoods Luxury Villas',
      slug: 'idlewoods-luxury-villas-dahegam-gandhinagar',
      description: 'Idlewoods Luxury Villas by Gopi Buildspace Private Limited is an ultra-prime gated retreat offering 4 & 5 BHK bespoke private pool villas amidst lush green tranquil environs.',
      purpose: 'BUY',
      categoryId: catVilla.id,
      locationId: locMap['Dahegam'],
      sellerId: seller.id,
      brokerId: broker ? broker.id : null,
      constructionStatus: 'UNDER_CONSTRUCTION',
      price: 36000000, // 3.60 Cr (Range 2.9 Cr - 4.3 Cr)
      pricePerSqFt: 8000,
      builtUpArea: 4800,
      carpetArea: 4100,
      bedrooms: 5,
      bathrooms: 6,
      balconies: 4,
      parkingSpots: 3,
      furnishingStatus: 'Furnished',
      address: 'Dahegam-Gandhinagar Expressway, Dahegam, Gandhinagar',
      approvalStatus: 'APPROVED',
      isAvailable: true,
      isFeatured: true,
      isPromoted: true,
    },
    {
      title: 'Parkview H9',
      slug: 'parkview-h9-ambawadi-ahmedabad',
      description: 'Parkview H9 by Parkview Group presents boutique 3 & 4 BHK residences in the heart of Ambawadi with private elevator foyers, double-height balconies, and concierge reception.',
      purpose: 'BUY',
      categoryId: catApartment.id,
      locationId: locMap['Ambawadi'],
      sellerId: seller.id,
      brokerId: broker ? broker.id : null,
      constructionStatus: 'READY_TO_MOVE',
      price: 29500000, // 2.95 Cr (Range 2.5 Cr - 3.4 Cr)
      pricePerSqFt: 10500,
      builtUpArea: 2850,
      carpetArea: 2350,
      bedrooms: 4,
      bathrooms: 4,
      balconies: 3,
      parkingSpots: 2,
      furnishingStatus: 'Semi-Furnished',
      address: 'Near Parimal Garden, Ambawadi, Ahmedabad',
      approvalStatus: 'APPROVED',
      isAvailable: true,
      isFeatured: true,
      isPromoted: true,
    },
    {
      title: 'Luxury 3BHK Apartment in Bodakdev',
      slug: 'luxury-3bhk-apartment-bodakdev-ahmedabad',
      description: 'Ultra-luxurious 3 BHK apartment with premium marble flooring, modular kitchen, and scenic garden views in elite Bodakdev.',
      purpose: 'BUY',
      categoryId: catApartment.id,
      locationId: locMap['Bodakdev'],
      sellerId: seller.id,
      brokerId: broker ? broker.id : null,
      constructionStatus: 'READY_TO_MOVE',
      price: 13500000,
      pricePerSqFt: 6750,
      builtUpArea: 2000,
      carpetArea: 1650,
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      parkingSpots: 2,
      furnishingStatus: 'Semi-Furnished',
      address: 'Near Judges Bungalow Road, Bodakdev, Ahmedabad',
      approvalStatus: 'APPROVED',
      isAvailable: true,
      isFeatured: true,
      isPromoted: false,
    },
  ];

  for (const prop of gujaratProperties) {
    const created = await prisma.property.upsert({
      where: { slug: prop.slug },
      update: prop,
      create: prop,
    });
    console.log(`✓ Seeded property: ${created.title} (${created.slug})`);
  }

  console.log('=== GUJARAT PROPERTIES SEEDED SUCCESSFULLY ===');
}

seedGujarat()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
