/**
 * Booking Module Routes
 * Organized as a separate module but runs in the same server
 */

const express = require('express');
const {
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  deleteBooking,
  cancelBooking,
  checkInBooking,
  checkOutBooking
} = require('../../../src/controllers/bookingControllerDynamoDB');

const router = express.Router();
const { protect, authorize } = require('../../../src/middleware/auth');

router.route('/')
  .get(protect, getBookings)
  .post(protect, createBooking);

router.route('/:id')
  .get(protect, getBooking)
  .put(protect, updateBooking)
  .delete(protect, authorize('admin', 'manager'), deleteBooking);

router.put('/:id/cancel', protect, cancelBooking);
router.put('/:id/checkin', protect, authorize('staff', 'manager', 'admin'), checkInBooking);
router.put('/:id/checkout', protect, authorize('staff', 'manager', 'admin'), checkOutBooking);

module.exports = router;

// Made with Bob
