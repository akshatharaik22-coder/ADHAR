import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import OtpInput from '../components/OtpInput';
import Stepper from '../components/Stepper';
import { ArrowLeftIcon, MailIcon, RefreshIcon } from '../components/Icons';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatClock } from '../utils/format';

export default function VerifyOtp() {
  const { pending, token, startVerification, login, logout } = useAuth();
  const navigate = useNavigate();

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(pending?.notice || '');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now());

  // one tick per second drives both the expiry timer and the resend countdown
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const verify = useCallback(async (code) => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await api.verifyOtp(pending.aadhaar, code);
      login(res.token);
      navigate('/vote', { replace: true });
    } catch (err) {
      setError(err.message);
      setOtp('');
      setLoading(false);
    }
  }, [pending, login, navigate]);

  // No Aadhaar entered yet -> login page. Already verified (token exists) -> straight to voting.
  if (!pending) return <Navigate to={token ? '/vote' : '/login'} replace />;

  const expiresIn = (pending.expiresAt - now) / 1000;
  const resendIn = Math.ceil((pending.resendAt - now) / 1000);
  const expired = expiresIn <= 0;

  const handleChange = (value) => {
    setOtp(value);
    if (value.length === 6 && !loading && !expired) verify(value); // submit automatically when complete
  };

  const handleResend = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await api.sendOtp(pending.aadhaar);
      startVerification({
        ...pending,
        maskedEmail: res.maskedEmail,
        expiresAt: Date.now() + res.expiresInSeconds * 1000,
        resendAt: Date.now() + res.resendInSeconds * 1000,
        notice: res.message,
      });
      setOtp('');
      setInfo('A new OTP has been sent.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-narrow">
      <Stepper current={1} />
      <div className="card auth-card">
        <div className="icon-badge big"><MailIcon size={26} /></div>
        <h1>Enter the OTP</h1>
        <p className="muted">
          We sent a 6-digit code to <strong>{pending.maskedEmail}</strong>. Check your inbox (and spam folder).
        </p>

        <OtpInput value={otp} onChange={handleChange} disabled={loading || expired} hasError={!!error} />

        <div className="otp-meta">
          {expired ? (
            <span className="text-danger">OTP expired - request a new one</span>
          ) : (
            <span>Expires in <strong className="mono">{formatClock(expiresIn)}</strong></span>
          )}
        </div>

        <Alert type="error">{error}</Alert>
        <Alert type="info">{!error && info}</Alert>

        <button
          className="btn btn-primary btn-block btn-lg"
          disabled={loading || otp.length !== 6 || expired}
          onClick={() => verify(otp)}
        >
          {loading ? <><span className="spinner" aria-hidden="true" /> Please wait...</> : 'Verify & continue'}
        </button>

        <div className="row-between">
          <button className="btn btn-link" onClick={() => { logout(); navigate('/login'); }} disabled={loading}>
            <ArrowLeftIcon size={16} /> Change Aadhaar
          </button>
          <button className="btn btn-link" onClick={handleResend} disabled={loading || resendIn > 0}>
            <RefreshIcon size={16} /> {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}
          </button>
        </div>
      </div>
    </div>
  );
}
