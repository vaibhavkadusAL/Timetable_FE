import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, User, CheckCircle2, ThumbsUp, ThumbsDown, RotateCcw, MessageSquare, ArrowRight, Zap, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

// Generate lightweight persistent session ID
function getOrCreateSessionId() {
  let sid = sessionStorage.getItem('tara_session_id');
  if (!sid) {
    sid = 'session_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
    sessionStorage.setItem('tara_session_id', sid);
  }
  return sid;
}

export default function OfflineChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [sessionId] = useState(getOrCreateSessionId);
  const [isTyping, setIsTyping] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState({}); // { [msgIdx]: 'helpful' | 'not_helpful' | 'submitted' }

  const initialMessage = {
    sender: 'bot',
    text: "Hello! 👋 I'm **TARA**, your **Timetable & Academic Resource Assistant**.\n\nI can help you with:\n• Faculty schedules & subjects\n• Class & batch timetables\n• Classrooms & lab occupancies\n• Room availability & multi-entity queries\n\nWhat would you like to know?",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    suggestions: [
      'Who teaches Java?',
      'Show Abhishek timetable',
      'Which room is BCA 3 using?',
      'Is Room 101 free?',
      'Java kon shikavto?'
    ]
  };

  const [messages, setMessages] = useState([initialMessage]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async (queryText) => {
    const q = (queryText || inputQuery).trim();
    if (!q) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user', text: q, timestamp: timeStr };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsTyping(true);

    try {
      // Natural deterministic response flow
      const response = await api.queryChatbot(q, sessionId);

      // Brief micro-delay for natural conversational feel
      setTimeout(() => {
        const botMsg = {
          sender: 'bot',
          text: response.answer,
          intent: response.intent,
          confidence: response.confidence,
          suggestions: response.suggestions || [],
          slots: response.matchedSlots || [],
          responseTimeMs: response.responseTimeMs,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          rawQuery: q
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
      }, 250);
    } catch (err) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: `I'm sorry, but I couldn't retrieve that information right now. Please try again in a moment.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        setIsTyping(false);
      }, 200);
    }
  };

  const handleFeedback = async (msgIdx, isHelpful, message) => {
    setFeedbackStatus((prev) => ({
      ...prev,
      [msgIdx]: isHelpful ? 'helpful' : 'not_helpful'
    }));

    try {
      await api.submitChatbotFeedback({
        question: message.rawQuery || 'Direct Query',
        detectedIntent: message.intent || 'GENERAL',
        response: message.text,
        confidence: message.confidence || 0.9,
        feedback: isHelpful ? 'THUMBS_UP' : 'THUMBS_DOWN'
      });
    } catch (e) {
      console.warn('Feedback submission recorded locally:', e.message);
    }
  };

  const handleClearConversation = () => {
    setMessages([
      {
        ...initialMessage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setFeedbackStatus({});
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        className={`floating-chatbot-btn ${isOpen ? 'chatbot-fab-open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="TARA - Offline Academic Assistant"
        id="btn-floating-chatbot"
        aria-label={isOpen ? 'Close TARA Assistant' : 'Open TARA Assistant'}
      >
        {isOpen ? <X size={26} /> : <Bot size={28} />}
      </button>

      {/* Expandable TARA Assistant Panel */}
      {isOpen && (
        <div className="chatbot-panel" id="chatbot-dialog-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div className="chatbot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
              <div style={{
                width: '38px',
                height: '38px',
                flexShrink: 0,
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)'
              }}>
                <Bot size={22} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span>TARA</span>
                  <span style={{ fontSize: '0.68rem', background: 'rgba(99, 102, 241, 0.25)', color: 'var(--accent-secondary)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                    OFFLINE
                  </span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  <ShieldCheck size={12} color="#10b981" style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>Timetable & Academic Resource Assistant</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
              <button
                onClick={handleClearConversation}
                className="btn-icon btn-secondary"
                title="Clear Conversation"
                aria-label="Clear Conversation"
                style={{ width: '36px', height: '36px', opacity: 0.85 }}
              >
                <RotateCcw size={15} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="btn-icon btn-secondary"
                title="Close"
                aria-label="Close chatbot"
                style={{ width: '36px', height: '36px' }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Subheader Tagline Banner */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.6)',
            padding: '6px 14px',
            fontSize: '0.72rem',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '6px',
            borderBottom: '1px solid var(--border-color)'
          }}>
            <span>✨ <em>Your Smart Offline Academic Assistant</em></span>
            <span style={{ color: '#10b981', fontWeight: 600 }}>100% Offline • Instant DB</span>
          </div>

          {/* Messages Area */}
          <div className="chatbot-messages" style={{ flex: 1, overflowY: 'auto' }}>
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-bubble ${m.sender}`} style={{ position: 'relative' }}>
                {/* Header info / Avatar */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.7rem', opacity: 0.75 }}>
                  <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {m.sender === 'bot' ? (
                      <>
                        <Bot size={13} color="var(--accent-secondary)" /> TARA
                      </>
                    ) : (
                      <>
                        <User size={13} /> You
                      </>
                    )}
                  </span>
                  <span>{m.timestamp}</span>
                </div>

                {/* Message Body */}
                <div style={{ whiteSpace: 'pre-line', lineHeight: 1.55 }}>{m.text}</div>

                {/* Follow-up Suggestion Chips */}
                {m.suggestions?.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '12px' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      Suggested follow-ups:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {m.suggestions.map((s, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => handleSend(s)}
                          style={{
                            background: 'rgba(99, 102, 241, 0.15)',
                            border: '1px solid rgba(99, 102, 241, 0.35)',
                            color: 'var(--accent-secondary)',
                            fontSize: '0.74rem',
                            padding: '5px 10px',
                            borderRadius: 'var(--radius-full)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            maxWidth: '100%',
                            textAlign: 'left',
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(99, 102, 241, 0.3)')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(99, 102, 241, 0.15)')}
                        >
                          <span>{s}</span>
                          <ArrowRight size={11} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Feedback Bar on Bot Responses */}
                {m.sender === 'bot' && idx > 0 && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginTop: '10px',
                    paddingTop: '8px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    fontSize: '0.72rem'
                  }}>
                    <span style={{ color: 'var(--text-muted)' }}>Was this helpful?</span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {feedbackStatus[idx] ? (
                        <span style={{ color: feedbackStatus[idx] === 'helpful' ? '#10b981' : '#f59e0b', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                          <CheckCircle2 size={12} /> Thanks for feedback!
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => handleFeedback(idx, true, m)}
                            style={{
                              background: 'transparent',
                              border: '1px solid rgba(255,255,255,0.15)',
                              color: 'var(--text-secondary)',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.7rem'
                            }}
                            title="Helpful"
                          >
                            <ThumbsUp size={12} /> Helpful
                          </button>
                          <button
                            onClick={() => handleFeedback(idx, false, m)}
                            style={{
                              background: 'transparent',
                              border: '1px solid rgba(255,255,255,0.15)',
                              color: 'var(--text-secondary)',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.7rem'
                            }}
                            title="Not helpful"
                          >
                            <ThumbsDown size={12} /> Not helpful
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="chat-bubble bot" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px' }}>
                <Sparkles size={16} className="spin-animation" color="var(--accent-secondary)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>TARA is checking timetable data...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* User Input Form */}
          <form
            className="chatbot-input-area"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              className="form-input"
              placeholder="Ask TARA (e.g. 'Who teaches Java?', 'Java kon shikavto?')"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              id="chatbot-query-input"
              autoComplete="off"
            />
            <button
              type="submit"
              className="btn btn-primary btn-icon"
              disabled={isTyping || !inputQuery.trim()}
              id="chatbot-send-btn"
              title="Send Query"
              aria-label="Send Query"
              style={{ width: '42px', height: '42px', flexShrink: 0 }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
