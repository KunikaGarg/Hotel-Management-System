const Booking = require('../models/BookingDynamoDB');
const Room = require('../models/RoomDynamoDB');
const User = require('../models/UserDynamoDB');

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private (Admin/Manager/Staff)
exports.getBookings = async (req, res, next) => {
  try {
    let bookings;

    // If user is not admin/manager, only show their bookings
    if (req.user.role === 'guest') {
      bookings = await Booking.findByUserId(req.user.id);
    } else {
      bookings = await Booking.findAll();
    }

    // Populate user and room details
    const populatedBookings = await Promise.all(
      bookings.map(async (booking) => {
        const user = await User.findById(booking.userId);
        const room = await Room.findById(booking.roomId);
        return {
          ...booking,
          user: user ? { id: user.id, name: user.name, email: user.email } : null,
          room: room ? { id: room.id, roomNumber: room.roomNumber, roomType: room.roomType, price: room.price } : null
        };
      })
    );

    res.status(200).json({
      success: true,
      count: populatedBookings.length,
      data: populatedBookings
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
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Make sure user is booking owner or admin/manager/staff
    if (booking.userId !== req.user.id && !['admin', 'manager', 'staff'].includes(req.user.role)) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this booking'
      });
    }

    // Populate user and room details
    const user = await User.findById(booking.userId);
    const room = await Room.findById(booking.roomId);

    const populatedBooking = {
      ...booking,
      user: user ? { id: user.id, name: user.name, email: user.email, phone: user.phone } : null,
      room: room ? { id: room.id, roomNumber: room.roomNumber, roomType: room.roomType, price: room.price, amenities: room.amenities } : null
    };

    res.status(200).json({
      success: true,
      data: populatedBooking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const resolveBookingUser = async (req) => {
  if (req.user) {
    return req.user;
  }

  const guestDetails = req.body.guestDetails || {};
  const email = (guestDetails.email || '').trim().toLowerCase();
  const name = (guestDetails.name || '').trim();
  const phone = (guestDetails.phone || '').trim();
  const gender = req.body.gender;
  const proofDetail = req.body.proofDetail;
  const password = req.body.password;

  if (!name || !email || !phone) {
    throw new Error('Guest name, email and phone are required');
  }

  if (!gender) {
    throw new Error('Gender is required');
  }

  if (!proofDetail) {
    throw new Error('Proof detail is required');
  }

  if (!password || password.length < 6) {
    throw new Error('Password with minimum 6 characters is required for direct booking');
  }

  const existingUser = await User.findByEmail(email);

  if (existingUser) {
    const isMatch = await existingUser.matchPassword(password);

    if (!isMatch) {
      throw new Error('Account already exists for this email. Please use the correct password or login first.');
    }

    return existingUser;
  }

  const user = new User({
    name,
    email,
    password,
    role: 'guest',
    phone,
    gender,
    proofDetail
  });

  await user.save();
  return user;
};

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Public/Private
exports.createBooking = async (req, res, next) => {
  try {
    const bookingUser = await resolveBookingUser(req);
    req.body.userId = bookingUser.id;

    // Check if room exists and is available
    const room = await Room.findById(req.body.roomId);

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
    const hasOverlap = await Booking.checkOverlap(
      req.body.roomId,
      req.body.checkInDate,
      req.body.checkOutDate
    );

    if (hasOverlap) {
      return res.status(400).json({
        success: false,
        message: 'Room is already booked for the selected dates'
      });
    }

    // Calculate total price
    const checkInDate = new Date(req.body.checkInDate);
    const checkOutDate = new Date(req.body.checkOutDate);
    const days = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    req.body.totalPrice = days * room.price;

    const booking = new Booking(req.body);
    await booking.save();

    // Update room status to reserved
    await Room.update(room.id, { status: 'reserved' });

    res.status(201).json({
      success: true,
      data: booking,
      user: {
        id: bookingUser.id,
        name: bookingUser.name,
        email: bookingUser.email,
        role: bookingUser.role,
        phone: bookingUser.phone,
        gender: bookingUser.gender,
        proofDetail: bookingUser.proofDetail
      },
      accountCreated: !req.user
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
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Make sure user is booking owner or admin/manager/staff
    if (booking.userId !== req.user.id && !['admin', 'manager', 'staff'].includes(req.user.role)) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this booking'
      });
    }

    // If updating dates, check for overlaps
    if (req.body.checkInDate || req.body.checkOutDate) {
      const checkInDate = req.body.checkInDate || booking.checkInDate;
      const checkOutDate = req.body.checkOutDate || booking.checkOutDate;
      
      const hasOverlap = await Booking.checkOverlap(
        booking.roomId,
        checkInDate,
        checkOutDate,
        booking.id
      );

      if (hasOverlap) {
        return res.status(400).json({
          success: false,
          message: 'Room is already booked for the selected dates'
        });
      }
    }

    const updatedBooking = await Booking.update(req.params.id, req.body);

    res.status(200).json({
      success: true,
      data: updatedBooking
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
    if (booking.userId !== req.user.id && !['admin', 'manager'].includes(req.user.role)) {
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

    const updatedBooking = await Booking.update(req.params.id, { status: 'cancelled' });

    // Update room status back to available
    const room = await Room.findById(booking.roomId);
    if (room && room.status === 'reserved') {
      await Room.update(room.id, { status: 'available' });
    }

    res.status(200).json({
      success: true,
      data: updatedBooking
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

    if (booking.status !== 'confirmed' && booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Booking must be confirmed or pending before check-in'
      });
    }

    const updatedBooking = await Booking.update(req.params.id, { status: 'checked-in' });

    // Update room status to occupied
    const room = await Room.findById(booking.roomId);
    if (room) {
      await Room.update(room.id, { status: 'occupied' });
    }

    res.status(200).json({
      success: true,
      data: updatedBooking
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

    const updatedBooking = await Booking.update(req.params.id, { status: 'checked-out' });

    // Update room status to available
    const room = await Room.findById(booking.roomId);
    if (room) {
      await Room.update(room.id, { status: 'available' });
    }

    res.status(200).json({
      success: true,
      data: updatedBooking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }

// @desc    Mark payment as paid
// @route   PUT /api/bookings/:id/payment/paid
// @access  Private (Admin/Manager)
exports.markAsPaid = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const updatedBooking = await Booking.update(req.params.id, { 
      paymentStatus: 'paid',
      paidAt: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'Payment marked as paid successfully',
      data: updatedBooking
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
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
    if (booking.userId !== req.user.id) {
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

    const helpRequest = {
      description: req.body.description,
      status: 'pending',
      requestedAt: new Date().toISOString()
    };

    const updatedBooking = await Booking.update(req.params.id, { helpRequest });

    res.status(200).json({
      success: true,
      message: 'Help request submitted successfully',
      data: updatedBooking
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
    const allBookings = await Booking.findAll();
    
    // Filter bookings with pending or assigned help requests
    const helpRequests = allBookings.filter(booking =>
      booking.helpRequest && ['pending', 'assigned'].includes(booking.helpRequest.status)
    );

    // Populate user and room details
    const populatedRequests = await Promise.all(
      helpRequests.map(async (booking) => {
        const user = await User.findById(booking.userId);
        const room = await Room.findById(booking.roomId);
        
        let assignedTo = null;
        if (booking.helpRequest.assignedTo) {
          assignedTo = await User.findById(booking.helpRequest.assignedTo);
        }

        return {
          ...booking,
          user: user ? { id: user.id, name: user.name, email: user.email, phone: user.phone } : null,
          room: room ? { id: room.id, roomNumber: room.roomNumber, roomType: room.roomType } : null,
          helpRequest: {
            ...booking.helpRequest,
            assignedTo: assignedTo ? { id: assignedTo.id, name: assignedTo.name, email: assignedTo.email, role: assignedTo.role } : null
          }
        };
      })
    );

    res.status(200).json({
      success: true,
      count: populatedRequests.length,
      data: populatedRequests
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

    const helpRequest = {
      ...booking.helpRequest,
      status: 'assigned',
      assignedTo: req.body.staffId,
      managerNotes: req.body.notes || ''
    };

    const updatedBooking = await Booking.update(req.params.id, { helpRequest });

    // Populate details for response
    const user = await User.findById(updatedBooking.userId);
    const room = await Room.findById(updatedBooking.roomId);
    const assignedTo = await User.findById(req.body.staffId);

    const populatedBooking = {
      ...updatedBooking,
      user: user ? { id: user.id, name: user.name, email: user.email, phone: user.phone } : null,
      room: room ? { id: room.id, roomNumber: room.roomNumber, roomType: room.roomType } : null,
      helpRequest: {
        ...updatedBooking.helpRequest,
        assignedTo: assignedTo ? { id: assignedTo.id, name: assignedTo.name, email: assignedTo.email, role: assignedTo.role } : null
      }
    };

    res.status(200).json({
      success: true,
      message: 'Help request assigned successfully',
      data: populatedBooking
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
        booking.helpRequest.assignedTo !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to resolve this help request'
      });
    }

    const helpRequest = {
      ...booking.helpRequest,
      status: 'resolved',
      resolvedAt: new Date().toISOString(),
      resolvedBy: req.user.id
    };

    const updatedBooking = await Booking.update(req.params.id, { helpRequest });

    // Populate details for response
    const user = await User.findById(updatedBooking.userId);
    const room = await Room.findById(updatedBooking.roomId);
    const resolvedBy = await User.findById(req.user.id);
    
    let assignedTo = null;
    if (updatedBooking.helpRequest.assignedTo) {
      assignedTo = await User.findById(updatedBooking.helpRequest.assignedTo);
    }

    const populatedBooking = {
      ...updatedBooking,
      user: user ? { id: user.id, name: user.name, email: user.email, phone: user.phone } : null,
      room: room ? { id: room.id, roomNumber: room.roomNumber, roomType: room.roomType } : null,
      helpRequest: {
        ...updatedBooking.helpRequest,
        assignedTo: assignedTo ? { id: assignedTo.id, name: assignedTo.name, email: assignedTo.email, role: assignedTo.role } : null,
        resolvedBy: resolvedBy ? { id: resolvedBy.id, name: resolvedBy.name, email: resolvedBy.email, role: resolvedBy.role } : null
      }
    };

    res.status(200).json({
      success: true,
      message: 'Help request marked as resolved',
      data: populatedBooking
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
    const allBookings = await Booking.findAll();
    
    // Filter bookings assigned to this staff member
    const assignedRequests = allBookings.filter(booking =>
      booking.helpRequest &&
      booking.helpRequest.assignedTo === req.user.id &&
      booking.helpRequest.status === 'assigned'
    );

    // Populate user and room details
    const populatedRequests = await Promise.all(
      assignedRequests.map(async (booking) => {
        const user = await User.findById(booking.userId);
        const room = await Room.findById(booking.roomId);

        return {
          ...booking,
          user: user ? { id: user.id, name: user.name, email: user.email, phone: user.phone } : null,
          room: room ? { id: room.id, roomNumber: room.roomNumber, roomType: room.roomType } : null
        };
      })
    );

    res.status(200).json({
      success: true,
      count: populatedRequests.length,
      data: populatedRequests
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Made with Bob
