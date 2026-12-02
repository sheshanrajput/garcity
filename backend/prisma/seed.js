// GarCity Comprehensive Seed Script
// Seeds 16 accounts (1 Super Admin + 3 of each role) and realistic Ahmedabad real estate data

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const DEFAULT_PASSWORD = 'GarCityPassword2026!';
const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || 'admin@garcity.com';
const SUPER_ADMIN_PASSWORD = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@GarCity2026!';

async function hash(pwd) {
  return bcrypt.hash(pwd, 10);
}

async function main() {
  console.log('--- SEEDING GARCITY COMPREHENSIVE DEVELOPMENT DATA ---');

  // 1. Ensure Roles Exist
  console.log('1. Ensuring all 6 roles exist...');
  const roles = [
    { name: 'SUPER_ADMIN', displayName: 'Super Admin', description: 'Highest platform authority' },
    { name: 'BUYER', displayName: 'Property Buyer', description: 'Browses, shortlists, enquires, and books properties' },
    { name: 'SELLER', displayName: 'Property Seller', description: 'Lists and manages own properties' },
    { name: 'BROKER', displayName: 'Real Estate Broker', description: 'Manages clients, leads, and property deals' },
    { name: 'DEVELOPER', displayName: 'Project Developer', description: 'Manages real estate projects and inventory' },
    { name: 'LEGAL_CONSULTANT', displayName: 'Legal Consultant', description: 'Provides legal document reviews and consultations' },
  ];

  const roleMap = {};
  for (const r of roles) {
    const roleRecord = await prisma.role.upsert({
      where: { name: r.name },
      update: { displayName: r.displayName, description: r.description },
      create: r,
    });
    roleMap[r.name] = roleRecord.id;
  }
  console.log('✓ Roles configured.');

  // 2. Locations (Ahmedabad / Gujarat)
  console.log('2. Seeding Ahmedabad real estate locations...');
  const locationsData = [
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'SG Highway', pincode: '380054' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Bodakdev', pincode: '380054' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Prahlad Nagar', pincode: '380015' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Bopal', pincode: '380058' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Thaltej', pincode: '380059' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Satellite', pincode: '380015' },
    { state: 'Gujarat', city: 'Ahmedabad', areaLocality: 'Vaishno Devi Circle', pincode: '382421' },
    { state: 'Gujarat', city: 'Gandhinagar', areaLocality: 'GIFT City', pincode: '382355' },
  ];

  const locationMap = {};
  for (const loc of locationsData) {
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
    locationMap[loc.areaLocality] = l.id;
  }
  console.log('✓ Locations seeded.');

  // 3. Categories
  console.log('3. Seeding property categories...');
  const categoriesData = [
    { name: 'Apartment / Flat', slug: 'apartment', type: 'RESIDENTIAL', description: 'Multistorey luxury & standard flats' },
    { name: 'Villa / Bungalow', slug: 'villa', type: 'RESIDENTIAL', description: 'Independent luxury villas and row houses' },
    { name: 'Commercial Office', slug: 'commercial-office', type: 'COMMERCIAL', description: 'Corporate offices and business suites' },
    { name: 'Retail Showroom', slug: 'retail-showroom', type: 'COMMERCIAL', description: 'Ground floor retail and commercial shops' },
    { name: 'Residential Plot', slug: 'residential-plot', type: 'PLOT_LAND', description: 'NA residential plotted development' },
  ];

  const categoryMap = {};
  for (const cat of categoriesData) {
    const c = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap[cat.slug] = c.id;
  }
  console.log('✓ Categories seeded.');

  // 4. Amenities
  console.log('4. Seeding amenities...');
  const amenitiesList = [
    { name: 'Covered Parking', category: 'General' },
    { name: 'Swimming Pool', category: 'Leisure' },
    { name: 'Club House', category: 'Leisure' },
    { name: '24/7 Security & CCTV', category: 'Safety' },
    { name: 'Gymnasium', category: 'Fitness' },
    { name: 'Power Backup', category: 'Utilities' },
    { name: 'Landscaped Garden', category: 'Outdoor' },
    { name: 'High Speed Elevators', category: 'General' },
  ];

  const amenityMap = {};
  for (const a of amenitiesList) {
    const am = await prisma.amenity.upsert({
      where: { name: a.name },
      update: {},
      create: a,
    });
    amenityMap[a.name] = am.id;
  }
  console.log('✓ Amenities seeded.');

  // 5. Seed 16 Required Accounts
  console.log('5. Seeding 16 required accounts...');
  const commonPasswordHash = await hash(DEFAULT_PASSWORD);
  const superAdminHash = await hash(SUPER_ADMIN_PASSWORD);

  // A. Super Admin (1 account)
  const superAdmin = await prisma.user.upsert({
    where: { email: SUPER_ADMIN_EMAIL },
    update: { status: 'APPROVED' },
    create: {
      email: SUPER_ADMIN_EMAIL,
      phone: '+91 99000 00001',
      passwordHash: superAdminHash,
      roleId: roleMap.SUPER_ADMIN,
      status: 'APPROVED',
      isEmailVerified: true,
      profile: {
        create: {
          firstName: 'Platform',
          lastName: 'SuperAdmin',
          city: 'Ahmedabad',
          state: 'Gujarat',
          bio: 'GarCity Central Platform Master Administrator',
        },
      },
    },
  });

  // B. Buyers (3 accounts)
  const buyersData = [
    { email: 'aarav.sharma@garcity.com', phone: '+91 98250 11001', firstName: 'Aarav', lastName: 'Sharma', city: 'Ahmedabad', status: 'APPROVED' },
    { email: 'priya.mehta@garcity.com', phone: '+91 98250 11002', firstName: 'Priya', lastName: 'Mehta', city: 'Ahmedabad', status: 'APPROVED' },
    { email: 'rohan.desai@garcity.com', phone: '+91 98250 11003', firstName: 'Rohan', lastName: 'Desai', city: 'Gandhinagar', status: 'APPROVED' },
  ];

  const buyerRecords = [];
  for (const b of buyersData) {
    const user = await prisma.user.upsert({
      where: { email: b.email },
      update: { status: b.status },
      create: {
        email: b.email,
        phone: b.phone,
        passwordHash: commonPasswordHash,
        roleId: roleMap.BUYER,
        status: b.status,
        profile: {
          create: { firstName: b.firstName, lastName: b.lastName, city: b.city, state: 'Gujarat' },
        },
        registrationApproval: {
          create: { status: b.status, reviewedByAdminId: superAdmin.id, reviewedAt: new Date() },
        },
      },
    });
    buyerRecords.push(user);
  }

  // C. Sellers (3 accounts)
  const sellersData = [
    { email: 'vikram.patel@garcity.com', phone: '+91 98250 22001', firstName: 'Vikram', lastName: 'Patel', city: 'Ahmedabad', status: 'APPROVED' },
    { email: 'ananya.joshi@garcity.com', phone: '+91 98250 22002', firstName: 'Ananya', lastName: 'Joshi', city: 'Ahmedabad', status: 'APPROVED' },
    { email: 'suresh.shah@garcity.com', phone: '+91 98250 22003', firstName: 'Suresh', lastName: 'Shah', city: 'Ahmedabad', status: 'PENDING' }, // 1 Pending Seller
  ];

  const sellerRecords = [];
  for (const s of sellersData) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: { status: s.status },
      create: {
        email: s.email,
        phone: s.phone,
        passwordHash: commonPasswordHash,
        roleId: roleMap.SELLER,
        status: s.status,
        profile: {
          create: { firstName: s.firstName, lastName: s.lastName, city: s.city, state: 'Gujarat' },
        },
        registrationApproval: {
          create: {
            status: s.status,
            reviewedByAdminId: s.status === 'APPROVED' ? superAdmin.id : null,
            reviewedAt: s.status === 'APPROVED' ? new Date() : null,
            remarks: s.status === 'PENDING' ? 'New seller submission pending review.' : 'Verified Seller.',
          },
        },
      },
    });
    sellerRecords.push(user);
  }

  // D. Brokers (3 accounts)
  const brokersData = [
    { email: 'rajesh.realty@garcity.com', phone: '+91 98250 33001', firstName: 'Rajesh', lastName: 'Vora', agency: 'Gujarat Elite Realty', rera: 'AG/GJ/AHMEDABAD/2021/045', exp: 12, status: 'APPROVED' },
    { email: 'manish.broker@garcity.com', phone: '+91 98250 33002', firstName: 'Manish', lastName: 'Pandya', agency: 'Apex Property Hub', rera: 'AG/GJ/AHMEDABAD/2022/102', exp: 7, status: 'APPROVED' },
    { email: 'kiran.consult@garcity.com', phone: '+91 98250 33003', firstName: 'Kiran', lastName: 'Thakkar', agency: 'Kiran Associates', rera: 'AG/GJ/AHMEDABAD/2024/311', exp: 4, status: 'APPROVED' },
  ];

  const brokerRecords = [];
  for (const br of brokersData) {
    const user = await prisma.user.upsert({
      where: { email: br.email },
      update: { status: br.status },
      create: {
        email: br.email,
        phone: br.phone,
        passwordHash: commonPasswordHash,
        roleId: roleMap.BROKER,
        status: br.status,
        profile: {
          create: { firstName: br.firstName, lastName: br.lastName, city: 'Ahmedabad', state: 'Gujarat' },
        },
        brokerProfile: {
          create: {
            agencyName: br.agency,
            reraNumber: br.rera,
            experienceYears: br.exp,
            specialization: 'Residential & High-End Commercial',
            isVerified: br.status === 'APPROVED',
          },
        },
        registrationApproval: {
          create: { status: br.status, reviewedByAdminId: superAdmin.id, reviewedAt: new Date() },
        },
      },
    });
    brokerRecords.push(user);
  }

  // E. Developers (3 accounts)
  const developersData = [
    { email: 'shivalik.dev@garcity.com', phone: '+91 98250 44001', firstName: 'Taral', lastName: 'Patel', company: 'Shivalik Real Estate Group', rera: 'PR/GJ/AHMEDABAD/2019/001', est: 1998, status: 'APPROVED' },
    { email: 'sun.builders@garcity.com', phone: '+91 98250 44002', firstName: 'Nirav', lastName: 'Bhavsar', company: 'Sun Builders & Infrastructure', rera: 'PR/GJ/AHMEDABAD/2018/034', est: 2004, status: 'APPROVED' },
    { email: 'greentech.dev@garcity.com', phone: '+91 98250 44003', firstName: 'Deepak', lastName: 'Verma', company: 'GreenTech Habitat Infra', rera: 'PR/GJ/GANDHINAGAR/2025/112', est: 2021, status: 'REJECTED' }, // 1 Rejected Developer
  ];

  const developerRecords = [];
  for (const dev of developersData) {
    const user = await prisma.user.upsert({
      where: { email: dev.email },
      update: { status: dev.status },
      create: {
        email: dev.email,
        phone: dev.phone,
        passwordHash: commonPasswordHash,
        roleId: roleMap.DEVELOPER,
        status: dev.status,
        profile: {
          create: { firstName: dev.firstName, lastName: dev.lastName, city: 'Ahmedabad', state: 'Gujarat' },
        },
        developerProfile: {
          create: {
            companyName: dev.company,
            reraNumber: dev.rera,
            establishedYear: dev.est,
            totalProjects: dev.status === 'APPROVED' ? 14 : 1,
            isVerified: dev.status === 'APPROVED',
          },
        },
        registrationApproval: {
          create: {
            status: dev.status,
            reviewedByAdminId: superAdmin.id,
            reviewedAt: new Date(),
            rejectionReason: dev.status === 'REJECTED' ? 'Missing certified RERA project registration documents and corporate PAN card.' : null,
          },
        },
      },
    });
    developerRecords.push(user);
  }

  // F. Legal Consultants (3 accounts)
  const consultantsData = [
    { email: 'advocate.harish@garcity.com', phone: '+91 98250 55001', firstName: 'Harish', lastName: 'Trivedi', bar: 'G/2004/1102', fee: 3500, exp: 20, status: 'APPROVED' },
    { email: 'advocate.meena@garcity.com', phone: '+91 98250 55002', firstName: 'Meena', lastName: 'Solanki', bar: 'G/2012/3421', fee: 2500, exp: 12, status: 'APPROVED' },
    { email: 'advocate.bhavesh@garcity.com', phone: '+91 98250 55003', firstName: 'Bhavesh', lastName: 'Chauhan', bar: 'G/2017/5512', fee: 1800, exp: 7, status: 'APPROVED' },
  ];

  const consultantRecords = [];
  for (const lc of consultantsData) {
    const user = await prisma.user.upsert({
      where: { email: lc.email },
      update: { status: lc.status },
      create: {
        email: lc.email,
        phone: lc.phone,
        passwordHash: commonPasswordHash,
        roleId: roleMap.LEGAL_CONSULTANT,
        status: lc.status,
        profile: {
          create: { firstName: lc.firstName, lastName: lc.lastName, city: 'Ahmedabad', state: 'Gujarat' },
        },
        legalConsultantProfile: {
          create: {
            barCouncilNumber: lc.bar,
            qualifications: 'B.Com, LL.B, LL.M (Property Law)',
            experienceYears: lc.exp,
            consultationFee: lc.fee,
            specialization: 'Title Clearance, Sale Deeds, RERA Disputes',
            isVerified: true,
          },
        },
        registrationApproval: {
          create: { status: lc.status, reviewedByAdminId: superAdmin.id, reviewedAt: new Date() },
        },
      },
    });
    consultantRecords.push(user);
  }

  console.log(`✓ 16 accounts seeded successfully (1 Super Admin, 3 Buyers, 3 Sellers, 3 Brokers, 3 Developers, 3 Legal Consultants).`);

  // 6. Seed Sample Properties
  console.log('6. Seeding sample properties...');
  const propertySamples = [
    {
      sellerId: sellerRecords[0].id,
      title: 'Luxury 3BHK Apartment in Bodakdev',
      slug: 'luxury-3bhk-apartment-bodakdev-ahmedabad',
      description: 'Ultra-luxurious 3 BHK apartment with premium marble flooring, modular kitchen, and scenic garden views.',
      purpose: 'BUY',
      categoryId: categoryMap['apartment'],
      locationId: locationMap['Bodakdev'],
      constructionStatus: 'READY_TO_MOVE',
      price: 13500000, // 1.35 Cr
      pricePerSqFt: 6750,
      builtUpArea: 2000,
      carpetArea: 1650,
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      parkingSpots: 2,
      furnishingStatus: 'Semi-Furnished',
      approvalStatus: 'APPROVED',
      isFeatured: true,
    },
    {
      sellerId: sellerRecords[1].id,
      title: 'Premium Corporate Office Space on SG Highway',
      slug: 'corporate-office-space-sg-highway-ahmedabad',
      description: 'A-grade commercial office unit on 9th floor, ready for interior fitouts. High visibility and ample basement parking.',
      purpose: 'BUY',
      categoryId: categoryMap['commercial-office'],
      locationId: locationMap['SG Highway'],
      constructionStatus: 'READY_TO_MOVE',
      price: 9500000, // 95 Lacs
      pricePerSqFt: 7916,
      builtUpArea: 1200,
      carpetArea: 980,
      bedrooms: 0,
      bathrooms: 2,
      balconies: 0,
      parkingSpots: 3,
      furnishingStatus: 'Unfurnished',
      approvalStatus: 'APPROVED',
      isFeatured: true,
    },
    {
      sellerId: sellerRecords[0].id,
      title: '4BHK Gated Villa in Bopal',
      slug: '4bhk-gated-villa-bopal-ahmedabad',
      description: 'Exclusive 4BHK triplex villa with personal garden, servant quarters, and clubhouse access.',
      purpose: 'BUY',
      categoryId: categoryMap['villa'],
      locationId: locationMap['Bopal'],
      constructionStatus: 'READY_TO_MOVE',
      price: 24500000, // 2.45 Cr
      pricePerSqFt: 7000,
      builtUpArea: 3500,
      carpetArea: 3000,
      bedrooms: 4,
      bathrooms: 5,
      balconies: 3,
      parkingSpots: 2,
      furnishingStatus: 'Furnished',
      approvalStatus: 'PENDING_APPROVAL',
      isFeatured: false,
    },
  ];

  for (const prop of propertySamples) {
    await prisma.property.upsert({
      where: { slug: prop.slug },
      update: {},
      create: prop,
    });
  }
  console.log('✓ Sample properties seeded.');

  // 7. Seed Developer Projects & Inventory Hierarchy (Project -> Tower -> Floor -> Unit)
  console.log('7. Seeding Developer Projects and Inventory hierarchy...');
  const project1 = await prisma.project.upsert({
    where: { slug: 'shivalik-skydale-shela' },
    update: {},
    create: {
      developerId: developerRecords[0].id,
      name: 'Shivalik Skydale',
      slug: 'shivalik-skydale-shela',
      description: 'Exclusive residential project featuring 3 & 4 BHK high-rise residences with panoramic greens.',
      locationId: locationMap['Bopal'],
      status: 'UNDER_CONSTRUCTION',
      reraNumber: 'PR/GJ/AHMEDABAD/2023/501',
      totalTowers: 2,
      totalUnits: 120,
      approvalStatus: 'APPROVED',
      isFeatured: true,
    },
  });

  // Tower A
  const towerA = await prisma.tower.upsert({
    where: {
      projectId_name: { projectId: project1.id, name: 'Tower A' },
    },
    update: {},
    create: {
      projectId: project1.id,
      name: 'Tower A',
      totalFloors: 14,
      status: 'Structure Complete',
    },
  });

  // Floor 5
  const floor5 = await prisma.floor.upsert({
    where: {
      towerId_floorNumber: { towerId: towerA.id, floorNumber: 5 },
    },
    update: {},
    create: {
      towerId: towerA.id,
      floorNumber: 5,
      totalUnits: 4,
    },
  });

  // Units
  const unitsData = [
    { unitNumber: '501', config: '3BHK', carpet: 1350, price: 9200000, status: 'AVAILABLE' },
    { unitNumber: '502', config: '3BHK', carpet: 1350, price: 9200000, status: 'RESERVED' },
    { unitNumber: '503', config: '4BHK', carpet: 1850, price: 13500000, status: 'BOOKED' },
    { unitNumber: '504', config: '4BHK', carpet: 1850, price: 13500000, status: 'SOLD' },
  ];

  for (const u of unitsData) {
    await prisma.unit.upsert({
      where: {
        floorId_unitNumber: { floorId: floor5.id, unitNumber: u.unitNumber },
      },
      update: {},
      create: {
        floorId: floor5.id,
        unitNumber: u.unitNumber,
        configuration: u.config,
        carpetArea: u.carpet,
        price: u.price,
        status: u.status,
      },
    });
  }
  console.log('✓ Projects, Towers, Floors, and Units seeded.');

  // 8. Seed Enquiries & Leads
  console.log('8. Seeding sample enquiries & leads...');
  await prisma.enquiry.create({
    data: {
      buyerId: buyerRecords[0].id,
      assignedBrokerId: brokerRecords[0].id,
      subject: 'Inquiry regarding 3BHK Bodakdev Flat',
      message: 'Hello, I am interested in scheduling a site visit this coming Saturday afternoon.',
      status: 'CONTACTED',
      followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      source: 'MARKETPLACE',
      internalNotes: 'Buyer is pre-approved for home loan up to 1.5 Cr with HDFC.',
    },
  });

  // 9. Seed Site Visit
  console.log('9. Seeding site visit...');
  await prisma.siteVisit.create({
    data: {
      buyerId: buyerRecords[1].id,
      hostUserId: brokerRecords[0].id,
      visitDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      timeSlot: '03:00 PM - 04:00 PM',
      status: 'ACCEPTED',
      remarks: 'Broker confirmed availability; meeting at site entrance gate.',
    },
  });

  // 10. Seed Legal Consultation
  console.log('10. Seeding legal consultation request...');
  const consultation = await prisma.legalConsultation.create({
    data: {
      buyerId: buyerRecords[0].id,
      consultantId: consultantRecords[0].id,
      serviceType: 'Title Verification & Search Report',
      subject: 'Title clearance search for Bodakdev property',
      description: 'Need verification of 30-year search report and municipal approvals before finalizing sale deed.',
      fee: 3500,
      isPaid: true,
      status: 'IN_PROGRESS',
    },
  });

  // Seed Document Review
  await prisma.documentReview.create({
    data: {
      consultationId: consultation.id,
      documentTitle: 'Index-II and Sale Deed Copy.pdf',
      documentUrl: '/uploads/documents/index2_sample.pdf',
      status: 'UNDER_REVIEW',
      consultantNotes: 'Currently examining revenue records at Talati office.',
    },
  });

  console.log('✓ Enquiries, Site Visits, and Consultations seeded.');
  console.log('--- ALL SEED DATA GENERATED SUCCESSFULLY! ---');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
