const express = require('express');
const {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
  getAvailableRooms
} = require('../controllers/roomControllerDynamoDB');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getRooms)
  .post(protect, authorize('admin', 'manager'), createRoom);

router.route('/available')
  .get(getAvailableRooms);

router.route('/:id')
  .get(getRoom)
  .put(protect, authorize('admin', 'manager'), updateRoom)
  .delete(protect, authorize('admin', 'manager'), deleteRoom);

module.exports = router;

// Made with Bob
