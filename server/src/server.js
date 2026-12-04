// AadhaarVoteGuard API - entry point
const { config, missing } = require('./config/env');

if (missing.length > 0) {
  console.error('Missing values in server/.env:', missing.join(', '));
  console.error('Copy .env.example to .env and fill them in.');
  process.exit(1);
}

const app = require('./app');
const db = require('./config/db');

// In Express 5 the listen callback receives an error argument - it must be checked,
// otherwise "running" is printed even when the port is already taken by an old process.
app.listen(config.port, (err) => {
  if (err) {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${config.port} is already in use (an old server is probably still running).`);
      console.error('Stop it, or change PORT in .env, then start again.');
    } else {
      console.error('Server failed to start:', err.message);
    }
    process.exit(1);
  }

  console.log(`AadhaarVoteGuard API running on http://localhost:${config.port}`);
  console.log(`OTP mode: ${config.otpMode}${config.otpMode === 'console' ? '  (DEVELOPMENT ONLY - OTPs are printed here)' : ''}`);

  db.query('SELECT 1')
    .then(() => console.log('MySQL connected'))
    .catch((e) => console.error('MySQL connection FAILED:', e.code || e.message));
});
