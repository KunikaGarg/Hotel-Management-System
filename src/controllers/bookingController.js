const Booking = require('../models/Booking');
const Room = require('../models/Room');

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private (Admin/Manager/Staff)
exports.getBookings = async (req, res, next) => {
  try {
    let query;

    // If user is not admin/manager, only show their bookings
    if (req.user.role === 'guest') {
      query = Booking.find({ user: req.user.id });
    } else {
      query = Booking.find();
    }

    const bookings = await query.populate('user', 'name email').populate('room', 'roomNumber roomType price');

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('room', 'roomNumber roomType price amenities');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Make sure user is booking owner or admin/manager/staff
    if (booking.user._id.toString() !== req.user.id && !['admin', 'manager', 'staff'].includes(req.user.role)) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.user = req.user.id;

    // Check if room exists and is available
    const room = await Room.findById(req.body.room);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (room.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Room is not available'
      });
    }

    // Check for overlapping bookings
    const checkInDate = new Date(req.body.checkInDate);
    const checkOutDate = new Date(req.body.checkOutDate);

    const overlappingBooking = await Booking.findOne({
      room: req.body.room,
      status: { $in: ['pending', 'confirmed', 'checked-in'] },
      $or: [
        {
          checkInDate: { $lte: checkInDate },
          checkOutDate: { $gt: checkInDate }
        },
        {
          checkInDate: { $lt: checkOutDate },
          checkOutDate: { $gte: checkOutDate }
        },
        {
          checkInDate: { $gte: checkInDate },
          checkOutDate: { $lte: checkOutDate }
        }
      ]
    });

    if (overlappingBooking) {
      return res.status(400).json({
        success: false,
        message: 'Room is already booked for the selected dates'
      });
    }

    // Calculate total price
    const days = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    req.body.totalPrice = days * room.price;

    const booking = await Booking.create(req.body);

    // Update room status to reserved
    room.status = 'reserved';
    await room.save();

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update booking
// @route   PUT /api/bookings/:id
// @access  Private
exports.updateBooking = async (req, res, next) => {
  try {
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Make sure user is booking owner or admin/manager/staff
    if (booking.user.toString() !== req.user.id && !['admin', 'manager', 'staff'].includes(req.user.role)) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this booking'
      });
    }

    booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Make sure user is booking owner or admin/manager
    if (booking.user.toString() !== req.user.id && !['admin', 'manager'].includes(req.user.role)) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (booking.status === 'checked-in' || booking.status === 'checked-out') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel booking that is checked-in or checked-out'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Update room status back to available
    const room = await Room.findById(booking.room);
    if (room && room.status === 'reserved') {
      room.status = 'available';
      await room.save();
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Check-in booking
// @route   PUT /api/bookings/:id/checkin
// @access  Private (Staff/Manager/Admin)
exports.checkIn = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Booking must be confirmed before check-in'
      });
    }

    booking.status = 'checked-in';
    await booking.save();

    // Update room status to occupied
    const room = await Room.findById(booking.room);
    if (room) {
      room.status = 'occupied';
      await room.save();
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Check-out booking
// @route   PUT /api/bookings/:id/checkout
// @access  Private (Staff/Manager/Admin)
exports.checkOut = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'checked-in') {
      return res.status(400).json({
        success: false,
        message: 'Booking must be checked-in before check-out'
      });
    }

    booking.status = 'checked-out';
    await booking.save();

    // Update room status to available
    const room = await Room.findById(booking.room);
    if (room) {
      room.status = 'available';
      await room.save();
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Submit help request for booking
// @route   POST /api/bookings/:id/help
// @access  Private
exports.submitHelpRequest = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Make sure user is booking owner
    if (booking.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to request help for this booking'
      });
    }

    // Check if booking is active
    if (!['confirmed', 'checked-in'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Can only request help for confirmed or checked-in bookings'
      });
    }

    booking.helpRequest = {
      description: req.body.description,
      status: 'pending',
      requestedAt: Date.now()
    };

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Help request submitted successfully',
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all help requests
// @route   GET /api/bookings/help/requests
// @access  Private (Manager/Admin)
exports.getHelpRequests = async (req, res, next) => {
  try {
    const query = {
      'helpRequest.status': { $in: ['pending', 'assigned'] }
    };

    const helpRequests = await Booking.find(query)
      .populate('user', 'name email phone')
      .populate('room', 'roomNumber roomType')
      .populate('helpRequest.assignedTo', 'name email role')
      .sort({ 'helpRequest.requestedAt': -1 });

    res.status(200).json({
      success: true,
      count: helpRequests.length,
      data: helpRequests
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Assign help request to staff
// @route   PUT /api/bookings/:id/help/assign
// @access  Private (Manager/Admin)
exports.assignHelpRequest = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (!booking.helpRequest || booking.helpRequest.status === 'none') {
      return res.status(400).json({
        success: false,
        message: 'No help request found for this booking'
      });
    }

    booking.helpRequest.status = 'assigned';
    booking.helpRequest.assignedTo = req.body.staffId;
    booking.helpRequest.managerNotes = req.body.notes || '';

    await booking.save();

    const updatedBooking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('room', 'roomNumber roomType')
      .populate('helpRequest.assignedTo', 'name email role');

    res.status(200).json({
      success: true,
      message: 'Help request assigned successfully',
      data: updatedBooking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Mark help request as resolved
// @route   PUT /api/bookings/:id/help/resolve
// @access  Private (Manager/Admin/Staff)
exports.resolveHelpRequest = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (!booking.helpRequest || booking.helpRequest.status === 'none') {
      return res.status(400).json({
        success: false,
        message: 'No help request found for this booking'
      });
    }

    // If staff, make sure they are assigned to this request
    if (req.user.role === 'staff' &&
        booking.helpRequest.assignedTo.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to resolve this help request'
      });
    }

    booking.helpRequest.status = 'resolved';
    booking.helpRequest.resolvedAt = Date.now();
    booking.helpRequest.resolvedBy = req.user.id;

    await booking.save();

    const updatedBooking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('room', 'roomNumber roomType')
      .populate('helpRequest.assignedTo', 'name email role')
      .populate('helpRequest.resolvedBy', 'name email role');

    res.status(200).json({
      success: true,
      message: 'Help request marked as resolved',
      data: updatedBooking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get staff assigned help requests
// @route   GET /api/bookings/help/assigned
// @access  Private (Staff)
exports.getAssignedHelpRequests = async (req, res, next) => {
  try {
    const helpRequests = await Booking.find({
      'helpRequest.assignedTo': req.user.id,
      'helpRequest.status': 'assigned'
    })
      .populate('user', 'name email phone')
      .populate('room', 'roomNumber roomType')
      .sort({ 'helpRequest.requestedAt': -1 });

    res.status(200).json({
      success: true,
      count: helpRequests.length,
      data: helpRequests
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Made with Bob
