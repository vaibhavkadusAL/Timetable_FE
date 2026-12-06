import React, { useState } from 'react';
import { Users, Plus, Trash2, BookOpen, Clock, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export default function FacultyView({ faculty, subjects, batches, onRefreshData }) {
  const [newFaculty, setNewFaculty] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
    designation: 'Assistant Professor',
    department: 'Computer Science',
    role: 'ROLE_TEACHER'
  });

  const [mappingModalFaculty, setMappingModalFaculty] = useState(null);
  const [newMapping, setNewMapping] = useState({
    subjectId: '',
    batchId: '',
    sessionType: 'LECTURE',
    preferredDay: 'MONDAY',
    preferredPeriodNumber: 1,
    preferenceNote: 'Prefers morning session'
  });

  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const notify = (msg) => {
    setSuccessMsg(msg);
    setErrorMsg(null);
    setTimeout(() => setSuccessMsg(null), 4000);
  };
  const notifyErr = (err) => {
    setErrorMsg(err.message || String(err));
    setSuccessMsg(null);
    setTimeout(() => setErrorMsg(null), 5000);
  };

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    try {
      await api.createFaculty(newFaculty);
      setNewFaculty({
        username: '',
        password: '',
        fullName: '',
        email: '',
        designation: 'Assistant Professor',
        department: 'Computer Science',
        role: 'ROLE_TEACHER'
      });
      notify('Teacher account registered successfully.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleDeleteFaculty = async (id) => {
    if (!window.confirm('Delete this faculty account?')) return;
    try {
      await api.deleteFaculty(id);
      notify('Faculty member removed.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleOpenMappingModal = (f) => {
    setMappingModalFaculty(f);
    setNewMapping({
      subjectId: subjects?.[0]?.id || '',
      batchId: batches?.[0]?.id || '',
      sessionType: 'LECTURE',
      preferredDay: 'MONDAY',
      preferredPeriodNumber: 1,
      preferenceNote: ''
    });
  };

  const handleSaveMapping = async (e) => {
    e.preventDefault();
    if (!mappingModalFaculty || !newMapping.subjectId || !newMapping.batchId) return;

    try {
      const payload = {
        faculty: { id: mappingModalFaculty.id },
        subject: { id: parseInt(newMapping.subjectId) },
        batchSection: { id: parseInt(newMapping.batchId) },
        sessionType: newMapping.sessionType,
        preferredDay: newMapping.preferredDay,
        preferredPeriodNumber: parseInt(newMapping.preferredPeriodNumber) || null,
        preferenceNote: newMapping.preferenceNote
      };
      await api.saveFacultyMapping(payload);
      notify(`Assigned subject to ${mappingModalFaculty.fullName}`);
      setMappingModalFaculty(null);
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2>Faculty & Teaching Staff Management</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Add and manage teacher accounts, view assigned subject portfolios, and configure teaching slots.
            </p>
          </div>
          <span className="badge badge-success">
            <Users size={14} /> Total Staff: {faculty?.length || 0}
          </span>
        </div>

        {successMsg && (
          <div className="badge badge-success" style={{ marginTop: '14px', width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
            <CheckCircle2 size={16} /> {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="badge badge-danger" style={{ marginTop: '14px', width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
            <AlertCircle size={16} /> {errorMsg}
          </div>
        )}
      </div>

      <div className="responsive-split-aside">
        {/* Add Faculty Form */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '14px' }}>Add Teacher Account</h3>
          <form onSubmit={handleAddFaculty}>
            <div className="form-group">
              <label className="form-label">Full Name & Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Dr. Rajesh Kumar"
                required
                value={newFaculty.fullName}
                onChange={(e) => setNewFaculty({ ...newFaculty, fullName: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Username *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. rajesh.kumar"
                required
                value={newFaculty.username}
                onChange={(e) => setNewFaculty({ ...newFaculty, username: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="rajesh@amsaoverseas.edu"
                value={newFaculty.email}
                onChange={(e) => setNewFaculty({ ...newFaculty, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Designation</label>
              <select
                className="form-select"
                value={newFaculty.designation}
                onChange={(e) => setNewFaculty({ ...newFaculty, designation: e.target.value })}
              >
                <option value="Professor">Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Lecturer / Lab Instructor">Lecturer / Lab Instructor</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Initial Password *</label>
              <input
                type="password"
                className="form-input"
                placeholder="Min 10 chars (upper, lower, number, symbol)"
                required
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                value={newFaculty.password}
                onChange={(e) => setNewFaculty({ ...newFaculty, password: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <input
                type="text"
                className="form-input"
                value={newFaculty.department}
                onChange={(e) => setNewFaculty({ ...newFaculty, department: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
              <Plus size={16} /> Create Teacher Account
            </button>
          </form>
        </div>

        {/* Faculty Cards Directory */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '16px' }}>Registered Teaching Faculty Directory</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '16px' }}>
            {faculty?.map((f) => (
              <div key={f.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <div className="user-avatar" style={{ width: '40px', height: '40px' }}>
                      {f.fullName.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{f.fullName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)', fontWeight: 600 }}>
                        {f.designation}
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Dept: {f.department || 'Computer Science'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Username: <code style={{ color: 'var(--text-primary)' }}>{f.username}</code>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                  <button
                    onClick={() => handleOpenMappingModal(f)}
                    className="btn btn-outline btn-sm"
                  >
                    <BookOpen size={13} /> Assign Subject
                  </button>

                  {f.role !== 'ROLE_SUPER_USER' && (
                    <button
                      onClick={() => handleDeleteFaculty(f.id)}
                      className="btn-icon btn-secondary"
                      style={{ color: 'var(--danger)', width: '32px', height: '32px' }}
                      title="Delete Faculty"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subject Assignment Modal */}
      {mappingModalFaculty && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Assign Subject & Slot to {mappingModalFaculty.fullName}</h3>
              <button className="btn-icon btn-secondary" onClick={() => setMappingModalFaculty(null)}>×</button>
            </div>
            <form onSubmit={handleSaveMapping}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Subject *</label>
                  <select
                    className="form-select"
                    value={newMapping.subjectId}
                    onChange={(e) => setNewMapping({ ...newMapping, subjectId: e.target.value })}
                    required
                  >
                    {subjects?.map((s) => (
                      <option key={s.id} value={s.id}>{s.subjectCode}: {s.subjectName} ({s.course})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Target Batch / Class *</label>
                  <select
                    className="form-select"
                    value={newMapping.batchId}
                    onChange={(e) => setNewMapping({ ...newMapping, batchId: e.target.value })}
                    required
                  >
                    {batches?.map((b) => (
                      <option key={b.id} value={b.id}>{b.batchName}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Session Type</label>
                  <select
                    className="form-select"
                    value={newMapping.sessionType}
                    onChange={(e) => setNewMapping({ ...newMapping, sessionType: e.target.value })}
                  >
                    <option value="LECTURE">Theory Lecture (1-hour block)</option>
                    <option value="PRACTICAL">Lab Practical (2-hour block)</option>
                  </select>
                </div>

                <div style={{ background: 'var(--bg-glass)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginTop: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <Clock size={15} color="var(--warning)" />
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Preferred Slot</span>
                    <span className="badge badge-warning" style={{ fontSize: '0.68rem' }}>Preferred, Not Guaranteed</span>
                  </div>

                  <div className="responsive-form-2col" style={{ gap: '10px' }}>
                    <div>
                      <label className="form-label">Preferred Day</label>
                      <select
                        className="form-select"
                        value={newMapping.preferredDay}
                        onChange={(e) => setNewMapping({ ...newMapping, preferredDay: e.target.value })}
                      >
                        <option value="MONDAY">Monday</option>
                        <option value="TUESDAY">Tuesday</option>
                        <option value="WEDNESDAY">Wednesday</option>
                        <option value="THURSDAY">Thursday</option>
                        <option value="FRIDAY">Friday</option>
                        <option value="SATURDAY">Saturday</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Preferred Period</label>
                      <select
                        className="form-select"
                        value={newMapping.preferredPeriodNumber}
                        onChange={(e) => setNewMapping({ ...newMapping, preferredPeriodNumber: e.target.value })}
                      >
                        <option value="1">Period 1 (09:00 - 10:00)</option>
                        <option value="2">Period 2 (10:00 - 11:00)</option>
                        <option value="3">Period 3 (11:15 - 12:15)</option>
                        <option value="4">Period 4 (12:15 - 13:15)</option>
                        <option value="5">Period 5 (14:00 - 15:00)</option>
                        <option value="6">Period 6 (15:00 - 16:00)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setMappingModalFaculty(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
