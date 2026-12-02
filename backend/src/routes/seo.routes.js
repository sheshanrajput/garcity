const express = require('express');
const router = express.Router();
const seoController = require('../controllers/seo.controller');

// Public search engine endpoints
router.get('/sitemap', seoController.getSitemapData);
router.get('/schema/:slug', seoController.getPropertySchemaJSONLD);
router.get('/opengraph', seoController.getOpenGraphMeta);

module.exports = router;
