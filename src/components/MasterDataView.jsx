import React, { useState } from 'react';
import {
  Building2,
  FlaskConical,
  BookOpen,
  Layers,
  Clock,
  Plus,
  Trash2,
  Edit2,
  Save,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';

export default function MasterDataView({
  rooms,
  labs,
  batches,
  subjects,
  periods,
  allocations,
  onRefreshData
}) {
  const [activeSubTab, setActiveSubTab] = useState('rooms');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Modal / Form state for Rooms
  const [newRoom, setNewRoom] = useState({ roomNumber: '', building: 'Main Academic Block', floor: 1, capacity: 60, roomType: 'CLASSROOM' });
  const [newLab, setNewLab] = useState({ labName: '', building: 'Main Academic Block', floor: 1, capacity: 50, labType: 'COMPUTER_LAB' });
  const [newSubject, setNewSubject] = useState({ subjectCode: '', subjectName: '', course: 'BCA', semester: 3, department: 'Computer Science', practicalSupported: true });
  const [newBatch, setNewBatch] = useState({ course: 'BCA', semester: 3, section: 'A', batchName: 'BCA 3rd Sem - Sec A', studentCount: 45, minWeeklyHours: 20, maxWeeklyHours: 35 });
  const [newAlloc, setNewAlloc] = useState({ subjectId: '', batchId: '', lectureHours: 3, practicalHours: 2 });

  const notify = (msg) => {
    setSuccessMsg(msg);
    setErrorMsg(null);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const notifyErr = (err) => {
    setErrorMsg(err.message || String(err));
    setSuccessMsg(null);
    setTimeout(() => setErrorMsg(null), 6000);
  };

  // --- Handlers ---
  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      await api.createRoom(newRoom);
      setNewRoom({ roomNumber: '', building: 'Main Academic Block', floor: 1, capacity: 60, roomType: 'CLASSROOM' });
      notify('Classroom added successfully.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm('Delete this classroom?')) return;
    try {
      await api.deleteRoom(id);
      notify('Room deleted.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleAddLab = async (e) => {
    e.preventDefault();
    try {
      await api.createLab(newLab);
      setNewLab({ labName: '', building: 'Main Academic Block', floor: 1, capacity: 50, labType: 'COMPUTER_LAB' });
      notify('Laboratory added successfully.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleDeleteLab = async (id) => {
    if (!window.confirm('Delete this lab?')) return;
    try {
      await api.deleteLab(id);
      notify('Lab deleted.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    try {
      await api.createSubject(newSubject);
      setNewSubject({ subjectCode: '', subjectName: '', course: 'BCA', semester: 3, department: 'Computer Science', practicalSupported: true });
      notify('Subject added to catalog.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    try {
      await api.deleteSubject(id);
      notify('Subject deleted.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleAddBatch = async (e) => {
    e.preventDefault();
    try {
      await api.createBatch(newBatch);
      setNewBatch({ course: 'BCA', semester: 3, section: 'A', batchName: '', studentCount: 45, minWeeklyHours: 20, maxWeeklyHours: 35 });
      notify('Student batch added.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleDeleteBatch = async (id) => {
    if (!window.confirm('Delete this batch?')) return;
    try {
      await api.deleteBatch(id);
      notify('Batch deleted.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleSaveAlloc = async (e) => {
    e.preventDefault();
    if (!newAlloc.subjectId || !newAlloc.batchId) {
      notifyErr(new Error('Please select both a Subject and a Batch.'));
      return;
    }
    try {
      const payload = {
        subject: { id: parseInt(newAlloc.subjectId) },
        batchSection: { id: parseInt(newAlloc.batchId) },
        requiredWeeklyLectureHours: parseInt(newAlloc.lectureHours),
        requiredWeeklyPracticalHours: parseInt(newAlloc.practicalHours)
      };
      await api.saveAllocation(payload);
      notify('Subject hours allocated successfully.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  const handleDeleteAlloc = async (id) => {
    try {
      await api.deleteAllocation(id);
      notify('Allocation removed.');
      onRefreshData();
    } catch (err) {
      notifyErr(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner & Tab Selectors */}
      <div className="glass-panel" style={{ padding: '18px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2>Master Data Configuration Studio</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Configure classrooms, specialized laboratories, student batches, curriculum subjects, and weekly hour quotas.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${activeSubTab === 'rooms' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab('rooms')}
            >
              <Building2 size={15} /> Classrooms ({rooms?.length || 0})
            </button>
            <button
              className={`btn btn-sm ${activeSubTab === 'labs' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab('labs')}
            >
              <FlaskConical size={15} /> Laboratories ({labs?.length || 0})
            </button>
            <button
              className={`btn btn-sm ${activeSubTab === 'batches' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab('batches')}
            >
              <Layers size={15} /> Batches & Classes ({batches?.length || 0})
            </button>
            <button
              className={`btn btn-sm ${activeSubTab === 'subjects' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab('subjects')}
            >
              <BookOpen size={15} /> Subjects ({subjects?.length || 0})
            </button>
            <button
              className={`btn btn-sm ${activeSubTab === 'allocations' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab('allocations')}
            >
              <Clock size={15} /> Hour Allocations ({allocations?.length || 0})
            </button>
            <button
              className={`btn btn-sm ${activeSubTab === 'periods' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSubTab('periods')}
            >
              <Clock size={15} /> Period Timing ({periods?.length || 0})
            </button>
          </div>
        </div>

        {successMsg && (
          <div className="badge badge-success" style={{ marginTop: '14px', width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
            <CheckCircle2 size={16} /> {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="badge badge-danger" style={{ marginTop: '14px', width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
            <AlertCircle size={16} /> {errorMsg}
          </div>
        )}
      </div>

      {/* --- TAB 1: ROOMS --- */}
      {activeSubTab === 'rooms' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 360px) 1fr', gap: '24px' }}>
          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Add New Classroom</h3>
            <form onSubmit={handleAddRoom}>
              <div className="form-group">
                <label className="form-label">Room Number / Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Room 101, CR-204"
                  required
                  value={newRoom.roomNumber}
                  onChange={(e) => setNewRoom({ ...newRoom, roomNumber: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Building / Block *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Main Academic Block"
                  required
                  value={newRoom.building}
                  onChange={(e) => setNewRoom({ ...newRoom, building: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Floor</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newRoom.floor}
                    onChange={(e) => setNewRoom({ ...newRoom, floor: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity (Seats) *</label>
                  <input
                    type="number"
                    className="form-input"
                    required
                    value={newRoom.capacity}
                    onChange={(e) => setNewRoom({ ...newRoom, capacity: parseInt(e.target.value) || 60 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Room Type</label>
                <select
                  className="form-select"
                  value={newRoom.roomType}
                  onChange={(e) => setNewRoom({ ...newRoom, roomType: e.target.value })}
                >
                  <option value="CLASSROOM">Standard Classroom</option>
                  <option value="SEMINAR_HALL">Seminar Hall</option>
                  <option value="AUDITORIUM">Auditorium</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                <Plus size={16} /> Add Classroom
              </button>
            </form>
          </div>

          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Configured Classrooms ({rooms?.length || 0})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
              {rooms?.map((r) => (
                <div key={r.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>{r.roomNumber}</span>
                      <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>Cap: {r.capacity}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {r.building} • Floor {r.floor}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Type: {r.roomType}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                    <button
                      onClick={() => handleDeleteRoom(r.id)}
                      className="btn-icon btn-secondary"
                      style={{ color: 'var(--danger)', width: '32px', height: '32px' }}
                      title="Delete Room"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 2: LABS --- */}
      {activeSubTab === 'labs' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 360px) 1fr', gap: '24px' }}>
          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Add Specialized Lab</h3>
            <form onSubmit={handleAddLab}>
              <div className="form-group">
                <label className="form-label">Lab Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Computer Lab 1, AI Lab"
                  required
                  value={newLab.labName}
                  onChange={(e) => setNewLab({ ...newLab, labName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Building / Block *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. IT Complex"
                  required
                  value={newLab.building}
                  onChange={(e) => setNewLab({ ...newLab, building: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Floor</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newLab.floor}
                    onChange={(e) => setNewLab({ ...newLab, floor: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity (Seats) *</label>
                  <input
                    type="number"
                    className="form-input"
                    required
                    value={newLab.capacity}
                    onChange={(e) => setNewLab({ ...newLab, capacity: parseInt(e.target.value) || 50 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Lab Type</label>
                <select
                  className="form-select"
                  value={newLab.labType}
                  onChange={(e) => setNewLab({ ...newLab, labType: e.target.value })}
                >
                  <option value="COMPUTER_LAB">Computer Lab</option>
                  <option value="ADVANCED_AI_LAB">Advanced AI & Robotics Lab</option>
                  <option value="ELECTRONICS_LAB">Electronics & IoT Lab</option>
                  <option value="SOFTWARE_LAB">Software Engineering Lab</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                <Plus size={16} /> Add Laboratory
              </button>
            </form>
          </div>

          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Configured Laboratories ({labs?.length || 0})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
              {labs?.map((l) => (
                <div key={l.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderLeft: '4px solid var(--purple)' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>{l.labName}</span>
                      <span className="badge badge-purple" style={{ fontSize: '0.7rem' }}>Cap: {l.capacity}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {l.building} • Floor {l.floor}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Type: {l.labType}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                    <button
                      onClick={() => handleDeleteLab(l.id)}
                      className="btn-icon btn-secondary"
                      style={{ color: 'var(--danger)', width: '32px', height: '32px' }}
                      title="Delete Lab"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 3: BATCHES --- */}
      {activeSubTab === 'batches' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 360px) 1fr', gap: '24px' }}>
          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Add Student Batch / Section</h3>
            <form onSubmit={handleAddBatch}>
              <div className="form-group">
                <label className="form-label">Course / Degree *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. BCA, B.Tech CSE, MCA"
                  required
                  value={newBatch.course}
                  onChange={(e) => {
                    const c = e.target.value;
                    setNewBatch({ ...newBatch, course: c, batchName: `${c} ${newBatch.semester}th Sem - Sec ${newBatch.section}` });
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newBatch.semester}
                    onChange={(e) => {
                      const sem = parseInt(e.target.value) || 1;
                      setNewBatch({ ...newBatch, semester: sem, batchName: `${newBatch.course} ${sem}th Sem - Sec ${newBatch.section}` });
                    }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Section</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newBatch.section}
                    onChange={(e) => {
                      const sec = e.target.value;
                      setNewBatch({ ...newBatch, section: sec, batchName: `${newBatch.course} ${newBatch.semester}th Sem - Sec ${sec}` });
                    }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Batch Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={newBatch.batchName}
                  onChange={(e) => setNewBatch({ ...newBatch, batchName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Student Strength (Count) *</label>
                <input
                  type="number"
                  className="form-input"
                  value={newBatch.studentCount}
                  onChange={(e) => setNewBatch({ ...newBatch, studentCount: parseInt(e.target.value) || 45 })}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                <Plus size={16} /> Add Batch Section
              </button>
            </form>
          </div>

          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Active Student Batches ({batches?.length || 0})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
              {batches?.map((b) => (
                <div key={b.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>{b.batchName}</span>
                      <span className="badge badge-warning" style={{ fontSize: '0.72rem' }}>{b.studentCount} Students</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                      Course: <strong>{b.course}</strong> • Semester {b.semester} (Sec {b.section})
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Weekly Hours Range: {b.minWeeklyHours}h - {b.maxWeeklyHours}h
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                    <button
                      onClick={() => handleDeleteBatch(b.id)}
                      className="btn-icon btn-secondary"
                      style={{ color: 'var(--danger)', width: '32px', height: '32px' }}
                      title="Delete Batch"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 4: SUBJECTS --- */}
      {activeSubTab === 'subjects' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 360px) 1fr', gap: '24px' }}>
          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Add New Subject</h3>
            <form onSubmit={handleAddSubject}>
              <div className="form-group">
                <label className="form-label">Subject Code *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. BCA-301, CS-501"
                  required
                  value={newSubject.subjectCode}
                  onChange={(e) => setNewSubject({ ...newSubject, subjectCode: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Subject Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Core Java Programming"
                  required
                  value={newSubject.subjectName}
                  onChange={(e) => setNewSubject({ ...newSubject, subjectName: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Course</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newSubject.course}
                    onChange={(e) => setNewSubject({ ...newSubject, course: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newSubject.semester}
                    onChange={(e) => setNewSubject({ ...newSubject, semester: parseInt(e.target.value) || 1 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Department</label>
                <input
                  type="text"
                  className="form-input"
                  value={newSubject.department}
                  onChange={(e) => setNewSubject({ ...newSubject, department: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  id="chk-practical"
                  checked={newSubject.practicalSupported}
                  onChange={(e) => setNewSubject({ ...newSubject, practicalSupported: e.target.checked })}
                  style={{ width: '18px', height: '18px' }}
                />
                <label htmlFor="chk-practical" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
                  Includes Lab / Practical Sessions
                </label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                <Plus size={16} /> Add Subject
              </button>
            </form>
          </div>

          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Curriculum Subject Catalog ({subjects?.length || 0})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
              {subjects?.map((s) => (
                <div key={s.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span className="badge badge-info">{s.subjectCode}</span>
                      {s.practicalSupported && <span className="badge badge-purple">Lab Block</span>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', marginTop: '8px' }}>
                      {s.subjectName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {s.course} • Semester {s.semester} • {s.department}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
                    <button
                      onClick={() => handleDeleteSubject(s.id)}
                      className="btn-icon btn-secondary"
                      style={{ color: 'var(--danger)', width: '32px', height: '32px' }}
                      title="Delete Subject"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 5: ALLOCATIONS --- */}
      {activeSubTab === 'allocations' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 380px) 1fr', gap: '24px' }}>
          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Set Weekly Subject Hours</h3>
            <form onSubmit={handleSaveAlloc}>
              <div className="form-group">
                <label className="form-label">Select Subject *</label>
                <select
                  className="form-select"
                  value={newAlloc.subjectId}
                  onChange={(e) => setNewAlloc({ ...newAlloc, subjectId: e.target.value })}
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
                <label className="form-label">Select Target Batch / Class *</label>
                <select
                  className="form-select"
                  value={newAlloc.batchId}
                  onChange={(e) => setNewAlloc({ ...newAlloc, batchId: e.target.value })}
                  required
                >
                  <option value="">-- Choose Batch --</option>
                  {batches?.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batchName} ({b.studentCount} students)
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Weekly Lecture Hours (1h)</label>
                  <input
                    type="number"
                    className="form-input"
                    min="0"
                    max="10"
                    value={newAlloc.lectureHours}
                    onChange={(e) => setNewAlloc({ ...newAlloc, lectureHours: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Weekly Practical Hours (2h)</label>
                  <input
                    type="number"
                    className="form-input"
                    min="0"
                    max="10"
                    value={newAlloc.practicalHours}
                    onChange={(e) => setNewAlloc({ ...newAlloc, practicalHours: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                <Save size={16} /> Save Hour Allocation
              </button>
            </form>
          </div>

          <div className="glass-panel">
            <h3 style={{ marginBottom: '14px' }}>Subject-Hour Quotas Per Class ({allocations?.length || 0})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {allocations?.map((a) => (
                <div key={a.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      {a.subject?.subjectCode}: {a.subject?.subjectName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Batch: <strong>{a.batchSection?.batchName}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className="badge badge-info">Theory: {a.requiredWeeklyLectureHours}h/wk</span>
                    <span className="badge badge-purple">Practical: {a.requiredWeeklyPracticalHours}h/wk</span>
                    <span className="badge badge-success">Total: {a.totalRequiredHours}h</span>
                    <button
                      onClick={() => handleDeleteAlloc(a.id)}
                      className="btn-icon btn-secondary"
                      style={{ color: 'var(--danger)', width: '32px', height: '32px' }}
                      title="Delete Allocation"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 6: PERIOD TIMINGS --- */}
      {activeSubTab === 'periods' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3>Institutional Period & Timing Schedule</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Standard academic daily timetable structure (6 working days: Monday to Saturday).
              </p>
            </div>
            <span className="badge badge-success">6 Working Days / 6 Periods Daily</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
            {['Period 1 (09:00 - 10:00)', 'Period 2 (10:00 - 11:00)', 'Period 3 (11:15 - 12:15)', 'Period 4 (12:15 - 13:15)', 'Period 5 (14:00 - 15:00)', 'Period 6 (15:00 - 16:00)'].map((p, idx) => (
              <div key={idx} className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{p}</span>
                  <span className="badge badge-info">{idx < 4 ? 'Morning Block' : 'Afternoon Block'}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                  Lecture slot: 1 Hour | Practical slot: 2 Hours continuous block (Periods 5-6)
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
