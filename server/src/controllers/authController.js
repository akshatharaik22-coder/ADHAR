const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { config } = require('../config/env');
const otpService = require('../services/otpService');
const { deliverOtp } = require('../services/mailer');
const { maskEmail, maskAadhaar } = require('../utils/mask');

const isAadhaar = (v) => /^\d{12}$/.test(String(v));
const isOtp = (v) => /^\d{6}$/.test(String(v));

// POST /api/auth/send-otp   { aadhaar }
exports.sendOtp = async (req, res) => {
  try {
    const aadhaar = String(req.body.aadhaar || '').replace(/\s/g, '');

    if (!isAadhaar(aadhaar)) {
      return res.status(400).json({ message: 'Please enter a valid 12-digit Aadhaar number.' });
    }

    const [rows] = await db.query(
      'SELECT email, has_voted FROM voters WHERE aadhaar_number = ?',
      [aadhaar]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'This Aadhaar number is not registered as a voter.' });
    }
    const voter = rows[0];

    if (voter.has_voted) {
      return res.status(403).json({ message: 'You have already cast your vote.' });
    }
    if (!voter.email) {
      return res.status(400).json({ message: 'No email address is registered for this voter.' });
    }

    const wait = otpService.secondsUntilResend(aadhaar);
    if (wait > 0) {
      return res.status(429).json({ message: `Please wait ${wait} seconds before requesting another OTP.`, retryAfter: wait });
    }

    const otp = otpService.createOtp(aadhaar);

    try {
      await deliverOtp({ to: voter.email, otp, aadhaar });
    } catch (mailError) {
      otpService.discardOtp(aadhaar);
      console.error('OTP delivery failed:', mailError.message); // real reason stays in the server terminal
      return res.status(502).json({ message: 'We could not send the OTP right now. Please try again shortly.' });
    }

    const message =
      config.otpMode === 'console'
        ? 'Development mode: the OTP was printed in the server terminal.'
        : `OTP sent to ${maskEmail(voter.email)}`;

    return res.json({
      message,
      maskedEmail: maskEmail(voter.email),
      expiresInSeconds: config.otp.validMs / 1000,
      resendInSeconds: config.otp.resendWaitMs / 1000,
    });
  } catch (err) {
    console.error('send-otp error:', err.message);
    return res.status(500).json({ message: 'Something went wrong on the server.' });
  }
};

// POST /api/auth/verify-otp   { aadhaar, otp }
exports.verifyOtp = async (req, res) => {
  try {
    const aadhaar = String(req.body.aadhaar || '').replace(/\s/g, '');
    const otp = String(req.body.otp || '');

    if (!isAadhaar(aadhaar) || !isOtp(otp)) {
      return res.status(400).json({ message: 'Enter your Aadhaar number and the 6-digit OTP.' });
    }

    const result = otpService.checkOtp(aadhaar, otp);
    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    // Final safety check: the voter must still be eligible
    const [rows] = await db.query('SELECT has_voted FROM voters WHERE aadhaar_number = ?', [aadhaar]);
    if (rows.length === 0 || rows[0].has_voted) {
      return res.status(403).json({ message: 'You are not eligible to vote.' });
    }

    const token = jwt.sign({ sub: aadhaar }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
      algorithm: 'HS256',
    });

    return res.json({
      message: 'Identity verified successfully.',
      token,
      voter: { maskedAadhaar: maskAadhaar(aadhaar) },
    });
  } catch (err) {
    console.error('verify-otp error:', err.message);
    return res.status(500).json({ message: 'Something went wrong on the server.' });
  }
};
