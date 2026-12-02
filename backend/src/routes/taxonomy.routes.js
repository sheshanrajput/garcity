const express = require('express');
const router = express.Router();
const taxonomyController = require('../controllers/taxonomy.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { requireSuperAdmin } = require('../middlewares/rbac.middleware');

// Public Metadata Endpoints
router.get('/all', taxonomyController.getAllTaxonomies);
router.get('/categories', taxonomyController.listCategories);
router.get('/locations', taxonomyController.listLocations);

// Super Admin Configuration Endpoints
router.post('/categories', authenticate, requireSuperAdmin, taxonomyController.createCategory);
router.patch('/categories/:id', authenticate, requireSuperAdmin, taxonomyController.updateCategory);
router.post('/locations', authenticate, requireSuperAdmin, taxonomyController.createLocation);
router.post('/amenities', authenticate, requireSuperAdmin, taxonomyController.createAmenity);

module.exports = router;
