const assert = require('assert');
const prisma = require('../src/config/prisma');
const developerController = require('../src/controllers/developer.controller');
const { requireRoles } = require('../src/middlewares/rbac.middleware');
const { ROLES } = require('../src/config/roles');

function createMockRes() {
  let statusCode = 200;
  let responseData = null;
  return {
    status: (code) => {
      statusCode = code;
      return {
        json: (data) => {
          responseData = data;
        },
      };
    },
    getStatusCode: () => statusCode,
    getResponseData: () => responseData,
  };
}

async function runDeveloperTests() {
  console.log('--- STARTING DEVELOPER MANAGEMENT & INVENTORY TESTS ---');

  // Test 1: Role protection
  console.log('Test 1: Role protection on developer routes...');
  const reqBuyer = { user: { id: 'buyer-id' }, userRole: ROLES.BUYER };
  const resBuyer = createMockRes();
  let nextCalled = false;
  requireRoles(ROLES.DEVELOPER, ROLES.SUPER_ADMIN)(reqBuyer, resBuyer, () => {
    nextCalled = true;
  });
  assert.strictEqual(nextCalled, false, 'Buyer must be blocked from developer routes');
  assert.strictEqual(resBuyer.getStatusCode(), 403);
  console.log('✓ Test 1 passed.');

  // Find a developer from seed
  const developerUser = await prisma.user.findFirst({
    where: { role: { name: 'DEVELOPER' } },
  });
  assert.ok(developerUser, 'Seed developer must exist');

  // Find or verify existing location
  const location = await prisma.location.findFirst();
  assert.ok(location, 'Location must exist');

  // Test 2: Create Developer Project
  console.log('Test 2: Create new developer project...');
  const reqCreateProj = {
    userId: developerUser.id,
    body: {
      name: `Antilia Horizon Residency ${Date.now().toString().slice(-4)}`,
      description: 'Master-planned township with 3 ultra luxury residential towers in Ahmedabad.',
      locationId: location.id,
      status: 'UNDER_CONSTRUCTION',
      reraNumber: 'PR/GJ/AHMEDABAD/RES/00912/2026',
      totalTowers: 3,
      launchedDate: new Date().toISOString(),
      expectedCompletionDate: new Date(Date.now() + 86400000 * 365 * 2).toISOString(),
    },
  };
  const resCreateProj = createMockRes();
  await developerController.createProject(reqCreateProj, resCreateProj);
  assert.strictEqual(resCreateProj.getStatusCode(), 201);
  const createdProject = resCreateProj.getResponseData().data;
  assert.ok(createdProject.id);
  assert.strictEqual(createdProject.approvalStatus, 'PENDING_APPROVAL');
  console.log('✓ Test 2 passed.');

  // Test 3: Retrieve Developer Projects
  console.log('Test 3: Retrieve developer projects...');
  const reqProjects = { userId: developerUser.id };
  const resProjects = createMockRes();
  await developerController.getProjects(reqProjects, resProjects);
  assert.strictEqual(resProjects.getStatusCode(), 200);
  assert.ok(Array.isArray(resProjects.getResponseData().data));
  console.log('✓ Test 3 passed.');

  // Test 4: 4-Tier Hierarchy Construction: Add Tower
  console.log('Test 4: Add Tower to project...');
  const reqTower = {
    userId: developerUser.id,
    params: { projectId: createdProject.id },
    body: {
      name: 'Tower Alpha',
      totalFloors: 14,
      description: 'East-facing luxury wing overlooking garden',
    },
  };
  const resTower = createMockRes();
  await developerController.addTower(reqTower, resTower);
  assert.strictEqual(resTower.getStatusCode(), 201);
  const createdTower = resTower.getResponseData().data;
  assert.ok(createdTower.id);
  console.log('✓ Test 4 passed.');

  // Test 5: 4-Tier Hierarchy Construction: Add Floor
  console.log('Test 5: Add Floor to Tower...');
  const reqFloor = {
    userId: developerUser.id,
    params: { towerId: createdTower.id },
    body: {
      floorNumber: 5,
      totalUnits: 4,
    },
  };
  const resFloor = createMockRes();
  await developerController.addFloor(reqFloor, resFloor);
  assert.strictEqual(resFloor.getStatusCode(), 201);
  const createdFloor = resFloor.getResponseData().data;
  assert.ok(createdFloor.id);
  console.log('✓ Test 5 passed.');

  // Test 6: 4-Tier Hierarchy Construction: Add Unit
  console.log('Test 6: Add Unit to Floor...');
  const reqUnit = {
    userId: developerUser.id,
    params: { floorId: createdFloor.id },
    body: {
      unitNumber: '502',
      configuration: '3BHK Luxury Suite',
      carpetArea: 1750,
      superBuiltUpArea: 2150,
      price: 13500000,
      status: 'AVAILABLE',
    },
  };
  const resUnit = createMockRes();
  await developerController.addUnit(reqUnit, resUnit);
  assert.strictEqual(resUnit.getStatusCode(), 201);
  const createdUnit = resUnit.getResponseData().data;
  assert.ok(createdUnit.id);
  assert.strictEqual(createdUnit.status, 'AVAILABLE');
  console.log('✓ Test 6 passed.');

  // Test 7: Get Inventory Units
  console.log('Test 7: Retrieve inventory units...');
  const reqInv = {
    userId: developerUser.id,
    query: { projectId: createdProject.id },
  };
  const resInv = createMockRes();
  await developerController.getInventory(reqInv, resInv);
  assert.strictEqual(resInv.getStatusCode(), 200);
  assert.ok(Array.isArray(resInv.getResponseData().data));
  assert.strictEqual(resInv.getResponseData().data.length, 1);
  console.log('✓ Test 7 passed.');

  // Test 8: Update Unit Status
  console.log('Test 8: Update Unit status (Available -> Booked)...');
  const reqUpdateUnit = {
    userId: developerUser.id,
    params: { id: createdUnit.id },
    body: { status: 'BOOKED' },
  };
  const resUpdateUnit = createMockRes();
  await developerController.updateUnitStatus(reqUpdateUnit, resUpdateUnit);
  assert.strictEqual(resUpdateUnit.getStatusCode(), 200);
  assert.strictEqual(resUpdateUnit.getResponseData().data.status, 'BOOKED');
  console.log('✓ Test 8 passed.');

  // Test 9: Create Construction Progress Milestone
  console.log('Test 9: Log construction progress update...');
  const reqUpdate = {
    userId: developerUser.id,
    params: { projectId: createdProject.id },
    body: {
      title: 'Foundation & Basement Slab 1 Complete',
      description: 'Piling work completed. Basement parking slab 1 concrete curing in progress.',
      progressPercentage: 25,
      updateDate: new Date().toISOString(),
    },
  };
  const resUpdate = createMockRes();
  await developerController.createConstructionUpdate(reqUpdate, resUpdate);
  assert.strictEqual(resUpdate.getStatusCode(), 201);
  assert.strictEqual(resUpdate.getResponseData().data.progressPercentage, 25);
  console.log('✓ Test 9 passed.');

  // Test 10: Retrieve Construction Updates
  console.log('Test 10: Retrieve construction updates list...');
  const reqGetUpdates = {
    userId: developerUser.id,
    query: { projectId: createdProject.id },
  };
  const resGetUpdates = createMockRes();
  await developerController.getConstructionUpdates(reqGetUpdates, resGetUpdates);
  assert.strictEqual(resGetUpdates.getStatusCode(), 200);
  assert.ok(Array.isArray(resGetUpdates.getResponseData().data));
  assert.strictEqual(resGetUpdates.getResponseData().data.length, 1);
  console.log('✓ Test 10 passed.');

  // Test 11: Developer Dashboard Summary
  console.log('Test 11: Retrieve developer dashboard summary...');
  const reqSummary = { userId: developerUser.id };
  const resSummary = createMockRes();
  await developerController.getDashboardSummary(reqSummary, resSummary);
  assert.strictEqual(resSummary.getStatusCode(), 200);
  const sumData = resSummary.getResponseData().data;
  assert.ok(sumData.metrics);
  assert.ok(typeof sumData.metrics.totalProjects === 'number');
  assert.ok(typeof sumData.metrics.totalTowers === 'number');
  assert.ok(typeof sumData.metrics.totalUnits === 'number');
  console.log('✓ Test 11 passed.');

  // Test 12: Project Enquiries
  console.log('Test 12: Retrieve project enquiries...');
  const reqEnq = { userId: developerUser.id };
  const resEnq = createMockRes();
  await developerController.getProjectEnquiries(reqEnq, resEnq);
  assert.strictEqual(resEnq.getStatusCode(), 200);
  assert.ok(Array.isArray(resEnq.getResponseData().data));
  console.log('✓ Test 12 passed.');

  console.log('\n--- ALL DEVELOPER MANAGEMENT & INVENTORY TESTS PASSED SUCCESSFULLY ---');
  await prisma.$disconnect();
}

runDeveloperTests().catch((err) => {
  console.error('Test execution failed:', err);
  prisma.$disconnect();
  process.exit(1);
});
