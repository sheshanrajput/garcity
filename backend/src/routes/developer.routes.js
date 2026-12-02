const express = require('express');
const router = express.Router();
const developerController = require('../controllers/developer.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All developer routes require authentication, approval, and DEVELOPER or SUPER_ADMIN role
router.use(authenticate, requireApproved, requireRoles(ROLES.DEVELOPER, ROLES.SUPER_ADMIN));

// Overview & Dashboard
router.get('/dashboard-summary', developerController.getDashboardSummary);

// Projects management
router.get('/projects', developerController.getProjects);
router.post('/projects', developerController.createProject);

// Hierarchy: Tower -> Floor -> Unit
router.post('/projects/:projectId/towers', developerController.addTower);
router.post('/towers/:towerId/floors', developerController.addFloor);
router.post('/floors/:floorId/units', developerController.addUnit);

// Inventory
router.get('/inventory', developerController.getInventory);
router.patch('/units/:id/status', developerController.updateUnitStatus);

// Construction Updates
router.get('/updates', developerController.getConstructionUpdates);
router.post('/projects/:projectId/updates', developerController.createConstructionUpdate);

// Project Enquiries
router.get('/enquiries', developerController.getProjectEnquiries);

module.exports = router;
