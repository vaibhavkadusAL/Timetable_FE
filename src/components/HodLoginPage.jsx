import React, { useState } from 'react';
import { Shield, Lock, User, ArrowRight, CheckCircle2, AlertCircle, Sparkles, School, GraduationCap } from 'lucide-react';
import { api } from '../services/api';

export default function HodLoginPage({ onLoginSuccess, onNavigate }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await api.loginHod(username, password);
      onLoginSuccess(user);
    } catch (err) {
      setError(err.message || 'HOD authorization failed. Ensure you have administrator or academic coordinator privileges.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="login-portal-wrapper" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at top right, rgba(99, 102, 241, 0.15), transparent 60%), radial-gradient(ellipse at bottom left, rgba(14, 165, 233, 0.12), transparent 60%), var(--bg-primary, #0f172a)',
      padding: 'clamp(12px, 4vw, 24px)'
    }}>
      <div style={{
        maxWidth: '480px',
        width: '100%',
        background: 'var(--bg-card, #1e293b)',
        borderRadius: '16px',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 30px rgba(99, 102, 241, 0.2)',
        overflow: 'hidden'
      }}>
        {/* Header Ribbon */}
        <div style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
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
            <Shield size={28} color="#ffffff" />
          </div>
          <span style={{ fontSize: '0.75rem', letterSpacing: '2px', textTransform: 'uppercase', opacity: 0.9, fontWeight: 700 }}>
            AMSA OVERSEAS ACADEMIC PLATFORM
          </span>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '6px 0 0', letterSpacing: '-0.5px' }}>
            HOD / Academic Coordinator Login
          </h1>
          <p style={{ fontSize: '0.85rem', opacity: 0.85, margin: '6px 0 0' }}>
            Master Data, Constraint Solver & Institution Administration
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
                Admin / HOD Username
              </label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. admin"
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
                background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                boxShadow: '0 4px 14px rgba(79, 70, 229, 0.4)',
                marginTop: '4px'
              }}
            >
              {loading ? 'Authenticating...' : (
                <>
                  <span>Sign In as HOD / Admin</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill */}
          <div style={{ marginTop: '24px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px dashed #334155' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Quick Demo Account:
            </span>
            <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleDemoFill('admin', 'admin123')}
                style={{
                  flex: 1,
                  padding: '6px 10px',
                  background: 'rgba(99, 102, 241, 0.2)',
                  border: '1px solid rgba(99, 102, 241, 0.4)',
                  borderRadius: '6px',
                  color: '#c7d2fe',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                👑 HOD: admin / admin123
              </button>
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
                onClick={() => onNavigate('teacher-login')}
                style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 4px' }}
              >
                <GraduationCap size={15} />
                <span>Teacher / Faculty Login</span>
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
