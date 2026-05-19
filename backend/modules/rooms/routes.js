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
  getAvailableRooms
} = require('../../../src/controllers/roomControllerDynamoDB');

const router = express.Router();
const { protect, authorize } = require('../../../src/middleware/auth');

router.route('/')
  .get(getRooms)
  .post(protect, authorize('admin', 'manager'), createRoom);

router.get('/available', getAvailableRooms);

router.route('/:id')
  .get(getRoom)
  .put(protect, authorize('admin', 'manager'), updateRoom)
  .delete(protect, authorize('admin', 'manager'), deleteRoom);

module.exports = router;

// Made with Bob
