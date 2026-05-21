const Room = require('../models/RoomDynamoDB');

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public
exports.getRooms = async (req, res, next) => {
  try {
    const filters = {};
    
    // Build filters from query parameters
    if (req.query.roomType) filters.roomType = req.query.roomType;
    if (req.query.status) filters.status = req.query.status;
    if (req.query.floor) filters.floor = parseInt(req.query.floor);
    
    const limit = parseInt(req.query.limit) || 10;
    const lastKey = req.query.lastKey ? JSON.parse(req.query.lastKey) : null;

    const result = await Room.search(filters, limit, lastKey);

    res.status(200).json({
      success: true,
      count: result.items.length,
      data: result.items,
      lastEvaluatedKey: result.lastEvaluatedKey
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public
exports.getRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.status(200).json({
      success: true,
      data: room
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new room
// @route   POST /api/rooms
// @access  Private (Admin/Manager)
exports.createRoom = async (req, res, next) => {
  try {
    // Check if room number already exists
    const existingRoom = await Room.findByRoomNumber(req.body.roomNumber);
    if (existingRoom) {
      return res.status(400).json({
        success: false,
        message: 'Room number already exists'
      });
    }

    const room = new Room(req.body);
    await room.save();

    res.status(201).json({
      success: true,
      data: room
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private (Admin/Manager)
exports.updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // If updating room number, check if it already exists
    if (req.body.roomNumber && req.body.roomNumber !== room.roomNumber) {
      const existingRoom = await Room.findByRoomNumber(req.body.roomNumber);
      if (existingRoom) {
        return res.status(400).json({
          success: false,
          message: 'Room number already exists'
        });
      }
    }

    const updatedRoom = await Room.update(req.params.id, req.body);

    res.status(200).json({
      success: true,
      data: updatedRoom
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private (Admin/Manager)
exports.deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    await Room.delete(req.params.id);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get available rooms
// @route   GET /api/rooms/available
// @access  Public
exports.getAvailableRooms = async (req, res, next) => {
  try {
    const rooms = await Room.findByStatus('available');

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Check room availability for specific dates
// @route   GET /api/rooms/check-availability
// @access  Public
exports.checkAvailability = async (req, res, next) => {
  try {
    const { checkInDate, checkOutDate, roomType } = req.query;
    const Booking = require('../models/BookingDynamoDB');
    
    // Get all rooms
    let rooms = await Room.findAll();
    
    // Filter by room type if provided
    if (roomType) {
      rooms = rooms.filter(room => room.roomType.toLowerCase() === roomType.toLowerCase());
    }
    
    // If no dates provided, return current status
    if (!checkInDate || !checkOutDate) {
      return res.status(200).json({
        success: true,
        count: rooms.length,
        data: rooms.map(room => ({
          ...room,
          availableForDates: null
        }))
      });
    }
    
    // Check availability for each room
    const roomsWithAvailability = await Promise.all(
      rooms.map(async (room) => {
        const hasOverlap = await Booking.checkOverlap(
          room.id,
          checkInDate,
          checkOutDate
        );
        
        return {
          ...room,
          availableForDates: !hasOverlap,
          requestedCheckIn: checkInDate,
          requestedCheckOut: checkOutDate
        };
      })
    );
    
    res.status(200).json({
      success: true,
      count: roomsWithAvailability.length,
      data: roomsWithAvailability,
      filters: {
        checkInDate,
        checkOutDate,
        roomType: roomType || 'all'
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get reserved dates for a specific room
// @route   GET /api/rooms/:id/reserved-dates
// @access  Public
exports.getReservedDates = async (req, res, next) => {
  try {
    const Booking = require('../models/BookingDynamoDB');
    const roomId = req.params.id;
    
    // Get all bookings for this room
    const allBookings = await Booking.findAll();
    const roomBookings = allBookings.filter(
      booking => booking.roomId === roomId &&
      ['pending', 'confirmed', 'checked-in'].includes(booking.status)
    );
    
    // Extract date ranges
    const reservedRanges = roomBookings.map(booking => ({
      checkInDate: booking.checkInDate,
      checkOutDate: booking.checkOutDate,
      status: booking.status
    }));
    
    res.status(200).json({
      success: true,
      data: reservedRanges
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Made with Bob
