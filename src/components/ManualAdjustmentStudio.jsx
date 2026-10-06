import React, { useState, useEffect } from 'react';
import { Sliders, Move, AlertTriangle, CheckCircle2, ShieldAlert, ArrowRight, Lock } from 'lucide-react';
import { api } from '../services/api';

export default function ManualAdjustmentStudio({ batches, faculty, rooms, labs, onRefreshData }) {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [targetDay, setTargetDay] = useState('MONDAY');
  const [targetPeriod, setTargetPeriod] = useState(1);
  const [targetRoomId, setTargetRoomId] = useState('');
  const [targetLabId, setTargetLabId] = useState('');
  const [forceOverride, setForceOverride] = useState(false);

  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState(null);
  const [conflictWarning, setConflictWarning] = useState(null);

  const loadSlots = async () => {
    setLoading(true);
    try {
      const data = await api.getTimetableSlots();
      setSlots(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlots();
  }, []);

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
    setTargetDay(slot.dayOfWeek);
    setTargetPeriod(slot.periodNumber);
    setTargetRoomId(slot.roomId || '');
    setTargetLabId(slot.labId || '');
    setConflictWarning(null);
    setSuccessMsg(null);
  };

  const handleExecuteMove = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setConflictWarning(null);
    setSuccessMsg(null);

    try {
      const payload = {
        entryId: selectedSlot.id,
        targetDay: targetDay,
        targetPeriodNumber: parseInt(targetPeriod),
        targetRoomId: targetRoomId ? parseInt(targetRoomId) : null,
        targetLabId: targetLabId ? parseInt(targetLabId) : null,
        forceOverride: forceOverride
      };

      const updated = await api.adjustSlot(payload);
      setSuccessMsg(`Session moved to ${targetDay} Period ${targetPeriod} (Locked)`);
      setSelectedSlot(null);
      loadSlots();
      onRefreshData();
    } catch (err) {
      setConflictWarning(err.message || String(err));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Banner */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2>Manual Timetable Adjustment Studio</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Post-generation overrides of specific sessions with real-time constraint clash validation.
            </p>
          </div>
          <span className="badge badge-warning">
            <ShieldAlert size={14} /> Live Conflict Verifier
          </span>
        </div>

        {successMsg && (
          <div className="badge badge-success" style={{ marginTop: '14px', width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
            <CheckCircle2 size={16} /> {successMsg}
          </div>
        )}
        {conflictWarning && (
          <div className="badge badge-danger" style={{ marginTop: '14px', width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
              <AlertTriangle size={18} /> HARD CONSTRAINT CONFLICT DETECTED:
            </div>
            <div style={{ fontSize: '0.85rem' }}>{conflictWarning}</div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr minmax(320px, 400px)', gap: '24px' }}>
        {/* Active Slots Explorer */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '16px' }}>Select Timetable Slot to Move / Swap ({slots.length})</h3>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading slots...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px', maxHeight: '600px', overflowY: 'auto' }}>
              {slots.map((s) => {
                const isSelected = selectedSlot?.id === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => handleSelectSlot(s)}
                    className="glass-card"
                    style={{
                      cursor: 'pointer',
                      border: isSelected ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-glass)',
                      borderLeft: s.sessionType === 'PRACTICAL' ? '4px solid var(--purple)' : '4px solid var(--accent-secondary)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{s.subjectName}</span>
                      <span className="badge badge-info" style={{ fontSize: '0.68rem' }}>
                        {s.dayOfWeek?.substring(0, 3)} P{s.periodNumber}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Batch: <strong>{s.batchName}</strong>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Faculty: {s.facultyName}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>
                        {s.roomNumber ? `🏛 ${s.roomNumber}` : `🧪 ${s.labName}`}
                      </span>
                      {s.locked && (
                        <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>
                          <Lock size={10} /> Locked
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Move Destination Configuration */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Move size={18} /> Reassign Slot
          </h3>

          {!selectedSlot ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
              Select any session from the left list to initiate a manual slot adjustment.
            </div>
          ) : (
            <form onSubmit={handleExecuteMove}>
              <div style={{ padding: '14px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-accent)', marginBottom: '16px' }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
                  {selectedSlot.subjectName}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {selectedSlot.batchName} • {selectedSlot.facultyName}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--accent-secondary)', marginTop: '4px' }}>
                  Current Slot: {selectedSlot.dayOfWeek} Period {selectedSlot.periodNumber}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Target Day *</label>
                <select
                  className="form-select"
                  value={targetDay}
                  onChange={(e) => setTargetDay(e.target.value)}
                >
                  <option value="MONDAY">Monday</option>
                  <option value="TUESDAY">Tuesday</option>
                  <option value="WEDNESDAY">Wednesday</option>
                  <option value="THURSDAY">Thursday</option>
                  <option value="FRIDAY">Friday</option>
                  <option value="SATURDAY">Saturday</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Target Period *</label>
                <select
                  className="form-select"
                  value={targetPeriod}
                  onChange={(e) => setTargetPeriod(e.target.value)}
                >
                  <option value="1">Period 1 (09:00 - 10:00)</option>
                  <option value="2">Period 2 (10:00 - 11:00)</option>
                  <option value="3">Period 3 (11:15 - 12:15)</option>
                  <option value="4">Period 4 (12:15 - 13:15)</option>
                  <option value="5">Period 5 (14:00 - 15:00)</option>
                  <option value="6">Period 6 (15:00 - 16:00)</option>
                </select>
              </div>

              {selectedSlot.sessionType === 'LECTURE' ? (
                <div className="form-group">
                  <label className="form-label">Target Classroom</label>
                  <select
                    className="form-select"
                    value={targetRoomId}
                    onChange={(e) => setTargetRoomId(e.target.value)}
                  >
                    <option value="">Keep current classroom</option>
                    {rooms?.map(r => (
                      <option key={r.id} value={r.id}>{r.roomNumber} ({r.building})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Target Laboratory</label>
                  <select
                    className="form-select"
                    value={targetLabId}
                    onChange={(e) => setTargetLabId(e.target.value)}
                  >
                    <option value="">Keep current lab</option>
                    {labs?.map(l => (
                      <option key={l.id} value={l.id}>{l.labName}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
                <input
                  type="checkbox"
                  id="chk-force"
                  checked={forceOverride}
                  onChange={(e) => setForceOverride(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                <label htmlFor="chk-force" className="form-label" style={{ margin: 0, cursor: 'pointer', fontSize: '0.8rem' }}>
                  Force override (allow potential double-booking)
                </label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                <CheckCircle2 size={16} /> Validate & Apply Move
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
