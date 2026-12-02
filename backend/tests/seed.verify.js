const assert = require('assert');
const prisma = require('../src/config/prisma');

async function verifySeed() {
  console.log('--- RUNNING SEED DATA VERIFICATION ---');

  // 1. Total User Count
  const totalUsers = await prisma.user.count();
  console.log(`Total users in database: ${totalUsers}`);
  assert.strictEqual(totalUsers, 16, 'Total users must equal exactly 16');

  // 2. Count by Role
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true } } },
  });

  const roleCounts = {};
  roles.forEach((r) => {
    roleCounts[r.name] = r._count.users;
    console.log(`- Role ${r.name}: ${r._count.users} account(s)`);
  });

  assert.strictEqual(roleCounts['SUPER_ADMIN'], 1, 'Exactly 1 Super Admin must exist');
  assert.strictEqual(roleCounts['BUYER'], 3, 'Must have 3 Buyer accounts');
  assert.strictEqual(roleCounts['SELLER'], 3, 'Must have 3 Seller accounts');
  assert.strictEqual(roleCounts['BROKER'], 3, 'Must have 3 Broker accounts');
  assert.strictEqual(roleCounts['DEVELOPER'], 3, 'Must have 3 Developer accounts');
  assert.strictEqual(roleCounts['LEGAL_CONSULTANT'], 3, 'Must have 3 Legal Consultant accounts');

  // 3. Status Variations
  const approvedCount = await prisma.user.count({ where: { status: 'APPROVED' } });
  const pendingCount = await prisma.user.count({ where: { status: 'PENDING' } });
  const rejectedCount = await prisma.user.count({ where: { status: 'REJECTED' } });

  console.log(`Status breakdown: Approved=${approvedCount}, Pending=${pendingCount}, Rejected=${rejectedCount}`);
  assert(approvedCount >= 14, 'At least 14 accounts should be APPROVED');
  assert.strictEqual(pendingCount, 1, 'Should have 1 PENDING account to test approval workflow');
  assert.strictEqual(rejectedCount, 1, 'Should have 1 REJECTED account to test rejection & resubmission');

  // 4. Properties & Inventory Hierarchy
  const propertyCount = await prisma.property.count();
  console.log(`Properties in database: ${propertyCount}`);
  assert(propertyCount >= 3, 'Must have seeded properties');

  const projectCount = await prisma.project.count();
  const towerCount = await prisma.tower.count();
  const floorCount = await prisma.floor.count();
  const unitCount = await prisma.unit.count();
  console.log(`Projects: ${projectCount}, Towers: ${towerCount}, Floors: ${floorCount}, Units: ${unitCount}`);
  assert(projectCount >= 1, 'Project must exist');
  assert(towerCount >= 1, 'Tower must exist');
  assert(floorCount >= 1, 'Floor must exist');
  assert(unitCount >= 4, 'Units must exist with multiple statuses');

  // 5. Unit Status Distribution
  const availableUnits = await prisma.unit.count({ where: { status: 'AVAILABLE' } });
  const reservedUnits = await prisma.unit.count({ where: { status: 'RESERVED' } });
  const bookedUnits = await prisma.unit.count({ where: { status: 'BOOKED' } });
  const soldUnits = await prisma.unit.count({ where: { status: 'SOLD' } });
  console.log(`Unit statuses: Available=${availableUnits}, Reserved=${reservedUnits}, Booked=${bookedUnits}, Sold=${soldUnits}`);
  assert(availableUnits >= 1 && reservedUnits >= 1 && bookedUnits >= 1 && soldUnits >= 1, 'All unit statuses must be represented');

  // 6. Enquiries, Visits & Consultations
  const enquiryCount = await prisma.enquiry.count();
  const visitCount = await prisma.siteVisit.count();
  const consultationCount = await prisma.legalConsultation.count();
  console.log(`Enquiries: ${enquiryCount}, Visits: ${visitCount}, Consultations: ${consultationCount}`);
  assert(enquiryCount >= 1, 'Sample enquiry must exist');
  assert(visitCount >= 1, 'Sample site visit must exist');
  assert(consultationCount >= 1, 'Sample consultation must exist');

  console.log('--- ALL SEED VERIFICATION CHECKS PASSED PERFECTLY! ---');
}

verifySeed()
  .catch((err) => {
    console.error('Verification failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
