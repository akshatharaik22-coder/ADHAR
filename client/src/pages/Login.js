import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Stepper from '../components/Stepper';
import { ArrowRightIcon, LockIcon } from '../components/Icons';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { digitsOnly, formatAadhaar } from '../utils/format';

export default function Login() {
  const [aadhaar, setAadhaar] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { startVerification } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation(); // e.g. "session expired" message sent from the voting page

  const digits = digitsOnly(aadhaar);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (digits.length !== 12) return setError('Please enter all 12 digits of your Aadhaar number.');
    if (!agree) return setError('Please confirm that you are the registered voter.');

    setLoading(true);
    try {
      const res = await api.sendOtp(digits);
      startVerification({
        aadhaar: digits,
        maskedEmail: res.maskedEmail,
        expiresAt: Date.now() + res.expiresInSeconds * 1000,
        resendAt: Date.now() + res.resendInSeconds * 1000,
        notice: res.message,
      });
      navigate('/verify');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-narrow">
      <Stepper current={0} />
      <div className="card auth-card">
        <div className="icon-badge big"><LockIcon size={26} /></div>
        <h1>Voter login</h1>
        <p className="muted">Enter your Aadhaar number. We will email a one-time password to your registered address.</p>

        <form onSubmit={handleSubmit} noValidate>
          <label className="field-label" htmlFor="aadhaar">Aadhaar number</label>
          <input
            id="aadhaar"
            className={`input input-lg mono ${error && digits.length !== 12 ? 'has-error' : ''}`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0000 0000 0000"
            value={aadhaar}
            onChange={(e) => setAadhaar(formatAadhaar(e.target.value))}
            disabled={loading}
            autoFocus
          />
          <div className="field-hint">{digits.length}/12 digits</div>

          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} disabled={loading} />
            <span>I confirm that I am the registered voter for this Aadhaar number.</span>
          </label>

          <Alert type="error">{error}</Alert>
          <Alert type="info">{!error && state?.notice}</Alert>

          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={loading}>
            {loading ? <><span className="spinner" aria-hidden="true" /> Sending OTP...</> : <>Send OTP <ArrowRightIcon size={18} /></>}
          </button>
        </form>

        <p className="tiny center">
          Your Aadhaar number is used only to find your voter record. <Link to="/results">View results instead</Link>
        </p>
      </div>
    </div>
  );
}
