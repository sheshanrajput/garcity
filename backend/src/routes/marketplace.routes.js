const express = require('express');
const router = express.Router();
const marketplaceController = require('../controllers/marketplace.controller');

// Public Marketplace Endpoints
router.get('/search', marketplaceController.searchProperties);
router.get('/featured', marketplaceController.getFeaturedProperties);
router.get('/property/:slug', marketplaceController.getPropertyBySlug);
router.get('/similar/:id', marketplaceController.getSimilarProperties);

module.exports = router;
