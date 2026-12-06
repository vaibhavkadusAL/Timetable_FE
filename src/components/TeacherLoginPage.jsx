import React, { useState } from 'react';
import { GraduationCap, Lock, User, ArrowRight, CheckCircle2, AlertCircle, Sparkles, School, Shield } from 'lucide-react';
import { api } from '../services/api';

export default function TeacherLoginPage({ onLoginSuccess, onNavigate }) {
  const [username, setUsername] = useState('abhishek');
  const [password, setPassword] = useState('Teacher@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await api.loginTeacher(username, password);
      onLoginSuccess(user);
    } catch (err) {
      setError(err.message || 'Teacher authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSelect = (u) => {
    setUsername(u);
    setPassword('Teacher@123');
  };

  return (
    <div className="login-portal-wrapper" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at top right, rgba(168, 85, 247, 0.15), transparent 60%), radial-gradient(ellipse at bottom left, rgba(236, 72, 153, 0.12), transparent 60%), var(--bg-primary, #0f172a)',
      padding: 'clamp(12px, 4vw, 24px)'
    }}>
      <div style={{
        maxWidth: '500px',
        width: '100%',
        background: 'var(--bg-card, #1e293b)',
        borderRadius: '16px',
        border: '1px solid rgba(168, 85, 247, 0.3)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 30px rgba(168, 85, 247, 0.2)',
        overflow: 'hidden'
      }}>
        {/* Header Ribbon */}
        <div style={{
          background: 'linear-gradient(135deg, #9333ea 0%, #c026d3 100%)',
          padding: 'clamp(20px, 5vw, 28px) clamp(16px, 4vw, 24px)',
          color: '#ffffff',
          textAlign: 'center',
          position: 'relative'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
            boxShadow: '0 8px 16px rgba(0,0,0,0.2)'
          }}>
            <GraduationCap size={28} color="#ffffff" />
          </div>
          <span style={{ fontSize: '0.75rem', letterSpacing: '2px', textTransform: 'uppercase', opacity: 0.9, fontWeight: 700 }}>
            AMSA OVERSEAS ACADEMIC PLATFORM
          </span>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '6px 0 0', letterSpacing: '-0.5px' }}>
            Teacher / Faculty Login
          </h1>
          <p style={{ fontSize: '0.85rem', opacity: 0.85, margin: '6px 0 0' }}>
            Personal Teaching Schedule, Preferences & Workload Portal
          </p>
        </div>

        {/* Form Body */}
        <div style={{ padding: 'clamp(18px, 4vw, 28px) clamp(16px, 4vw, 24px)' }}>
          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px 14px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '8px',
              color: '#fca5a5',
              fontSize: '0.85rem',
              marginBottom: '20px'
            }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '6px' }}>
                Faculty Username
              </label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. abhishek, priya, rajesh"
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px 10px 38px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color, #334155)',
                    background: 'var(--bg-input, #0f172a)',
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary, #94a3b8)', marginBottom: '6px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px 10px 38px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color, #334155)',
                    background: 'var(--bg-input, #0f172a)',
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: 'linear-gradient(135deg, #9333ea 0%, #c026d3 100%)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                boxShadow: '0 4px 14px rgba(168, 85, 247, 0.4)',
                marginTop: '4px'
              }}
            >
              {loading ? 'Authenticating...' : (
                <>
                  <span>Sign In as Faculty</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Faculty Selector */}
          <div style={{ marginTop: '24px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px dashed #334155' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Quick Demo Faculty (Password: Teacher@123):
            </span>
            <div className="responsive-form-3col" style={{ marginTop: '8px' }}>
              {[
                { name: 'Dr. Abhishek', user: 'abhishek' },
                { name: 'Prof. Priya', user: 'priya' },
                { name: 'Dr. Rajesh', user: 'rajesh' },
                { name: 'Prof. Sunita', user: 'sunita' },
                { name: 'Dr. Vikram', user: 'vikram' }
              ].map((f) => (
                <button
                  key={f.user}
                  type="button"
                  onClick={() => handleDemoSelect(f.user)}
                  style={{
                    padding: '6px 8px',
                    background: username === f.user ? 'rgba(168, 85, 247, 0.3)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${username === f.user ? '#c084fc' : '#334155'}`,
                    borderRadius: '6px',
                    color: username === f.user ? '#f3e8ff' : '#cbd5e1',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden'
                  }}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation Links */}
          <div style={{
            marginTop: '24px',
            paddingTop: '18px',
            borderTop: '1px solid #334155',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            textAlign: 'center',
            fontSize: '0.85rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '10px 14px' }}>
              <button
                onClick={() => onNavigate('hod-login')}
                style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 4px' }}
              >
                <Shield size={15} />
                <span>HOD / Academic Coordinator Login</span>
              </button>
              <button
                onClick={() => onNavigate('public-timetable')}
                style={{ background: 'none', border: 'none', color: '#34d399', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 4px' }}
              >
                <School size={15} />
                <span>Public Student Timetable</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
