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

    // Populate user, room, and assigned staff details
    const populatedBookings = await Promise.all(
      bookings.map(async (booking) => {
        const user = await User.findById(booking.userId);
        const room = await Room.findById(booking.roomId);
        
        // Populate assigned staff for single help request (backward compatibility)
        let helpRequest = booking.helpRequest;
        if (helpRequest && helpRequest.assignedTo) {
          const assignedStaff = await User.findById(helpRequest.assignedTo);
          helpRequest = {
            ...helpRequest,
            assignedStaff: assignedStaff ? {
              id: assignedStaff.id,
              name: assignedStaff.name,
              email: assignedStaff.email,
              phone: assignedStaff.phone,
              role: assignedStaff.role
            } : null
          };
        }
        
        // Populate assigned staff for all help requests in array
        let helpRequests = booking.helpRequests || [];
        if (helpRequests.length > 0) {
          helpRequests = await Promise.all(
            helpRequests.map(async (request) => {
              if (request.assignedTo) {
                const assignedStaff = await User.findById(request.assignedTo);
                return {
                  ...request,
                  assignedStaff: assignedStaff ? {
                    id: assignedStaff.id,
                    name: assignedStaff.name,
                    email: assignedStaff.email,
                    phone: assignedStaff.phone,
                    role: assignedStaff.role
                  } : null
                };
              }
              return request;
            })
          );
        }
        
        return {
          ...booking,
          user: user ? { id: user.id, name: user.name, email: user.email } : null,
          room: room ? { id: room.id, roomNumber: room.roomNumber, roomType: room.roomType, price: room.price } : null,
          helpRequest: helpRequest,
          helpRequests: helpRequests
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
    req.body.originalPrice = days * room.price;
    req.body.originalCheckOutDate = req.body.checkOutDate;
    req.body.paidAmount = 0;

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

    // Store roomId before updating booking
    const roomId = booking.roomId;

    // Update booking status to checked-out and mark payment as paid
    const updatedBooking = await Booking.update(req.params.id, {
      status: 'checked-out',
      paymentStatus: 'paid',
      paidAmount: booking.totalPrice // Set paid amount to total price
    });

    // Update room status to cleaning instead of available
    const room = await Room.findById(roomId);
    if (room) {
      await Room.update(room.id, { status: 'cleaning' });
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
      paidAmount: booking.totalPrice,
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

    // Get existing help requests or initialize empty array
    const helpRequests = booking.helpRequests || [];
    
    console.log('=== SUBMIT HELP REQUEST DEBUG ===');
    console.log('Booking ID:', req.params.id);
    console.log('Existing helpRequests:', JSON.stringify(helpRequests, null, 2));
    console.log('Number of existing requests:', helpRequests.length);
    
    // Create new help request with unique ID
    const newHelpRequest = {
      id: Date.now().toString(), // Simple unique ID based on timestamp
      description: req.body.description,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      assignedTo: null,
      assignedStaff: null
    };
    
    console.log('New help request:', JSON.stringify(newHelpRequest, null, 2));
    
    // Add new request to the array
    helpRequests.push(newHelpRequest);
    
    console.log('Updated helpRequests array:', JSON.stringify(helpRequests, null, 2));
    console.log('Total requests after push:', helpRequests.length);

    const updatedBooking = await Booking.update(req.params.id, {
      helpRequests: helpRequests,
      // Keep old helpRequest for backward compatibility
      helpRequest: newHelpRequest
    });
    
    console.log('Updated booking helpRequests:', JSON.stringify(updatedBooking.helpRequests, null, 2));
    console.log('=== END DEBUG ===');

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

// @desc    Create booking with new guest user
// @route   POST /api/bookings/create-with-guest
// @access  Private (Manager/Admin)
exports.createBookingWithGuest = async (req, res, next) => {
  try {
    console.log('📝 Creating booking with guest - Request body:', req.body);
    
    const {
      roomId,
      guestName,
      guestEmail,
      guestPhone,
      guestAadhaar,
      checkInDate,
      checkOutDate,
      numberOfGuests
    } = req.body;

    // Validate required fields
    if (!roomId || !guestName || !guestEmail || !guestPhone || !guestAadhaar || !checkInDate || !checkOutDate) {
      console.error('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: roomId, guestName, guestEmail, guestPhone, guestAadhaar, checkInDate, checkOutDate'
      });
    }

    console.log(`🔍 Looking for room: ${roomId}`);
    // Check if room exists and is available
    const room = await Room.findById(roomId);
    if (!room) {
      console.error(`❌ Room not found: ${roomId}`);
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }
    console.log(`✅ Room found: ${room.roomNumber}`);

    console.log(`🔍 Checking if user exists: ${guestEmail}`);
    // Check if user already exists
    let user = await User.findByEmail(guestEmail);
    let generatedPassword = null;
    
    if (!user) {
      console.log('👤 Creating new user account...');
      // Use guest name as password
      generatedPassword = guestName;
      console.log('🔐 Password set to guest name');
      
      // Create new user account
      user = new User({
        name: guestName,
        email: guestEmail,
        password: generatedPassword, // Will be hashed by the model
        role: 'guest',
        phone: guestPhone,
        proofDetail: guestAadhaar
      });
      
      await user.save();
      console.log(`✅ Created new user account for: ${guestEmail}`);
    } else {
      console.log(`ℹ️  User already exists: ${guestEmail}`);
    }

    console.log('📅 Creating booking...');
    // Create booking
    const booking = new Booking({
      userId: user.id,
      roomId: roomId,
      checkInDate: checkInDate,
      checkOutDate: checkOutDate,
      numberOfGuests: numberOfGuests || 1,
      status: 'confirmed',
      paymentStatus: 'pending',
      guestDetails: {
        name: guestName,
        email: guestEmail,
        phone: guestPhone
      }
    });

    // Calculate total price
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    booking.totalPrice = room.price * nights;
    console.log(`💰 Total price calculated: ${booking.totalPrice} (${nights} nights)`);

    await booking.save();
    console.log('✅ Booking saved');

    console.log('🏠 Updating room status to reserved...');
    // Update room status to reserved
    await Room.update(roomId, { status: 'reserved' });
    console.log('✅ Room status updated');

    // Populate response
    const populatedBooking = {
      ...booking,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
      room: { id: room.id, roomNumber: room.roomNumber, roomType: room.roomType, price: room.price }
    };

    console.log('✅ Booking creation complete!');
    res.status(201).json({
      success: true,
      message: generatedPassword
        ? 'Booking created successfully. Password generated for guest account.'
        : 'Booking created for existing user',
      data: populatedBooking,
      generatedPassword: generatedPassword,
      newUserCreated: !!generatedPassword
    });
  } catch (error) {
    console.error('❌ Error creating booking with guest:', error);
    console.error('Error stack:', error.stack);
    res.status(400).json({
      success: false,
      message: `Failed to create booking: ${error.message}`
    });
  }
};


// @desc    Extend checkout date and update price
// @route   PUT /api/bookings/:id/extend-checkout
// @access  Private (Manager/Admin)
exports.extendCheckout = async (req, res, next) => {
  try {
    const { newCheckOutDate } = req.body;
    
    console.log('=== EXTEND CHECKOUT REQUEST ===');
    console.log('Booking ID:', req.params.id);
    console.log('New checkout date requested:', newCheckOutDate);
    
    if (!newCheckOutDate) {
      return res.status(400).json({
        success: false,
        message: 'New checkout date is required'
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      console.log('❌ Booking not found');
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    console.log('✅ Booking found:', {
      id: booking.id,
      roomId: booking.roomId,
      status: booking.status,
      currentCheckIn: booking.checkInDate,
      currentCheckOut: booking.checkOutDate
    });

    if (booking.status !== 'checked-in' && booking.status !== 'confirmed') {
      console.log('❌ Invalid booking status:', booking.status);
      return res.status(400).json({
        success: false,
        message: 'Can only extend checkout for confirmed or checked-in bookings'
      });
    }

    // Validate new checkout date is after current checkout date
    const currentCheckOut = new Date(booking.checkOutDate);
    const newCheckOut = new Date(newCheckOutDate);
    
    console.log('Date comparison:', {
      currentCheckOut: currentCheckOut.toISOString(),
      newCheckOut: newCheckOut.toISOString(),
      isAfter: newCheckOut > currentCheckOut
    });
    
    if (newCheckOut <= currentCheckOut) {
      console.log('❌ New checkout date is not after current checkout date');
      return res.status(400).json({
        success: false,
        message: 'New checkout date must be after the current checkout date'
      });
    }

    // Check for future bookings in the same room
    console.log('🔍 Checking for conflicting bookings...');
    const allBookings = await Booking.findAll();
    console.log('Total bookings in system:', allBookings.length);
    
    // Filter for potential conflicts
    // IMPORTANT: Only check bookings that:
    // 1. Are for the same room
    // 2. Are not the current booking
    // 3. Have active status (confirmed, pending, or checked-in)
    // 4. Check in on or after the new checkout date
    const sameRoomBookings = allBookings.filter(b =>
      b.roomId === booking.roomId && b.id !== booking.id
    );
    console.log('Same room bookings (excluding current):', sameRoomBookings.length);
    
    const activeBookings = sameRoomBookings.filter(b =>
      b.status === 'confirmed' || b.status === 'pending' || b.status === 'checked-in'
    );
    console.log('Active bookings in same room:', activeBookings.length);
    
    const potentialConflicts = activeBookings.filter(b => {
      const otherCheckIn = new Date(b.checkInDate);
      const otherCheckOut = new Date(b.checkOutDate);
      
      // Only consider bookings that check in on or after the new checkout date
      // This allows same-day turnover (checkout at 11 AM, check-in at 2 PM)
      const checksInAfterNewCheckout = otherCheckIn >= newCheckOut;
      
      console.log(`  Booking ${b.id.substring(0, 8)}:`, {
        checkIn: b.checkInDate,
        checkOut: b.checkOutDate,
        status: b.status,
        checksInAfterNewCheckout
      });
      
      return checksInAfterNewCheckout;
    });

    console.log('Potential conflicts after filtering:', potentialConflicts.length);

    // Check if new checkout would conflict with any future booking
    // Allow checkout on same day as next check-in (same-day turnover)
    const futureBooking = potentialConflicts.find(b => {
      const futureCheckInDate = new Date(b.checkInDate);
      const newCheckOutDateObj = new Date(newCheckOut);
      
      // Only conflict if new checkout is AFTER the future check-in
      // Same day is allowed (checkout 11 AM, check-in 2 PM)
      const wouldConflict = newCheckOutDateObj > futureCheckInDate;
      
      console.log(`  Checking conflict with ${b.id.substring(0, 8)}:`, {
        futureCheckIn: futureCheckInDate.toISOString().split('T')[0],
        newCheckOut: newCheckOutDateObj.toISOString().split('T')[0],
        wouldConflict
      });
      
      return wouldConflict;
    });

    if (futureBooking) {
      console.log('CONFLICT DETECTED with booking:', futureBooking.id);
      
      return res.status(400).json({
        success: false,
        message: `Cannot extend checkout beyond ${new Date(futureBooking.checkInDate).toLocaleDateString()}. Room has a future booking starting on that date.`
      });
    }
    
    console.log('NO CONFLICTS - Proceeding with extension');
    console.log('=== END DEBUG ===');

    // Get room details for price calculation
    const room = await Room.findById(booking.roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Calculate new total price
    const checkInDate = new Date(booking.checkInDate);
    const days = Math.ceil((newCheckOut - checkInDate) / (1000 * 60 * 60 * 24));
    const newTotalPrice = days * room.price;

    // Determine payment status
    const paidAmount = booking.paidAmount || 0;
    const newPaymentStatus = paidAmount >= newTotalPrice ? 'paid' : 'pending';

    // Update booking
    const updatedBooking = await Booking.update(req.params.id, {
      checkOutDate: newCheckOutDate,
      totalPrice: newTotalPrice,
      paymentStatus: newPaymentStatus
    });

    res.status(200).json({
      success: true,
      message: 'Checkout date extended successfully',
      data: updatedBooking
    });
  } catch (error) {
    console.error('Error extending checkout:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to extend checkout date'
    });
  }
};

// @desc    Auto-extend checkout if guest hasn't checked out by checkout time
// @route   POST /api/bookings/auto-extend-overdue
// @access  Private (System/Manager/Admin)
exports.autoExtendOverdue = async (req, res, next) => {
  try {
    const allBookings = await Booking.findAll();
    const now = new Date();
    const checkoutTime = 11; // 11 AM checkout time
    
    // Set current time to checkout time for comparison
    const todayCheckoutTime = new Date(now);
    todayCheckoutTime.setHours(checkoutTime, 0, 0, 0);
    
    const extendedBookings = [];
    
    for (const booking of allBookings) {
      // Only process checked-in bookings
      if (booking.status !== 'checked-in') {
        continue;
      }
      
      const checkOutDate = new Date(booking.checkOutDate);
      checkOutDate.setHours(checkoutTime, 0, 0, 0);
      
      // If checkout date has passed and guest is still checked in
      if (now > checkOutDate) {
        // Get room details for price calculation
        const room = await Room.findById(booking.roomId);
        if (!room) {
          continue;
        }
        
        // Extend checkout by 1 day
        const newCheckOutDate = new Date(booking.checkOutDate);
        newCheckOutDate.setDate(newCheckOutDate.getDate() + 1);
        
        // Calculate new total price
        const checkInDate = new Date(booking.checkInDate);
        const days = Math.ceil((newCheckOutDate - checkInDate) / (1000 * 60 * 60 * 24));
        const newTotalPrice = days * room.price;
        
        // Determine payment status
        const paidAmount = booking.paidAmount || 0;
        const newPaymentStatus = paidAmount >= newTotalPrice ? 'paid' : 'pending';
        
        // Update booking
        const updatedBooking = await Booking.update(booking.id, {
          checkOutDate: newCheckOutDate.toISOString().split('T')[0],
          totalPrice: newTotalPrice,
          paymentStatus: newPaymentStatus
        });
        
        extendedBookings.push({
          bookingId: booking.id,
          roomNumber: room.roomNumber,
          oldCheckOut: booking.checkOutDate,
          newCheckOut: newCheckOutDate.toISOString().split('T')[0],
          additionalCharge: room.price
        });
      }
    }
    
    res.status(200).json({
      success: true,
      message: `Auto-extended ${extendedBookings.length} overdue bookings`,
      data: extendedBookings
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


// @desc    Migrate existing bookings to add payment tracking fields
// @route   POST /api/bookings/migrate-payment-fields
// @access  Private (Admin)
exports.migratePaymentFields = async (req, res, next) => {
  try {
    const allBookings = await Booking.findAll();
    const updated = [];
    
    for (const booking of allBookings) {
      const needsUpdate = !booking.originalPrice || !booking.hasOwnProperty('paidAmount') || !booking.originalCheckOutDate;
      
      if (needsUpdate) {
        const updateData = {};
        
        // Set original price if missing
        if (!booking.originalPrice) {
          updateData.originalPrice = booking.totalPrice;
        }
        
        // Set original checkout date if missing
        if (!booking.originalCheckOutDate) {
          updateData.originalCheckOutDate = booking.checkOutDate;
        }
        
        // Set paid amount based on payment status
        if (!booking.hasOwnProperty('paidAmount')) {
          updateData.paidAmount = booking.paymentStatus === 'paid' ? booking.totalPrice : 0;
        }
        
        await Booking.update(booking.id, updateData);
        updated.push(booking.id);
      }
    }
    
    res.status(200).json({
      success: true,
      message: `Migrated ${updated.length} bookings`,
      data: updated
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


// Made with Bob
