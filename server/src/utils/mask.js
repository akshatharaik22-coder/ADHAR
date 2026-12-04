const maskEmail = (email) => String(email).replace(/^(.{2}).*(@.*)$/, '$1***$2');
const maskAadhaar = (aadhaar) => `XXXX XXXX ${String(aadhaar).slice(-4)}`;
module.exports = { maskEmail, maskAadhaar };
