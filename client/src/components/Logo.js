import { Link } from 'react-router-dom';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="AadhaarVoteGuard home">
      <svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={light ? '#ffffff' : '#0f2a5c'} />
        <path d="M32 10l18 6v14c0 12-8 20-18 24-10-4-18-12-18-24V16z" fill="none" stroke={light ? '#0f2a5c' : '#ffffff'} strokeWidth="3" strokeLinejoin="round" />
        <path d="M23 32l6 6 12-13" fill="none" stroke="#f59e0b" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo-text">
        <strong>AadhaarVoteGuard</strong>
        <small>Secure Online Voting</small>
      </span>
    </Link>
  );
}
