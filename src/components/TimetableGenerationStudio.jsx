import React, { useState } from 'react';
import {
  Wand2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Clock,
  Sparkles,
  Sliders,
  RotateCcw,
  Layers,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';

export default function TimetableGenerationStudio({ onNavigate, onRefreshData }) {
  const [options, setOptions] = useState({
    honorTeacherPreferences: true,
    balanceDailyLoad: true,
    minimizeGaps: true
  });

  const [generating, setGenerating] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleGenerate = async () => {
    setGenerating(true);
    setLastResult(null);
    setErrorMsg(null);

    try {
      const result = await api.generateTimetable(options);
      setLastResult(result);
      if (result.success) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        onRefreshData();
      }
    } catch (err) {
      setErrorMsg(err.message || String(err));
    } finally {
      setGenerating(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset and clear the current timetable?')) return;
    try {
      await api.resetTimetable();
      setLastResult(null);
      alert('Timetable cleared.');
      onRefreshData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="page-stack">
      {/* Top Banner */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
        border: '1px solid var(--border-accent)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <span className="badge badge-success">
                <ShieldCheck size={14} /> Exact Constraint-Satisfaction Solver
              </span>
              <span className="badge badge-info">
                <Clock size={14} /> Backtracking Engine with Heuristics
              </span>
            </div>
            <h2>Automated Timetable Generation Studio</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '680px', fontSize: '0.92rem' }}>
              Solve thousands of scheduling constraints simultaneously. Produces a 100% conflict-free schedule for all teachers, batches, classrooms, and laboratories or provides actionable diagnostics on bottlenecks.
            </p>
          </div>

          <div className="hero-actions" style={{ display: 'flex', gap: '12px' }}>
            <button
              className="btn btn-outline"
              onClick={handleReset}
              style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
              title="Clear Active Schedule"
            >
              <RotateCcw size={16} /> Reset
            </button>
            <button
              className="btn btn-primary btn-lg"
              onClick={handleGenerate}
              disabled={generating}
              id="btn-run-generation"
            >
              {generating ? (
                <>
                  <Sparkles size={18} className="spin-animation" />
                  <span>Solving Constraints...</span>
                </>
              ) : (
                <>
                  <Wand2 size={18} />
                  <span>Generate Conflict-Free Timetable</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Constraint Options Grid */}
      <div className="responsive-split-wide">
        {/* Solver Configuration Panel */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={18} /> Solver Constraints & Weights
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '12px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-secondary)', marginBottom: '4px' }}>
                HARD CONSTRAINTS (Mandatory - 100% Enforced)
              </div>
              <ul style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '20px', lineHeight: 1.6 }}>
                <li>No teacher scheduled in two places simultaneously</li>
                <li>No student section double-booked in same period</li>
                <li>No classroom or lab double-booked</li>
                <li>Room & Lab capacities respect student batch size</li>
                <li>All subject weekly lecture & practical hours satisfied in full</li>
              </ul>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>SOFT CONSTRAINTS (Optimization Goals)</div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={options.honorTeacherPreferences}
                  onChange={(e) => setOptions({ ...options, honorTeacherPreferences: e.target.checked })}
                  style={{ marginTop: '3px', width: '16px', height: '16px' }}
                />
                <div>
                  <strong>Honor Teacher Preferred Slots</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Prioritize teacher requested time slots where feasible without conflict.
                  </div>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={options.balanceDailyLoad}
                  onChange={(e) => setOptions({ ...options, balanceDailyLoad: e.target.checked })}
                  style={{ marginTop: '3px', width: '16px', height: '16px' }}
                />
                <div>
                  <strong>Even Weekly Load Balancing</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Spread subject sessions evenly across weekdays rather than clustering.
                  </div>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={options.minimizeGaps}
                  onChange={(e) => setOptions({ ...options, minimizeGaps: e.target.checked })}
                  style={{ marginTop: '3px', width: '16px', height: '16px' }}
                />
                <div>
                  <strong>Minimize Idle Gaps</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Group class slots consecutively to avoid awkward free period fragmentation.
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Generation Result & Actionable Diagnostic Center */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '16px' }}>Generation Status & Result Diagnostics</h3>

          {generating && (
            <div style={{ padding: '60px', textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', border: '4px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
              <h4>Executing Constraint Satisfaction Solver...</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '6px' }}>
                Evaluating room allocations, teacher availability matrices, and lab blocks...
              </p>
            </div>
          )}

          {!generating && lastResult && lastResult.success && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '18px', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--success)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h4 style={{ color: 'var(--success)' }}>100% Conflict-Free Timetable Generated!</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Version #{lastResult.version} • Execution Time: {lastResult.executionTimeMs} ms
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: '12px' }}>
                <div className="glass-card">
                  <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{lastResult.totalSessionsScheduled}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Total Sessions Scheduled</div>
                </div>
                <div className="glass-card">
                  <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{lastResult.totalLectureHoursScheduled}h</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Theory Lecture Hours</div>
                </div>
                <div className="glass-card">
                  <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{lastResult.totalPracticalHoursScheduled}h</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Lab Practical Hours</div>
                </div>
                <div className="glass-card">
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>
                    {lastResult.softConstraintSatisfactionPercent}%
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Teacher Preference Score</div>
                </div>
              </div>

              {lastResult.warnings?.length > 0 && (
                <div style={{ background: 'var(--bg-glass)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--warning)', marginBottom: '6px' }}>
                    Soft Optimization Notes ({lastResult.warnings.length}):
                  </div>
                  <ul style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '18px' }}>
                    {lastResult.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button className="btn btn-primary" onClick={() => onNavigate('timetable')}>
                  <span>View Generated Timetable</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {!generating && lastResult && !lastResult.success && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '18px', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--danger)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <XCircle size={24} />
                </div>
                <div>
                  <h4 style={{ color: 'var(--danger)' }}>Generation Blocked by Infeasible Constraints</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {lastResult.statusMessage}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Actionable Diagnostics ({lastResult.diagnostics?.length || 0}):</div>
                {lastResult.diagnostics?.map((d, idx) => (
                  <div key={idx} className="glass-card" style={{ borderLeft: '4px solid var(--danger)', padding: '14px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                      <span className="badge badge-danger">{d.category}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{d.batchName}</span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: '6px' }}>{d.description}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--danger)', marginTop: '4px' }}>
                      Shortfall: {d.shortfallDetails}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--success)', marginTop: '8px', background: 'var(--bg-glass-strong)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>
                      💡 <strong>Suggested Fix:</strong> {d.suggestedResolution}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!generating && !lastResult && (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
              Click <strong>"Generate Conflict-Free Timetable"</strong> to trigger the automated mathematical constraint solver.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
