// Sends the OTP. OTP_MODE=email -> Gmail (Nodemailer). OTP_MODE=console -> prints in the terminal (development only).
const nodemailer = require('nodemailer');
const { config } = require('../config/env');

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: config.email.user, pass: config.email.pass },
    });
  }
  return transporter;
}

function otpEmailHtml(otp) {
  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;background:#f1f5f9;padding:32px">
    <div style="max-width:480px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
      <div style="background:#0f2a5c;color:#ffffff;padding:20px 28px">
        <h2 style="margin:0;font-size:20px">AadhaarVoteGuard</h2>
        <p style="margin:4px 0 0;font-size:13px;opacity:.8">Secure Online Voting System</p>
      </div>
      <div style="padding:28px">
        <p style="margin:0 0 12px;color:#334155">Use this one-time password to verify your identity:</p>
        <div style="font-size:36px;letter-spacing:10px;font-weight:700;color:#0f2a5c;text-align:center;padding:16px;background:#eff6ff;border-radius:10px">${otp}</div>
        <p style="color:#475569;font-size:14px;margin-top:20px">This OTP is valid for <b>5 minutes</b> and can be used only once.</p>
        <p style="color:#b91c1c;font-size:13px">Never share this OTP with anyone. We will never ask for it.</p>
      </div>
    </div>
  </div>`;
}

// Throws if the OTP could not be delivered.
async function deliverOtp({ to, otp, aadhaar }) {
  if (config.otpMode === 'console') {
    console.log(`[DEV OTP] Aadhaar ending ${aadhaar.slice(-4)} -> OTP ${otp}  (OTP_MODE=console, not emailed)`);
    return;
  }
  await getTransporter().sendMail({
    from: `"AadhaarVoteGuard" <${config.email.user}>`,
    to,
    subject: 'AadhaarVoteGuard - Your one-time password',
    text: `Your AadhaarVoteGuard OTP is ${otp}. It is valid for 5 minutes. Do not share it with anyone.`,
    html: otpEmailHtml(otp),
  });
}

async function verifyMailLogin() {
  await getTransporter().verify();
}

module.exports = { deliverOtp, verifyMailLogin };
