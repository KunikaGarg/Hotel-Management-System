const express = require('express');
const {
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  cancelBooking,
  checkIn,
  checkOut,
  markAsPaid,
  submitHelpRequest,
  getHelpRequests,
  assignHelpRequest,
  resolveHelpRequest,
  getAssignedHelpRequests,
  createBookingWithGuest,
  extendCheckout,
  autoExtendOverdue,
  migratePaymentFields
} = require('../controllers/bookingControllerDynamoDB');

const router = express.Router();

const { protect, optionalProtect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, getBookings)
  .post(optionalProtect, createBooking);

// Create booking with new guest user
router.route('/create-with-guest')
  .post(protect, authorize('admin', 'manager'), createBookingWithGuest);

// Help request routes
router.route('/help/requests')
  .get(protect, authorize('admin', 'manager'), getHelpRequests);

router.route('/help/assigned')
  .get(protect, authorize('staff'), getAssignedHelpRequests);

router.route('/:id')
  .get(protect, getBooking)
  .put(protect, updateBooking);

router.route('/:id/cancel')
  .put(protect, cancelBooking);

router.route('/:id/checkin')
  .put(protect, authorize('admin', 'manager', 'staff'), checkIn);

router.route('/:id/checkout')
  .put(protect, authorize('admin', 'manager', 'staff'), checkOut);

router.route('/:id/payment/paid')
  .put(protect, authorize('admin', 'manager'), markAsPaid);

// Help request routes for specific booking
router.route('/:id/help')
  .post(protect, submitHelpRequest);

router.route('/:id/help/assign')
  .put(protect, authorize('admin', 'manager'), assignHelpRequest);

router.route('/:id/help/resolve')
  .put(protect, authorize('admin', 'manager', 'staff'), resolveHelpRequest);

// Extend checkout date
router.route('/:id/extend-checkout')
  .put(protect, authorize('admin', 'manager'), extendCheckout);

// Auto-extend overdue bookings
router.route('/auto-extend/overdue')
  .post(protect, authorize('admin', 'manager'), autoExtendOverdue);

// Migrate existing bookings to add payment tracking fields
router.route('/migrate-payment-fields')
  .post(protect, authorize('admin'), migratePaymentFields);

module.exports = router;

// Made with Bob
