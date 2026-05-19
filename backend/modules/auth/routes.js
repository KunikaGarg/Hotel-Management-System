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
  updatePassword
} = require('../../../src/controllers/authControllerDynamoDB');

const router = express.Router();
const { protect } = require('../../../src/middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);

module.exports = router;

// Made with Bob
