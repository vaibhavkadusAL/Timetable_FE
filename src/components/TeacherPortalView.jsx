import React, { useState, useEffect } from 'react';
import { UserCheck, BookOpen, Clock, Plus, Trash2, Save, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { api } from '../services/api';

export default function TeacherPortalView({ currentUser, subjects, batches }) {
  const [myMappings, setMyMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Form to add a new declaration
  const [newDecl, setNewDecl] = useState({
    subjectId: '',
    batchId: '',
    sessionType: 'LECTURE',
    preferredDay: 'MONDAY',
    preferredPeriodNumber: 1,
    preferenceNote: ''
  });

  const loadMyMappings = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    try {
      const data = await api.getFacultyMappings(currentUser.id);
      setMyMappings(data || []);
      if (subjects?.length && !newDecl.subjectId) {
        setNewDecl((prev) => ({ ...prev, subjectId: subjects[0].id, batchId: batches?.[0]?.id || '' }));
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyMappings();
  }, [currentUser]);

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

  const handleAddDeclaration = async (e) => {
    e.preventDefault();
    if (!newDecl.subjectId || !newDecl.batchId) {
      notifyErr(new Error('Please select both a Subject and a Batch.'));
      return;
    }
    try {
      const payload = {
        faculty: { id: currentUser.id },
        subject: { id: parseInt(newDecl.subjectId) },
        batchSection: { id: parseInt(newDecl.batchId) },
        sessionType: newDecl.sessionType,
        preferredDay: newDecl.preferredDay,
        preferredPeriodNumber: parseInt(newDecl.preferredPeriodNumber) || null,
        preferenceNote: newDecl.preferenceNote
      };
      await api.saveFacultyMapping(payload);
      notify('Subject and slot preference declared successfully.');
      loadMyMappings();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleDeleteDeclaration = async (id) => {
    try {
      await api.deleteFacultyMapping(id);
      notify('Mapping removed.');
      loadMyMappings();
    } catch (err) {
      notifyErr(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2>Teacher Self-Service Portal</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Welcome <strong>{currentUser?.fullName}</strong>. Declare the subjects, practicals, and classes you handle, and submit your preferred teaching slots.
            </p>
          </div>
          <span className="badge badge-purple">
            <UserCheck size={14} /> Teacher Account: {currentUser?.username}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', padding: '12px 16px', borderRadius: 'var(--radius-md)', marginTop: '16px' }}>
          <Info size={18} color="#3b82f6" />
          <span style={{ fontSize: '0.85rem', color: '#93c5fd' }}>
            <strong>Note:</strong> Preferred time slots are honored as soft constraints by the timetable generation engine whenever mathematically feasible without creating clashes.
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

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 380px) 1fr', gap: '24px' }}>
        {/* Form: Declare Subject & Preferred Slot */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '16px' }}>Declare Subject & Slot Preference</h3>
          <form onSubmit={handleAddDeclaration}>
            <div className="form-group">
              <label className="form-label">Subject Taught *</label>
              <select
                className="form-select"
                value={newDecl.subjectId}
                onChange={(e) => setNewDecl({ ...newDecl, subjectId: e.target.value })}
                required
              >
                <option value="">-- Choose Subject --</option>
                {subjects?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.subjectCode}: {s.subjectName} ({s.course} Sem {s.semester})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Target Batch / Class *</label>
              <select
                className="form-select"
                value={newDecl.batchId}
                onChange={(e) => setNewDecl({ ...newDecl, batchId: e.target.value })}
                required
              >
                <option value="">-- Choose Batch --</option>
                {batches?.map((b) => (
                  <option key={b.id} value={b.id}>{b.batchName}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Session Type</label>
              <select
                className="form-select"
                value={newDecl.sessionType}
                onChange={(e) => setNewDecl({ ...newDecl, sessionType: e.target.value })}
              >
                <option value="LECTURE">Theory Lecture (1-hour block)</option>
                <option value="PRACTICAL">Lab Practical (2-hour block)</option>
              </select>
            </div>

            <div style={{ background: 'var(--bg-glass)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', margin: '14px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={15} color="var(--warning)" /> Preferred Timing
                </span>
                <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>
                  Preferred, not guaranteed
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">Preferred Day</label>
                  <select
                    className="form-select"
                    value={newDecl.preferredDay}
                    onChange={(e) => setNewDecl({ ...newDecl, preferredDay: e.target.value })}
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
                    value={newDecl.preferredPeriodNumber}
                    onChange={(e) => setNewDecl({ ...newDecl, preferredPeriodNumber: e.target.value })}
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

            <div className="form-group">
              <label className="form-label">Special Notes / Requests</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Prefers morning theory sessions"
                value={newDecl.preferenceNote}
                onChange={(e) => setNewDecl({ ...newDecl, preferenceNote: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
              <Plus size={16} /> Submit Declaration
            </button>
          </form>
        </div>

        {/* Declared Mappings List */}
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3>My Active Subject Portfolios ({myMappings.length})</h3>
            <span className="badge badge-info">Registered Declarations</span>
          </div>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading preferences...</div>
          ) : myMappings.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
              No subjects declared yet. Use the form on the left to declare your teaching subjects and preferred slots.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {myMappings.map((m) => (
                <div key={m.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderLeft: m.sessionType === 'PRACTICAL' ? '4px solid var(--purple)' : '4px solid var(--accent-primary)' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>{m.subject?.subjectName}</span>
                      <span className="badge badge-info">{m.subject?.subjectCode}</span>
                      <span className={m.sessionType === 'PRACTICAL' ? 'badge badge-purple' : 'badge badge-success'}>
                        {m.sessionType}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Batch: <strong>{m.batchSection?.batchName}</strong>
                    </div>

                    {m.preferredDay && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--warning)', marginTop: '6px' }}>
                        <Clock size={13} />
                        <span>Preferred Slot: {m.preferredDay} Period {m.preferredPeriodNumber}</span>
                        <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Preferred, not guaranteed</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteDeclaration(m.id)}
                    className="btn-icon btn-secondary"
                    style={{ color: 'var(--danger)', width: '34px', height: '34px' }}
                    title="Remove declaration"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
