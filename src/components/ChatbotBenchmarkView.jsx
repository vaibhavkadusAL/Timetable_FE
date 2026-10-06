import React, { useState } from 'react';
import { Bot, Play, CheckCircle2, XCircle, Sparkles, Filter, Activity, Clock, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export default function ChatbotBenchmarkView() {
  const [running, setRunning] = useState(false);
  const [benchmarkResult, setBenchmarkResult] = useState(null);
  const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'PASSED', 'FAILED'
  const [errorMsg, setErrorMsg] = useState(null);

  const handleRunBenchmark = async () => {
    setRunning(true);
    setErrorMsg(null);
    try {
      const data = await api.runChatbotEvaluation();
      setBenchmarkResult(data);
    } catch (err) {
      setErrorMsg(err.message || String(err));
    } finally {
      setRunning(false);
    }
  };

  const resultsList = benchmarkResult?.results || [];
  const filteredResults = resultsList.filter(r => {
    if (filterType === 'PASSED') return r.passed;
    if (filterType === 'FAILED') return !r.passed;
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)',
        border: '1px solid var(--border-accent)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="badge badge-success">
                <CheckCircle2 size={13} /> 12 NLP Intent Categories
              </span>
              <span className="badge badge-info">
                <ShieldCheck size={13} /> 100% Offline Rule & Typo Engine
              </span>
            </div>
            <h2>Offline AI/ML Chatbot Accuracy Arena</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '680px', fontSize: '0.92rem' }}>
              Run automated regression benchmarking on 220+ natural language questions covering typos, aliases, multi-entity slot queries, and schedule lookups. Target accuracy: ≥99%.
            </p>
          </div>

          <button
            className="btn btn-primary btn-lg"
            onClick={handleRunBenchmark}
            disabled={running}
            id="btn-run-benchmark"
          >
            {running ? (
              <>
                <Sparkles size={18} className="spin-animation" />
                <span>Evaluating 220+ Questions...</span>
              </>
            ) : (
              <>
                <Play size={18} />
                <span>Run Evaluation Suite</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Metrics Banner */}
      {benchmarkResult && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          <div className="glass-card">
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>
              {benchmarkResult.overallAccuracyPercent}%
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Overall Accuracy (Target ≥99%)</div>
          </div>

          <div className="glass-card">
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)' }}>
              {benchmarkResult.intentAccuracyPercent}%
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Intent Accuracy</div>
          </div>

          <div className="glass-card">
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>
              {benchmarkResult.passedTests} / {benchmarkResult.totalTests}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Passed Questions</div>
          </div>

          <div className="glass-card">
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#38bdf8' }}>
              {benchmarkResult.averageLatencyMs} ms
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Average Query Latency (Target &lt;1000ms)</div>
          </div>
        </div>
      )}

      {/* Test Questions Results Table */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h3>Evaluation Dataset Questions ({filteredResults.length})</h3>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className={`btn btn-sm ${filterType === 'ALL' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilterType('ALL')}
            >
              All ({benchmarkResult?.totalTests || 0})
            </button>
            <button
              className={`btn btn-sm ${filterType === 'PASSED' ? 'btn-success' : 'btn-outline'}`}
              onClick={() => setFilterType('PASSED')}
            >
              Passed ({benchmarkResult?.passedTests || 0})
            </button>
            <button
              className={`btn btn-sm ${filterType === 'FAILED' ? 'btn-danger' : 'btn-outline'}`}
              onClick={() => setFilterType('FAILED')}
            >
              Failed ({benchmarkResult?.failedTests || 0})
            </button>
          </div>
        </div>

        {!benchmarkResult && !running && (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
            Click <strong>"Run Evaluation Suite"</strong> to execute the full 220+ question test battery and measure exact accuracy.
          </div>
        )}

        {running && (
          <div style={{ padding: '60px', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', border: '4px solid var(--border-color)', borderTopColor: 'var(--accent-secondary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
            <h4>Running offline NLU evaluation pipeline...</h4>
          </div>
        )}

        {benchmarkResult && !running && (
          <div style={{ overflowX: 'auto', maxHeight: '550px', overflowY: 'auto' }}>
            <table className="timetable-table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th style={{ width: '60px' }}>#</th>
                  <th>Test Question</th>
                  <th>Expected Intent</th>
                  <th>Predicted Intent</th>
                  <th>Status</th>
                  <th>Latency</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((r) => (
                  <tr key={r.testId}>
                    <td style={{ fontWeight: 700 }}>{r.testId}</td>
                    <td style={{ fontWeight: 600 }}>{r.question}</td>
                    <td>
                      <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>{r.expectedIntent}</span>
                    </td>
                    <td>
                      <span className={r.intentPassed ? 'badge badge-success' : 'badge badge-danger'} style={{ fontSize: '0.72rem' }}>
                        {r.predictedIntent}
                      </span>
                    </td>
                    <td>
                      {r.passed ? (
                        <span className="badge badge-success">
                          <CheckCircle2 size={12} /> Passed
                        </span>
                      ) : (
                        <span className="badge badge-danger">
                          <XCircle size={12} /> Failed
                        </span>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{r.latencyMs}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
