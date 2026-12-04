import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Stepper from '../components/Stepper';
import { BarChartIcon, CheckIcon } from '../components/Icons';

export default function Success() {
  const { state } = useLocation();
  const { logout } = useAuth();

  // The vote is done, so the voting session ends here.
  useEffect(() => { logout(); }, [logout]);

  if (!state?.candidate) return <Navigate to="/results" replace />;

  const when = new Date(state.castAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="container page-narrow">
      <Stepper current={4} />
      <div className="card auth-card center">
        <div className="success-mark"><CheckIcon size={34} /></div>
        <h1>Vote recorded</h1>
        <p className="muted">Thank you for taking part. Your vote has been saved securely.</p>

        <dl className="receipt">
          <div><dt>Candidate</dt><dd>{state.candidate.name}</dd></div>
          <div><dt>Party</dt><dd>{state.candidate.party || 'Independent'}</dd></div>
          <div><dt>Submitted</dt><dd>{when}</dd></div>
          <div><dt>Status</dt><dd className="text-success">Counted</dd></div>
        </dl>

        <Link to="/results" className="btn btn-primary btn-block btn-lg"><BarChartIcon size={18} /> View live results</Link>
        <Link to="/" className="btn btn-link">Back to home</Link>
      </div>
    </div>
  );
}
