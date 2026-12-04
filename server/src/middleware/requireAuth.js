const jwt = require('jsonwebtoken');
const { config } = require('../config/env');

// Protects voting endpoints: request must carry "Authorization: Bearer <token>"
module.exports = (req, res, next) => {
  const header = req.headers.authorization || '';

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please log in to continue.' });
  }

  try {
    const payload = jwt.verify(header.slice(7), config.jwtSecret, { algorithms: ['HS256'] });
    req.voter = { aadhaar: payload.sub };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
};
