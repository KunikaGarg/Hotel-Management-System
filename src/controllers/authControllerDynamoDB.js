const User = require('../models/UserDynamoDB');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, gender, proofDetail, address } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create user
    const user = new User({
      name,
      email,
      password,
      role,
      phone,
      gender,
      proofDetail,
      address
    });

    await user.save();

    sendTokenResponse(user, 201, res);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email and password'
      });
    }

    // Check for user
    const user = await User.findByEmail(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email address not registered. Please try again or register a new account.'
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Your password is wrong. Please try again.'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user.toJSON()
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
exports.updateDetails = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      gender: req.body.gender,
      proofDetail: req.body.proofDetail,
      address: req.body.address
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.update(req.user.id, fieldsToUpdate);

    res.status(200).json({
      success: true,
      data: user.toJSON()
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check current password
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Password is incorrect'
      });
    }

    // Update password
    user.password = req.body.newPassword;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      gender: user.gender,
      proofDetail: user.proofDetail
    }
  });
};

// Made with Bob

// @desc    Get all users (for managers to see staff)
// @route   GET /api/auth/users
// @access  Private (Manager/Admin)
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.findAll();
    
    // Remove password from response
    const usersWithoutPassword = users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      gender: user.gender,
      createdAt: user.createdAt
    }));

    res.status(200).json({
      success: true,
      count: usersWithoutPassword.length,
      data: usersWithoutPassword
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete user (for managers)
// @route   DELETE /api/auth/users/:id
// @access  Private (Manager/Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent deleting admin users
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    // Prevent self-deletion
    if (userId === req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    await User.delete(userId);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create staff member (for managers)
// @route   POST /api/auth/users
// @access  Private (Manager/Admin)
exports.createStaff = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, gender } = req.body;

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, password, and role'
      });
    }

    // Validate role
    if (!['staff', 'manager'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either staff or manager'
      });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create user
    const user = new User({
      name,
      email,
      password,
      role,
      phone,
      gender
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Staff member created successfully',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        gender: user.gender
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Clean up old guest data (1 month after checkout)
// @route   POST /api/auth/cleanup-guests
// @access  Private (Admin/Manager)
exports.cleanupOldGuests = async (req, res, next) => {
  try {
    const Booking = require('../models/BookingDynamoDB');
    
    // Get all bookings
    const allBookings = await Booking.findAll();
    
    // Find bookings checked out more than 1 month ago
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    
    const oldCheckouts = allBookings.filter(booking => {
      if (booking.status === 'checked-out' && booking.updatedAt) {
        const checkoutDate = new Date(booking.updatedAt);
        return checkoutDate < oneMonthAgo;
      }
      return false;
    });

    // Get unique user IDs from old checkouts
    const userIdsToCheck = [...new Set(oldCheckouts.map(b => b.userId))];
    
    let deletedCount = 0;
    const deletedUsers = [];

    for (const userId of userIdsToCheck) {
      const user = await User.findById(userId);
      
      // Only delete guest users
      if (user && user.role === 'guest') {
        // Check if user has any active bookings
        const userBookings = await Booking.findByUserId(userId);
        const hasActiveBookings = userBookings.some(b =>
          b.status !== 'checked-out' && b.status !== 'cancelled'
        );
        
        // Only delete if no active bookings
        if (!hasActiveBookings) {
          await User.delete(userId);
          deletedCount++;
          deletedUsers.push({
            id: user.id,
            name: user.name,
            email: user.email
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      message: `Cleaned up ${deletedCount} old guest account(s)`,
      deletedCount,
      deletedUsers
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
