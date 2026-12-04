import { NavLink, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { LogoutIcon } from './Icons';

export default function Navbar() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />
        <nav className="nav-links" aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/results">Results</NavLink>
          {token ? (
            <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/'); }}>
              <LogoutIcon size={16} /> Log out
            </button>
          ) : (
            <NavLink to="/login" className="btn btn-primary btn-sm">Vote now</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
