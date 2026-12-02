const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate, requireApproved } = require('../middlewares/auth.middleware');
const { requireRoles } = require('../middlewares/rbac.middleware');
const { ROLES } = require('../config/roles');

// All booking routes require authentication and account approval
router.use(authenticate, requireApproved);

// Bookings endpoints
router.post('/', bookingController.createBooking);
router.get('/', bookingController.getBookings);
router.get('/:id', bookingController.getBookingById);
router.patch('/:id/status', requireRoles(ROLES.SUPER_ADMIN, ROLES.DEVELOPER, ROLES.SELLER), bookingController.updateBookingStatus);
router.post('/:id/installments/:installmentId/pay', bookingController.recordInstallmentPayment);

module.exports = router;
