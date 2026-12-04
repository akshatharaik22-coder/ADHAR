const express = require('express');
const rateLimit = require('../middleware/rateLimit');
const { sendOtp, verifyOtp } = require('../controllers/authController');

const router = express.Router();

router.post(
  '/send-otp',
  rateLimit({ windowMs: 10 * 60 * 1000, max: 10, message: 'Too many OTP requests. Please try again in a few minutes.' }),
  sendOtp
);
router.post(
  '/verify-otp',
  rateLimit({ windowMs: 10 * 60 * 1000, max: 30, message: 'Too many attempts. Please try again in a few minutes.' }),
  verifyOtp
);

module.exports = router;
