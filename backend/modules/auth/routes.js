/**
 * Auth Module Routes
 * Organized as a separate module but runs in the same server
 */

const express = require('express');
const {
  register,
  login,
  getMe,
  updateDetails,
  updatePassword,
  getUsers,
  deleteUser,
  createStaff,
  cleanupOldGuests
} = require('../../../src/controllers/authControllerDynamoDB');

const router = express.Router();
const { protect, optionalProtect, authorize } = require('../../../src/middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/users', protect, authorize('admin', 'manager'), getUsers);
router.post('/users', protect, authorize('admin', 'manager'), createStaff);
router.delete('/users/:id', protect, authorize('admin', 'manager'), deleteUser);
router.post('/cleanup-guests', protect, authorize('admin', 'manager'), cleanupOldGuests);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);
router.use('/booking-context', optionalProtect, (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user ? {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      gender: req.user.gender,
      proofDetail: req.user.proofDetail,
      role: req.user.role
    } : null
  });
});

module.exports = router;

// Made with Bob
