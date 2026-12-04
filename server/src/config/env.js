// Loads .env once and checks every required setting before the server starts.
require('dotenv').config({ quiet: true, override: true }); // values in .env always win

const otpMode = (process.env.OTP_MODE || 'email').toLowerCase();

const required = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];
if (otpMode === 'email') required.push('EMAIL_USER', 'EMAIL_PASS');

const missing = required.filter((key) => !process.env[key] || !process.env[key].trim());

const config = {
  port: Number(process.env.PORT) || 5001,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  otpMode, // 'email' or 'console'
  db: {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME,
  },
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: '15m',
  email: {
    user: (process.env.EMAIL_USER || '').trim(),
    // Google shows App Passwords in groups with spaces - the spaces are not part of the password
    pass: (process.env.EMAIL_PASS || '').replace(/\s+/g, ''),
  },
  otp: {
    validMs: 5 * 60 * 1000, // OTP valid for 5 minutes
    resendWaitMs: 30 * 1000, // wait 30 seconds before asking for a new one
    maxAttempts: 5, // wrong guesses allowed per OTP
  },
};

module.exports = { config, missing };
