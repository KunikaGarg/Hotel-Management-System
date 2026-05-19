/**
 * Auth Routes for Auth Service
 */

const express = require('express');
const {
  register,
  login,
  getMe,
  updateDetails,
  updatePassword,
  verifyToken
} = require('../controllers/authController');

const router = express.Router();

const { protect } = require('../../../../shared/middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/verify', verifyToken);
router.get('/me', protect, getMe);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);

module.exports = router;

// Made with Bob
