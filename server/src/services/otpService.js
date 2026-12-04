// Keeps OTPs in memory: created, checked once, then deleted.
const crypto = require('crypto');
const { config } = require('../config/env');

const store = new Map(); // aadhaar -> { otp, expiresAt, attempts, sentAt }

// Remove expired OTPs every minute (unref = does not keep the process alive)
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of store) {
    if (now > record.expiresAt) store.delete(key);
  }
}, 60 * 1000).unref();

// Seconds the voter still has to wait before a new OTP may be requested (0 = allowed)
function secondsUntilResend(aadhaar) {
  const record = store.get(aadhaar);
  if (!record) return 0;
  const wait = config.otp.resendWaitMs - (Date.now() - record.sentAt);
  return wait > 0 ? Math.ceil(wait / 1000) : 0;
}

function createOtp(aadhaar) {
  const otp = crypto.randomInt(100000, 1000000).toString(); // secure 6-digit number
  store.set(aadhaar, {
    otp,
    expiresAt: Date.now() + config.otp.validMs,
    attempts: 0,
    sentAt: Date.now(),
  });
  return otp;
}

function discardOtp(aadhaar) {
  store.delete(aadhaar);
}

// Returns { ok: true } or { ok: false, status, message }
function checkOtp(aadhaar, enteredOtp) {
  const record = store.get(aadhaar);

  if (!record) {
    return { ok: false, status: 401, message: 'OTP not requested or already used. Please request a new OTP.' };
  }
  if (Date.now() > record.expiresAt) {
    store.delete(aadhaar);
    return { ok: false, status: 401, message: 'OTP has expired. Please request a new OTP.' };
  }
  if (record.attempts >= config.otp.maxAttempts) {
    store.delete(aadhaar);
    return { ok: false, status: 429, message: 'Too many wrong attempts. Please request a new OTP.' };
  }

  const entered = Buffer.from(String(enteredOtp));
  const expected = Buffer.from(record.otp);
  const same = entered.length === expected.length && crypto.timingSafeEqual(entered, expected);

  if (!same) {
    record.attempts += 1;
    const left = config.otp.maxAttempts - record.attempts;
    return { ok: false, status: 401, message: `Incorrect OTP. ${left} attempt${left === 1 ? '' : 's'} left.` };
  }

  store.delete(aadhaar); // single use
  return { ok: true };
}

module.exports = { createOtp, discardOtp, checkOtp, secondsUntilResend };
