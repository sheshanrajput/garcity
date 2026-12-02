const prisma = require('../config/prisma');

/**
 * Get Developer Dashboard Summary
 * GET /api/developer/dashboard-summary
 */
async function getDashboardSummary(req, res) {
  try {
    const developerId = req.userId;

    // Fetch projects metrics
    const [
      totalProjects,
      approvedProjects,
      pendingProjects,
    ] = await Promise.all([
      prisma.project.count({ where: { developerId } }),
      prisma.project.count({ where: { developerId, approvalStatus: 'APPROVED' } }),
      prisma.project.count({ where: { developerId, approvalStatus: 'PENDING_APPROVAL' } }),
    ]);

    // Fetch towers & inventory units count under developer's projects
    const towersCount = await prisma.tower.count({
      where: { project: { developerId } },
    });

    const [
      totalUnits,
      availableUnits,
      reservedUnits,
      bookedUnits,
      soldUnits,
      unitsValuation,
    ] = await Promise.all([
      prisma.unit.count({ where: { floor: { tower: { project: { developerId } } } } }),
      prisma.unit.count({ where: { floor: { tower: { project: { developerId } } }, status: 'AVAILABLE' } }),
      prisma.unit.count({ where: { floor: { tower: { project: { developerId } } }, status: 'RESERVED' } }),
      prisma.unit.count({ where: { floor: { tower: { project: { developerId } } }, status: 'BOOKED' } }),
      prisma.unit.count({ where: { floor: { tower: { project: { developerId } } }, status: 'SOLD' } }),
      prisma.unit.aggregate({
        where: { floor: { tower: { project: { developerId } } } },
        _sum: { price: true },
      }),
    ]);

    // Project enquiries
    const totalEnquiries = await prisma.enquiry.count({
      where: { project: { developerId } },
    });

    // Recent 5 project enquiries
    const recentEnquiries = await prisma.enquiry.findMany({
      where: { project: { developerId } },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        project: { select: { id: true, name: true, slug: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    // Recent 5 construction updates
    const recentUpdates = await prisma.constructionUpdate.findMany({
      where: { project: { developerId } },
      take: 5,
      orderBy: { updateDate: 'desc' },
      include: {
        project: { select: { id: true, name: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalProjects,
          approvedProjects,
          pendingProjects,
          totalTowers: towersCount,
          totalUnits,
          availableUnits,
          reservedUnits,
          bookedUnits,
          soldUnits,
          totalInventoryValue: unitsValuation._sum.price || 0,
          totalEnquiries,
        },
        recentEnquiries,
        recentUpdates,
      },
    });
  } catch (error) {
    console.error('getDeveloperDashboardSummary error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve developer dashboard summary',
    });
  }
}

/**
 * Get Developer Projects
 * GET /api/developer/projects
 */
async function getProjects(req, res) {
  try {
    const developerId = req.userId;

    const projects = await prisma.project.findMany({
      where: { developerId },
      orderBy: { createdAt: 'desc' },
      include: {
        location: true,
        towers: {
          include: {
            floors: {
              include: {
                units: true,
              },
            },
          },
        },
        constructionUpdates: {
          orderBy: { updateDate: 'desc' },
          take: 1,
        },
        _count: {
          select: { enquiries: true, siteVisits: true, towers: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: projects,
    });
  } catch (error) {
    console.error('getDeveloperProjects error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve developer projects',
    });
  }
}

/**
 * Create New Developer Project
 * POST /api/developer/projects
 */
async function createProject(req, res) {
  try {
    const developerId = req.userId;
    const {
      name,
      description,
      locationId,
      status,
      reraNumber,
      totalTowers,
      launchedDate,
      expectedCompletionDate,
    } = req.body;

    if (!name || !description || !locationId) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Project name, description, and location are required',
      });
    }

    // Generate unique slug
    const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-5)}`;

    const project = await prisma.project.create({
      data: {
        developerId,
        name: name.trim(),
        slug,
        description: description.trim(),
        locationId,
        status: status || 'UNDER_CONSTRUCTION',
        reraNumber: reraNumber ? reraNumber.trim() : null,
        totalTowers: totalTowers ? parseInt(totalTowers, 10) : 1,
        launchedDate: launchedDate ? new Date(launchedDate) : new Date(),
        expectedCompletionDate: expectedCompletionDate ? new Date(expectedCompletionDate) : null,
        approvalStatus: 'PENDING_APPROVAL',
      },
      include: { location: true },
    });

    return res.status(201).json({
      success: true,
      message: 'Project created successfully and submitted for RERA Super Admin review',
      data: project,
    });
  } catch (error) {
    console.error('createProject error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to create developer project',
    });
  }
}

/**
 * Add Tower to Project
 * POST /api/developer/projects/:projectId/towers
 */
async function addTower(req, res) {
  try {
    const developerId = req.userId;
    const { projectId } = req.params;
    const { name, totalFloors, description } = req.body;

    // Verify project ownership
    const project = await prisma.project.findFirst({
      where: { id: projectId, developerId },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Project not found or does not belong to you',
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Tower name (e.g. Tower A, Wing B) is required',
      });
    }

    const tower = await prisma.tower.create({
      data: {
        projectId,
        name: name.trim(),
        totalFloors: totalFloors ? parseInt(totalFloors, 10) : 10,
        description: description ? description.trim() : null,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Tower created successfully',
      data: tower,
    });
  } catch (error) {
    console.error('addTower error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to add tower to project',
    });
  }
}

/**
 * Add Floor to Tower
 * POST /api/developer/towers/:towerId/floors
 */
async function addFloor(req, res) {
  try {
    const developerId = req.userId;
    const { towerId } = req.params;
    const { floorNumber, totalUnits } = req.body;

    // Verify ownership
    const tower = await prisma.tower.findFirst({
      where: { id: towerId, project: { developerId } },
    });

    if (!tower) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Tower not found or does not belong to your project',
      });
    }

    if (floorNumber === undefined) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Floor number is required',
      });
    }

    const floor = await prisma.floor.create({
      data: {
        towerId,
        floorNumber: parseInt(floorNumber, 10),
        totalUnits: totalUnits ? parseInt(totalUnits, 10) : 4,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Floor created successfully',
      data: floor,
    });
  } catch (error) {
    console.error('addFloor error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to add floor to tower',
    });
  }
}

/**
 * Add Unit to Floor
 * POST /api/developer/floors/:floorId/units
 */
async function addUnit(req, res) {
  try {
    const developerId = req.userId;
    const { floorId } = req.params;
    const {
      unitNumber,
      configuration,
      carpetArea,
      superBuiltUpArea,
      price,
      status,
      floorPlanUrl,
    } = req.body;

    // Verify ownership
    const floor = await prisma.floor.findFirst({
      where: { id: floorId, tower: { project: { developerId } } },
    });

    if (!floor) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Floor not found or does not belong to your project',
      });
    }

    if (!unitNumber || !configuration || !carpetArea || !price) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Unit number, configuration (e.g. 3BHK), carpet area, and price are required',
      });
    }

    const unit = await prisma.unit.create({
      data: {
        floorId,
        unitNumber: unitNumber.trim(),
        configuration: configuration.trim(),
        carpetArea: parseFloat(carpetArea),
        superBuiltUpArea: superBuiltUpArea ? parseFloat(superBuiltUpArea) : null,
        price: parseFloat(price),
        status: status || 'AVAILABLE',
        floorPlanUrl: floorPlanUrl || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Unit inventory added successfully',
      data: unit,
    });
  } catch (error) {
    console.error('addUnit error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to add unit to floor',
    });
  }
}

/**
 * Get Inventory Units with Filters
 * GET /api/developer/inventory
 */
async function getInventory(req, res) {
  try {
    const developerId = req.userId;
    const { projectId, towerId, status } = req.query;

    const where = {
      floor: {
        tower: {
          project: { developerId },
          ...(projectId && { projectId }),
        },
        ...(towerId && { towerId }),
      },
      ...(status && status !== 'ALL' && { status }),
    };

    const units = await prisma.unit.findMany({
      where,
      orderBy: [{ floor: { floorNumber: 'desc' } }, { unitNumber: 'asc' }],
      include: {
        floor: {
          include: {
            tower: {
              include: {
                project: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: units,
    });
  } catch (error) {
    console.error('getInventory error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve inventory units',
    });
  }
}

/**
 * Update Unit Status (Available, Reserved, Booked, Sold)
 * PATCH /api/developer/units/:id/status
 */
async function updateUnitStatus(req, res) {
  try {
    const developerId = req.userId;
    const { id } = req.params;
    const { status, price } = req.body;

    const unit = await prisma.unit.findFirst({
      where: {
        id,
        floor: { tower: { project: { developerId } } },
      },
    });

    if (!unit) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Unit not found or does not belong to your project',
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (price !== undefined) updateData.price = parseFloat(price);

    const updated = await prisma.unit.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: `Unit ${updated.unitNumber} status updated to ${updated.status}`,
      data: updated,
    });
  } catch (error) {
    console.error('updateUnitStatus error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to update unit status',
    });
  }
}

/**
 * Log Construction Progress Update
 * POST /api/developer/projects/:projectId/updates
 */
async function createConstructionUpdate(req, res) {
  try {
    const developerId = req.userId;
    const { projectId } = req.params;
    const { title, description, progressPercentage, updateDate, imagesJson } = req.body;

    const project = await prisma.project.findFirst({
      where: { id: projectId, developerId },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: 'Project not found or does not belong to you',
      });
    }

    if (!title || !description || progressPercentage === undefined) {
      return res.status(400).json({
        success: false,
        error: 'ValidationError',
        message: 'Title, description, and progress percentage are required',
      });
    }

    const update = await prisma.constructionUpdate.create({
      data: {
        projectId,
        title: title.trim(),
        description: description.trim(),
        progressPercentage: parseInt(progressPercentage, 10),
        updateDate: updateDate ? new Date(updateDate) : new Date(),
        imagesJson: imagesJson || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Construction progress update logged successfully',
      data: update,
    });
  } catch (error) {
    console.error('createConstructionUpdate error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to log construction update',
    });
  }
}

/**
 * Get Construction Updates for Developer's Projects
 * GET /api/developer/updates
 */
async function getConstructionUpdates(req, res) {
  try {
    const developerId = req.userId;
    const { projectId } = req.query;

    const where = {
      project: {
        developerId,
        ...(projectId && { id: projectId }),
      },
    };

    const updates = await prisma.constructionUpdate.findMany({
      where,
      orderBy: { updateDate: 'desc' },
      include: {
        project: { select: { id: true, name: true, slug: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: updates,
    });
  } catch (error) {
    console.error('getConstructionUpdates error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve construction updates',
    });
  }
}

/**
 * Get Enquiries on Developer's Projects
 * GET /api/developer/enquiries
 */
async function getProjectEnquiries(req, res) {
  try {
    const developerId = req.userId;

    const enquiries = await prisma.enquiry.findMany({
      where: {
        project: { developerId },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        project: { select: { id: true, name: true, slug: true } },
        buyer: { select: { email: true, phone: true, profile: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: enquiries,
    });
  } catch (error) {
    console.error('getProjectEnquiries error:', error);
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Failed to retrieve project enquiries',
    });
  }
}

module.exports = {
  getDashboardSummary,
  getProjects,
  createProject,
  addTower,
  addFloor,
  addUnit,
  getInventory,
  updateUnitStatus,
  createConstructionUpdate,
  getConstructionUpdates,
  getProjectEnquiries,
};
