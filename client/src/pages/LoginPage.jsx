import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Users } from 'lucide-react';
import { api } from '../services/api';

const DEMO_USERS = ['Alice', 'Bob', 'Charlie'];

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submitLogin = async (nameToUse) => {
    const trimmed = nameToUse.trim();
    if (trimmed.length < 2) {
      setError('Please enter at least 2 characters.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { user } = await api.login(trimmed);
      onLogin(user.username);
      navigate('/theatre');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitLogin(username);
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h1>Welcome to CineSync</h1>
        <p className="login-subtitle">
          Enter a username for this browser tab to test real-time multi-user seat reservation.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              className="input-field"
              placeholder="e.g. Alice or Bob"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </div>

          {error && (
            <p style={{ color: '#fda4af', fontSize: '0.85rem', marginBottom: '0.85rem' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            <LogIn size={17} />
            {loading ? 'Joining Theatre...' : 'Enter Theatre'}
          </button>
        </form>

        <div className="quick-users">
          <div className="quick-users-label">
            <Users size={13} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
            Quick Demo Login (1-click per tab):
          </div>
          <div className="quick-user-chips">
            {DEMO_USERS.map((demoName) => (
              <button
                key={demoName}
                type="button"
                className="btn btn-secondary"
                onClick={() => submitLogin(demoName)}
                disabled={loading}
              >
                {demoName}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
