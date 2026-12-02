const express = require('express');
const router = express.Router();
const advancedController = require('../controllers/advanced.controller');
const { authenticate } = require('../middlewares/auth.middleware');

function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  return authenticate(req, res, next);
}

// 1. Calculations
router.post('/calculate-stamp-duty', advancedController.calculateStampDuty);
router.post('/calculate-emi', advancedController.calculateEMI);

// 2. Multi-Property Comparison
router.get('/compare', optionalAuthenticate, advancedController.compareProperties);
router.post('/compare/add', authenticate, advancedController.addToComparison);
router.delete('/compare/remove/:propertyId', authenticate, advancedController.removeFromComparison);

module.exports = router;
