import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import ConfirmModal from '../components/ConfirmModal';
import Stepper from '../components/Stepper';
import { CheckIcon, ClockIcon } from '../components/Icons';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colorFor, formatClock, initials } from '../utils/format';

export default function Vote() {
  const { token, expiresAt, logout } = useAuth();
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());

  const sessionExpired = (message) => {
    logout();
    navigate('/login', { replace: true, state: { notice: message } });
  };

  // load candidates
  useEffect(() => {
    let active = true;
    api.getCandidates(token)
      .then((res) => active && setCandidates(res.candidates))
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) sessionExpired(err.message);
        else setError(err.message);
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // session countdown
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const secondsLeft = (expiresAt - now) / 1000;
  useEffect(() => {
    if (expiresAt && secondsLeft <= 0) sessionExpired('Your session has expired. Please log in again.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft <= 0]);

  const chosen = candidates.find((c) => c.id === selected);

  const submitVote = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await api.castVote(selected, token);
      // The receipt page ends the session (logging out here would bounce us to the login page first)
      navigate('/success', { replace: true, state: { candidate: res.candidate, castAt: res.castAt } });
    } catch (err) {
      setConfirming(false);
      setSubmitting(false);
      if (err.status === 401) return sessionExpired(err.message);
      if (err.status === 403) { logout(); return navigate('/login', { replace: true, state: { notice: err.message } }); }
      setError(err.message);
    }
  };

  return (
    <div className="container page-wide">
      <Stepper current={2} />

      <div className="page-head">
        <div>
          <h1>Choose your candidate</h1>
          <p className="muted">Select one candidate. You will be asked to confirm before your vote is submitted.</p>
        </div>
        <div className={`session-pill ${secondsLeft < 120 ? 'warn' : ''}`} title="Time left in your secure session">
          <ClockIcon size={16} /> Session <strong className="mono">{formatClock(secondsLeft)}</strong>
        </div>
      </div>

      <Alert type="error">{error}</Alert>

      {loading ? (
        <div className="grid grid-3">{[1, 2, 3].map((n) => <div key={n} className="card skeleton" />)}</div>
      ) : candidates.length === 0 && !error ? (
        <div className="card empty">No candidates are available right now.</div>
      ) : (
        <div className="grid grid-3" role="radiogroup" aria-label="Candidates">
          {candidates.map((c) => {
            const isSelected = c.id === selected;
            return (
              <button
                key={c.id}
                role="radio"
                aria-checked={isSelected}
                className={`card cand-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelected(c.id)}
              >
                <span className="cand-check">{isSelected && <CheckIcon size={16} />}</span>
                <span className="avatar" style={{ background: colorFor(c.name) }}>{initials(c.name)}</span>
                <span className="cand-name">{c.name}</span>
                <span className="badge">{c.party || 'Independent'}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="vote-bar">
        <span>{chosen ? <>Selected: <strong>{chosen.name}</strong></> : 'No candidate selected'}</span>
        <button className="btn btn-primary btn-lg" disabled={!chosen} onClick={() => setConfirming(true)}>
          Review & submit vote
        </button>
      </div>

      {confirming && chosen && (
        <ConfirmModal
          title="Confirm your vote"
          confirmLabel="Confirm vote"
          onConfirm={submitVote}
          onCancel={() => setConfirming(false)}
          busy={submitting}
        >
          <div className="confirm-cand">
            <span className="avatar" style={{ background: colorFor(chosen.name) }}>{initials(chosen.name)}</span>
            <div><strong>{chosen.name}</strong><div className="muted">{chosen.party || 'Independent'}</div></div>
          </div>
          <p className="muted"><strong>This action is final.</strong> You cannot change or repeat your vote after submitting.</p>
        </ConfirmModal>
      )}
    </div>
  );
}
