// Run:  npm run doctor
// Checks your setup step by step and tells you exactly what is wrong. Never prints passwords.
const net = require('net');
const { config, missing } = require('../src/config/env');

const ok = (m) => console.log('  [ OK ]  ' + m);
const bad = (m) => console.log('  [FAIL]  ' + m);
const info = (m) => console.log('  [ -- ]  ' + m);

const REQUIRED = {
  voters: ['aadhaar_number', 'email', 'has_voted'],
  candidates: ['id', 'name', 'party', 'vote_count'],
  votes: ['aadhaar_number', 'candidate_id'],
};

function portFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.once('listening', () => s.close(() => resolve(true)));
    s.listen(port);
  });
}

(async () => {
  console.log('\nAadhaarVoteGuard doctor\n');

  console.log('1. .env settings');
  if (missing.length) { bad('Missing: ' + missing.join(', ')); process.exit(1); }
  ok('All required values are present');
  info(`OTP_MODE = ${config.otpMode}`);

  console.log('\n2. Port');
  (await portFree(config.port)) ? ok(`Port ${config.port} is free`) : bad(`Port ${config.port} is in use - stop the old server or change PORT`);

  console.log('\n3. MySQL');
  const db = require('../src/config/db');
  try {
    await db.query('SELECT 1');
    ok('Connected to database "' + config.db.database + '"');

    const [cols] = await db.query(
      'SELECT TABLE_NAME AS t, COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ?',
      [config.db.database]
    );
    for (const [table, needed] of Object.entries(REQUIRED)) {
      const have = cols.filter((r) => r.t.toLowerCase() === table).map((r) => r.c.toLowerCase());
      if (have.length === 0) { bad(`Table "${table}" not found`); continue; }
      const lacking = needed.filter((c) => !have.includes(c));
      lacking.length ? bad(`Table "${table}" is missing column(s): ${lacking.join(', ')}`) : ok(`Table "${table}" has the needed columns`);
    }

    const [[v]] = await db.query('SELECT COUNT(*) AS n FROM voters');
    const [[c]] = await db.query('SELECT COUNT(*) AS n FROM candidates');
    info(`${v.n} voter(s), ${c.n} candidate(s) in the database`);
  } catch (e) {
    bad('MySQL error: ' + (e.code || e.message));
  }

  console.log('\n4. OTP delivery');
  if (config.otpMode === 'console') {
    info('OTP_MODE=console -> OTPs will be printed in the server terminal (development only)');
  } else {
    try {
      await require('../src/services/mailer').verifyMailLogin();
      ok('Gmail accepted the login for ' + config.email.user.replace(/^(.{3}).*(@.*)$/, '$1***$2'));
    } catch (e) {
      bad('Gmail rejected the login: ' + (e.responseCode || e.code) + ' ' + String(e.response || e.message).split('\n')[0]);
      info('This is a Google account problem (App Password / 2-Step Verification), not a code problem.');
      info('For now you can set OTP_MODE=console in .env to test everything else.');
    }
  }

  console.log('');
  process.exit(0);
})();
