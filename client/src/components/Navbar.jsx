import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout, isOrganizer } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="navbar-logo-icon">🎪</div>
          <span>EventFlow</span>
        </Link>

        {/* Nav links */}
        <div className="navbar-links">
          <NavLink to="/events" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Browse Events
          </NavLink>
          {user && (
            <NavLink to="/my-tickets" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              My Tickets
            </NavLink>
          )}
          {isOrganizer && (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Dashboard
              </NavLink>
              <NavLink to="/create-event" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Create Event
              </NavLink>
              <NavLink to="/checkin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Check-In
              </NavLink>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="navbar-actions">
          {user ? (
            <>
              <div
                className="avatar"
                title={`${user.name} (${user.role})`}
              >
                {user.name?.[0]?.toUpperCase()}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
