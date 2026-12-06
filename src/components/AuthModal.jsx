import React, { useState } from 'react';
import { Shield, KeyRound, User, Lock, Mail, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('Assistant Professor');
  const [department, setDepartment] = useState('Computer Science');
  const [role, setRole] = useState('ROLE_TEACHER');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (isRegister) {
        const data = await api.register({
          username,
          password,
          fullName,
          email,
          designation,
          department,
          role
        });
        onLoginSuccess(data);
      } else {
        const data = await api.login(username, password);
        onLoginSuccess(data);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (user, pass) => {
    setUsername(user);
    setPassword(pass);
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.login(user, pass);
      onLoginSuccess(data);
    } catch (err) {
      setErrorMsg(err.message || 'Login failed');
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
                {isRegister ? 'Create New Faculty Account' : 'Sign in to access timetable & AI assistant'}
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

            {isRegister && (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name & Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Dr. Rajesh Kumar"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="rajesh@amsaoverseas.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <input
                    type="text"
                    className="form-input"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">Username *</label>
              <input
                type="text"
                className="form-input"
                required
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                id="login-password-input"
              />
            </div>

            {/* Quick Demo Accounts */}
            {!isRegister && (
              <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
                  QUICK ONE-CLICK DEMO LOGIN:
                </div>
                <div className="responsive-form-2col" style={{ gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '0.75rem', justifyContent: 'flex-start' }}
                    onClick={() => quickDemoLogin('admin', 'admin123')}
                  >
                    👑 HOD (Super User)
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '0.75rem', justifyContent: 'flex-start' }}
                    onClick={() => quickDemoLogin('abhishek', 'Teacher@123')}
                  >
                    👨‍🏫 Dr. Abhishek (Teacher)
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '0.75rem', justifyContent: 'flex-start' }}
                    onClick={() => quickDemoLogin('priya', 'Teacher@123')}
                  >
                    👩‍🏫 Prof. Priya (Teacher)
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '0.75rem', justifyContent: 'flex-start' }}
                    onClick={() => quickDemoLogin('rajesh', 'Teacher@123')}
                  >
                    👨‍🏫 Dr. Rajesh (Teacher)
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setIsRegister(!isRegister)}
            >
              {isRegister ? 'Back to Sign In' : 'Register New Faculty'}
            </button>

            <button type="submit" className="btn btn-primary" disabled={loading} id="btn-submit-auth">
              <span>{isRegister ? 'Register Account' : 'Sign In'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
