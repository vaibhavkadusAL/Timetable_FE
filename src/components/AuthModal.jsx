import React, { useState } from 'react';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const data = await api.login(username.trim(), password);
      onLoginSuccess(data);
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content" style={{ maxWidth: '480px' }}>
        <div className="modal-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-badge" style={{ width: '36px', height: '36px', fontSize: '1rem' }}>A</div>
            <div>
              <h3 style={{ fontSize: '1.2rem' }}>AMSA Academic Portal</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Sign in to access timetable &amp; AI assistant
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errorMsg && (
              <div className="badge badge-danger" style={{ width: '100%', marginBottom: '14px', padding: '10px' }}>
                <AlertCircle size={15} /> {errorMsg}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Username *</label>
              <input
                type="text"
                className="form-input"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                id="login-username-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                type="password"
                className="form-input"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                id="login-password-input"
              />
            </div>
          </div>

          <div className="modal-footer" style={{ justifyContent: 'flex-end', flexWrap: 'wrap', gap: '10px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading} id="btn-submit-auth">
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
