/**
 * Room Module Routes
 * Organized as a separate module but runs in the same server
 */

const express = require('express');
const {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
  getAvailableRooms,
  checkAvailability,
  getReservedDates
} = require('../../../src/controllers/roomControllerDynamoDB');

const router = express.Router();
const { protect, authorize } = require('../../../src/middleware/auth');

router.route('/')
  .get(getRooms)
  .post(protect, authorize('admin', 'manager'), createRoom);

router.get('/available', getAvailableRooms);
router.get('/check-availability', checkAvailability);

router.route('/:id')
  .get(getRoom)
  .put(protect, authorize('admin', 'manager'), updateRoom)
  .delete(protect, authorize('admin', 'manager'), deleteRoom);

router.get('/:id/reserved-dates', getReservedDates);

module.exports = router;

// Made with Bob
