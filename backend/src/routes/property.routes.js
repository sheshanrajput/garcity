const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/property.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles, requireSuperAdmin } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// Super Admin Approval Endpoints
router.get('/admin/pending', authenticate, requireSuperAdmin, propertyController.getPendingProperties);
router.post('/admin/:id/approve', authenticate, requireSuperAdmin, propertyController.approveProperty);
router.post('/admin/:id/reject', authenticate, requireSuperAdmin, propertyController.rejectProperty);

// Seller & Broker Listing Endpoints
router.post(
  '/',
  authenticate,
  requireApproved,
  requireRoles(ROLES.SELLER, ROLES.BROKER, ROLES.SUPER_ADMIN),
  propertyController.createProperty
);

router.get(
  '/my-listings',
  authenticate,
  requireApproved,
  requireRoles(ROLES.SELLER, ROLES.BROKER, ROLES.SUPER_ADMIN),
  propertyController.getMyListings
);

router.patch(
  '/:id/availability',
  authenticate,
  requireApproved,
  propertyController.toggleAvailability
);

// Public / Single Property inspection
router.get('/:id', propertyController.getPropertyById);

module.exports = router;
