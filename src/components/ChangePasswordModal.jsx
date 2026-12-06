import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { KeyRound, Lock, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function ChangePasswordModal({ isOpen, onClose, onPasswordChanged }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      setSuccess(res?.message || 'Password updated cleanly. Signing out...');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        if (onPasswordChanged) onPasswordChanged();
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message || 'Unable to change password.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="change-pw-title">
      <div className="modal-content" style={{ maxWidth: '440px', width: '92%' }}>
        <div className="modal-header" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <KeyRound size={20} color="var(--accent-primary)" />
            <h3 id="change-pw-title" style={{ margin: 0, fontSize: '1.1rem' }}>Change Account Password</h3>
          </div>
          <button type="button" className="btn-icon btn-secondary" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="badge badge-danger" style={{ width: '100%', marginBottom: '12px', padding: '10px', justifyContent: 'flex-start' }}>
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="badge badge-success" style={{ width: '100%', marginBottom: '12px', padding: '10px', justifyContent: 'flex-start' }}>
                <CheckCircle2 size={15} />
                <span>{success}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Current Password *</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">New Strong Password *</label>
              <input
                type="password"
                className="form-input"
                required
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                placeholder="Min 10 chars, upper/lower, number & symbol"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password *</label>
              <input
                type="password"
                className="form-input"
                required
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer" style={{ justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
