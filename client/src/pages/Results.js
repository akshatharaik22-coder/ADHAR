import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import { BarChartIcon, RefreshIcon, TrophyIcon, UsersIcon } from '../components/Icons';
import { api } from '../api/client';
import { colorFor, initials } from '../utils/format';

const REFRESH_MS = 10000;

export default function Results() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      setData(await api.getResults());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  const candidates = data?.candidates || [];
  const leader = data && data.totalVotes > 0 ? candidates[0] : null;

  return (
    <div className="container page-wide">
      <div className="page-head">
        <div>
          <h1>Election results</h1>
          <p className="muted">Live vote counts. Updates automatically every 10 seconds.</p>
        </div>
        <button className="btn btn-outline" onClick={load} disabled={refreshing}>
          <RefreshIcon size={16} className={refreshing ? 'spin' : ''} /> Refresh
        </button>
      </div>

      <Alert type="error">{error}</Alert>

      {data && (
        <>
          <div className="grid grid-3 stats">
            <div className="card stat">
              <div className="icon-badge soft"><UsersIcon size={20} /></div>
              <div><span className="stat-label">Total votes</span><strong className="stat-value">{data.totalVotes}</strong></div>
            </div>
            <div className="card stat">
              <div className="icon-badge soft"><TrophyIcon size={20} /></div>
              <div><span className="stat-label">Leading</span><strong className="stat-value small">{leader ? leader.name : 'No votes yet'}</strong></div>
            </div>
            <div className="card stat">
              <div className="icon-badge soft"><BarChartIcon size={20} /></div>
              <div><span className="stat-label">Candidates</span><strong className="stat-value">{candidates.length}</strong></div>
            </div>
          </div>

          <div className="card results-card">
            {candidates.length === 0 ? (
              <div className="empty">No candidates found.</div>
            ) : (
              <ol className="results-list">
                {candidates.map((c, i) => (
                  <li key={c.id} className={leader && i === 0 ? 'leader' : ''}>
                    <div className="res-top">
                      <span className="rank">{i + 1}</span>
                      <span className="avatar sm" style={{ background: colorFor(c.name) }}>{initials(c.name)}</span>
                      <div className="res-name">
                        <strong>{c.name}</strong>
                        <span className="muted">{c.party || 'Independent'}</span>
                      </div>
                      <div className="res-figures">
                        <strong>{c.votes}</strong> <span className="muted">votes</span>
                        <span className="pct">{c.percentage}%</span>
                      </div>
                    </div>
                    <div className="bar" role="progressbar" aria-valuenow={c.percentage} aria-valuemin="0" aria-valuemax="100" aria-label={`${c.name} ${c.percentage}%`}>
                      <div className="bar-fill" style={{ width: `${c.percentage}%`, background: colorFor(c.name) }} />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <p className="tiny center">
            Last updated {new Date(data.updatedAt).toLocaleTimeString('en-IN')} &middot; <Link to="/login">Haven't voted yet?</Link>
          </p>
        </>
      )}

      {!data && !error && <div className="card skeleton tall" />}
    </div>
  );
}
