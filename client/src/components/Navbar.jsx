import { NavLink, useNavigate } from 'react-router-dom';
import { Film, LogOut, Ticket, User } from 'lucide-react';

export default function Navbar({ user, isConnected, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="brand">
        <Film size={22} color="#22d3ee" />
        <span>CineSync</span>
        <span className="brand-badge">MERN Live</span>
      </div>

      {user && (
        <nav className="nav-links">
          <NavLink
            to="/theatre"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Theatre
          </NavLink>
          <NavLink
            to="/bookings"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Ticket size={15} />
              My Bookings
            </span>
          </NavLink>
        </nav>
      )}

      <div className="nav-user">
        <span className={`live-pill ${isConnected ? '' : 'offline'}`}>
          <span className="live-dot" />
          {isConnected ? 'Live Sync' : 'Offline'}
        </span>

        {user && (
          <>
            <span className="user-chip">
              <User size={15} color="#22d3ee" />
              {user}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleLogout}
              title="Switch User"
            >
              <LogOut size={15} />
              Switch
            </button>
          </>
        )}
      </div>
    </header>
  );
}
