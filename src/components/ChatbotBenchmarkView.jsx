import React, { useState, useEffect } from 'react';
import {
  Bot,
  Play,
  CheckCircle2,
  XCircle,
  Sparkles,
  Filter,
  Activity,
  Clock,
  ShieldCheck,
  ThumbsUp,
  ThumbsDown,
  Database,
  Layers,
  Award,
  RefreshCw,
  PlusCircle,
  BarChart3,
  Cpu
} from 'lucide-react';
import { api } from '../services/api';

export default function ChatbotBenchmarkView() {
  const [activeTab, setActiveTab] = useState('BENCHMARK'); // 'BENCHMARK', 'TRAINING_CENTER', 'FEEDBACK'
  const [running, setRunning] = useState(false);
  const [benchmarkResult, setBenchmarkResult] = useState(null);
  const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'PASSED', 'FAILED'
  const [feedbackList, setFeedbackList] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    loadFeedbackAndMetrics();
  }, []);

  const loadFeedbackAndMetrics = async () => {
    try {
      setLoadingFeedback(true);
      const [feedbackData, metricsData] = await Promise.all([
        api.getChatbotFeedback().catch(() => []),
        api.getChatbotTrainingMetrics().catch(() => null)
      ]);
      setFeedbackList(feedbackData || []);
      setMetrics(metricsData);
    } catch (e) {
      console.error('Failed loading feedback or metrics:', e);
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleRunBenchmark = async () => {
    setRunning(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const data = await api.runChatbotEvaluation();
      setBenchmarkResult(data);
      setSuccessMsg(`Evaluation completed! Accuracy: ${data.overallAccuracyPercent}% across ${data.totalTests} questions.`);
    } catch (err) {
      setErrorMsg(err.message || String(err));
    } finally {
      setRunning(false);
    }
  };

  const handleApproveFeedback = async (id, correctedIntent) => {
    try {
      await api.approveChatbotFeedback(id, { correctedIntent });
      setSuccessMsg('Feedback approved and queued into the TARA Knowledge Pool!');
      loadFeedbackAndMetrics();
    } catch (e) {
      setErrorMsg('Failed to approve feedback: ' + e.message);
    }
  };

  const resultsList = benchmarkResult?.results || [];
  const filteredResults = resultsList.filter(r => {
    if (filterType === 'PASSED') return r.passed;
    if (filterType === 'FAILED') return !r.passed;
    return true;
  });

  const intentCategories = [
    { intent: 'FACULTY_BY_SUBJECT', description: 'Who teaches subject (e.g. Java, Python)', count: '60+ examples' },
    { intent: 'SUBJECTS_BY_FACULTY', description: 'Subjects assigned to faculty member', count: '55+ examples' },
    { intent: 'FACULTY_BY_CLASS', description: 'Faculty teaching a specific batch/class', count: '50+ examples' },
    { intent: 'ROOM_OCCUPANCY', description: 'Who is occupying / status of classroom', count: '65+ examples' },
    { intent: 'LAB_OCCUPANCY', description: 'Laboratory occupancy & practicals', count: '50+ examples' },
    { intent: 'CLASS_BY_ROOM', description: 'Which class is scheduled in a room', count: '45+ examples' },
    { intent: 'ROOM_BY_CLASS', description: 'Classroom or lab allotted to class', count: '55+ examples' },
    { intent: 'SUBJECT_BY_CLASS', description: 'Subject a batch is studying at a time', count: '50+ examples' },
    { intent: 'FACULTY_SCHEDULE', description: 'Weekly schedule of a teacher', count: '60+ examples' },
    { intent: 'CLASS_SCHEDULE', description: 'Weekly routine for a batch/semester', count: '55+ examples' },
    { intent: 'ROOM_SCHEDULE', description: 'Full weekly allocation grid for a room', count: '50+ examples' },
    { intent: 'GENERAL_TIMETABLE_SEARCH', description: 'Complex multi-slot database query', count: '75+ examples' },
    { intent: 'GREETING', description: 'Conversational greetings & assistant identity', count: '40+ examples' },
    { intent: 'CLARIFICATION_NEEDED', description: 'Ambiguous queries requiring follow-up options', count: '60+ examples' }
  ];

  return (
    <div className="page-stack">
      {/* Top Banner */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(6, 182, 212, 0.15) 100%)',
        border: '1px solid var(--border-accent)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <span className="badge badge-primary" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Bot size={13} /> TARA v2.0
              </span>
              <span className="badge badge-success">
                <CheckCircle2 size={13} /> 14 NLP Categories
              </span>
              <span className="badge badge-info">
                <ShieldCheck size={13} /> 100% Offline • Deterministic
              </span>
              <span className="badge badge-warning">
                <Database size={13} /> Multi-Lingual (EN / Hinglish / Marathi)
              </span>
            </div>
            <h2>TARA Training Center & Benchmark Suite</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '720px', fontSize: '0.92rem' }}>
              Inspect TARA's deterministic NLP pipeline, run regression benchmarks on <strong>700+ questions</strong> (including typos, Hinglish, Marathi, and multi-entity slots), and review user feedback for continuous improvement.
            </p>
          </div>

          <div className="hero-actions" style={{ display: 'flex', gap: '10px' }}>
            <button
              className="btn btn-primary btn-lg"
              onClick={handleRunBenchmark}
              disabled={running}
              id="btn-run-benchmark"
            >
              {running ? (
                <>
                  <Sparkles size={18} className="spin-animation" />
                  <span>Evaluating 700+ Questions...</span>
                </>
              ) : (
                <>
                  <Play size={18} />
                  <span>Run 700+ Benchmark Suite</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <XCircle size={16} /> {errorMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="tab-bar" style={{ gap: '10px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
        <button
          className={`btn ${activeTab === 'BENCHMARK' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('BENCHMARK')}
        >
          <Activity size={16} /> Accuracy Benchmark ({benchmarkResult ? `${benchmarkResult.overallAccuracyPercent}%` : '700+ Suite'})
        </button>
        <button
          className={`btn ${activeTab === 'TRAINING_CENTER' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('TRAINING_CENTER')}
        >
          <Layers size={16} /> Intent Distribution & Architecture
        </button>
        <button
          className={`btn ${activeTab === 'FEEDBACK' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => { setActiveTab('FEEDBACK'); loadFeedbackAndMetrics(); }}
        >
          <ThumbsUp size={16} /> User Feedback & Approval ({feedbackList.length})
        </button>
      </div>

      {/* TAB 1: BENCHMARK RUNNER */}
      {activeTab === 'BENCHMARK' && (
        <>
          {/* Metrics Cards */}
          {benchmarkResult && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: '16px' }}>
              <div className="glass-card">
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>
                  {benchmarkResult.overallAccuracyPercent}%
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Overall Accuracy (Target ≥99%)</div>
              </div>

              <div className="glass-card">
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10b981' }}>
                  {benchmarkResult.intentAccuracyPercent}%
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Intent Classification Accuracy</div>
              </div>

              <div className="glass-card">
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#06b6d4' }}>
                  {benchmarkResult.entityAccuracyPercent}%
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Entity Extraction Accuracy</div>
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
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Avg Response Time (Goal &lt;1000ms)</div>
              </div>
            </div>
          )}

          {/* Test Questions Results Table */}
          <div className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ margin: 0 }}>Evaluation Dataset Results</h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Showing {filteredResults.length} of {benchmarkResult?.totalTests || 720}+ questions
                </div>
              </div>

              <div className="tab-bar" style={{ gap: '8px' }}>
                <button
                  className={`btn btn-sm ${filterType === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilterType('ALL')}
                >
                  All ({benchmarkResult?.totalTests || 0})
                </button>
                <button
                  className={`btn btn-sm ${filterType === 'PASSED' ? 'btn-success' : 'btn-secondary'}`}
                  onClick={() => setFilterType('PASSED')}
                >
                  Passed ({benchmarkResult?.passedTests || 0})
                </button>
                <button
                  className={`btn btn-sm ${filterType === 'FAILED' ? 'btn-danger' : 'btn-secondary'}`}
                  onClick={() => setFilterType('FAILED')}
                >
                  Failed ({benchmarkResult?.failedTests || 0})
                </button>
              </div>
            </div>

            {!benchmarkResult && !running && (
              <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
                <Bot size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                <h4>Ready to evaluate TARA's 700+ Question Benchmark</h4>
                <p style={{ maxWidth: '500px', margin: '8px auto', fontSize: '0.88rem' }}>
                  Click <strong>"Run 700+ Benchmark Suite"</strong> to test exact intent parsing, Levenshtein typo tolerance, Hinglish & Marathi phrases, and multi-entity context queries.
                </p>
              </div>
            )}

            {running && (
              <div style={{ padding: '60px', textAlign: 'center' }}>
                <div style={{ width: '48px', height: '48px', border: '4px solid var(--border-color)', borderTopColor: 'var(--accent-secondary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
                <h4>Running TARA offline NLU evaluation pipeline...</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Processing 700+ test queries across 14 intent categories with 0 cloud tokens...</p>
              </div>
            )}

            {benchmarkResult && !running && (
              <div className="table-scroll-wrap" style={{ maxHeight: '550px', overflowY: 'auto' }}>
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
        </>
      )}

      {/* TAB 2: TRAINING CENTER & ARCHITECTURE */}
      {activeTab === 'TRAINING_CENTER' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Architecture Pipeline */}
          <div className="glass-panel">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Cpu size={18} color="var(--accent-secondary)" /> TARA 100% Offline NLP Pipeline
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '12px' }}>
              <div className="glass-card" style={{ padding: '14px' }}>
                <div style={{ fontWeight: 700, color: 'var(--accent-secondary)', marginBottom: '4px' }}>Stage 0: Greeting & Clarify</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Instant pattern matcher for conversational greetings & ambiguous short queries.</div>
              </div>
              <div className="glass-card" style={{ padding: '14px' }}>
                <div style={{ fontWeight: 700, color: '#06b6d4', marginBottom: '4px' }}>Stage 1: Multi-Lingual Normalizer</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Normalizes English, Hinglish, and Marathi phrases into clean semantic tokens.</div>
              </div>
              <div className="glass-card" style={{ padding: '14px' }}>
                <div style={{ fontWeight: 700, color: '#f59e0b', marginBottom: '4px' }}>Stage 2: Levenshtein Typo Engine</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Fuzzy edit-distance corrector (e.g. 'jvaa' → 'java', 'rom 101' → 'room 101').</div>
              </div>
              <div className="glass-card" style={{ padding: '14px' }}>
                <div style={{ fontWeight: 700, color: '#10b981', marginBottom: '4px' }}>Stage 3: Session Context Enrichment</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Resolves pronouns and implicit entities ('his timetable', 'which room?').</div>
              </div>
              <div className="glass-card" style={{ padding: '14px' }}>
                <div style={{ fontWeight: 700, color: '#8b5cf6', marginBottom: '4px' }}>Stage 4: Tara Response Generator</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Generates fluent, natural conversational responses with follow-up chips.</div>
              </div>
            </div>
          </div>

          {/* Intent Distribution */}
          <div className="glass-panel">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <BarChart3 size={18} color="var(--accent-secondary)" /> Intent Categories & Dataset Coverage (720+ Training Examples)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '14px' }}>
              {intentCategories.map((cat, idx) => (
                <div key={idx} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '4px' }}>
                      <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>{cat.intent}</span>
                      <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>{cat.count}</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{cat.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: USER FEEDBACK & APPROVAL */}
      {activeTab === 'FEEDBACK' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ margin: 0 }}>TARA User Feedback & Training Pool</h3>
              <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Review real user questions, helpful/unhelpful votes, and approve queries into the permanent training benchmark.
              </p>
            </div>
            <button className="btn btn-sm btn-secondary" onClick={loadFeedbackAndMetrics} disabled={loadingFeedback}>
              <RefreshCw size={14} className={loadingFeedback ? 'spin-animation' : ''} /> Refresh Feedback
            </button>
          </div>

          {feedbackList.length === 0 ? (
            <div style={{ padding: '50px 20px', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
              <ThumbsUp size={36} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
              <h4>No Feedback Records Yet</h4>
              <p style={{ fontSize: '0.85rem' }}>
                As users interact with TARA and vote 👍 / 👎 on responses, feedback will appear here for Admin review and training dataset expansion.
              </p>
            </div>
          ) : (
            <div className="table-scroll-wrap">
              <table className="timetable-table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User Question</th>
                    <th>Detected Intent</th>
                    <th>Feedback</th>
                    <th>Confidence</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {feedbackList.map((f) => (
                    <tr key={f.id}>
                      <td>{f.id}</td>
                      <td style={{ fontWeight: 600 }}>{f.question}</td>
                      <td>
                        <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>{f.detectedIntent}</span>
                      </td>
                      <td>
                        {f.feedback === 'THUMBS_UP' ? (
                          <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <ThumbsUp size={11} /> Helpful
                          </span>
                        ) : (
                          <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <ThumbsDown size={11} /> Not helpful
                          </span>
                        )}
                      </td>
                      <td>{Math.round((f.confidence || 0.9) * 100)}%</td>
                      <td>
                        {f.adminApproved ? (
                          <span className="badge badge-success">
                            <CheckCircle2 size={11} /> Approved
                          </span>
                        ) : (
                          <span className="badge badge-secondary">Pending Review</span>
                        )}
                      </td>
                      <td>
                        {!f.adminApproved ? (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => handleApproveFeedback(f.id, f.detectedIntent)}
                            style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                          >
                            <PlusCircle size={12} /> Approve into Pool
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#10b981' }}>In Training Set</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
