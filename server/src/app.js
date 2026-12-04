const express = require('express');
const cors = require('cors');
const { config } = require('./config/env');
const db = require('./config/db');
const { securityHeaders, notFound, errorHandler } = require('./middleware/security');

const app = express();

app.disable('x-powered-by');
app.use(securityHeaders);
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '10kb' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/vote', require('./routes/voteRoutes'));

// Open http://localhost:5001/api/health to confirm the server and database are working
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', otpMode: config.otpMode });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'not connected' });
  }
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
