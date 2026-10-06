import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, User, CheckCircle2, HelpCircle, MessageSquare } from 'lucide-react';
import { api } from '../services/api';

export default function OfflineChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I am your **Offline Academic AI Assistant**.\nI answer timetable facts directly from the database with 100% offline precision and zero cloud API latency.\n\nTry asking:\n• *Who teaches Java?*\n• *What subjects does Dr. Abhishek teach?*\n• *Who occupied Room 101 on Monday?*\n• *Show BCA 3rd Sem timetable*",
      suggestions: ['Who teaches Java?', 'Who occupied Room 101?', 'Show Dr. Abhishek timetable', 'Show BCA 3rd Sem timetable']
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (queryText) => {
    const q = (queryText || inputQuery).trim();
    if (!q) return;

    // Append user message
    const userMsg = { sender: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);

    try {
      const response = await api.queryChatbot(q);
      const botMsg = {
        sender: 'bot',
        text: response.answer,
        intent: response.intent,
        confidence: response.confidence,
        suggestions: response.suggestions || [],
        slots: response.matchedSlots || [],
        responseTimeMs: response.responseTimeMs
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: `⚠️ Error resolving query: ${err.message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        className="floating-chatbot-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Offline AI Timetable Chatbot"
        id="btn-floating-chatbot"
      >
        {isOpen ? <X size={26} /> : <Bot size={28} />}
      </button>

      {/* Expandable Chatbot Drawer / Dialog */}
      {isOpen && (
        <div className="chatbot-panel" id="chatbot-dialog-panel">
          <div className="chatbot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <Bot size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Offline Timetable AI</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle2 size={11} /> 100% Offline • Zero Token Cost
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="btn-icon btn-secondary"
              style={{ width: '32px', height: '32px' }}
            >
              <X size={16} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`chat-bubble ${m.sender}`}
              >
                <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>

                {m.intent && m.confidence && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px', fontSize: '0.68rem', opacity: 0.75, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '6px' }}>
                    <span>Intent: <strong>{m.intent}</strong></span>
                    <span>•</span>
                    <span>Confidence: <strong>{Math.round(m.confidence * 100)}%</strong></span>
                    <span>•</span>
                    <span>{m.responseTimeMs}ms</span>
                  </div>
                )}

                {m.suggestions?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                    {m.suggestions.map((s, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => handleSend(s)}
                        style={{
                          background: 'rgba(99, 102, 241, 0.2)',
                          border: '1px solid var(--border-accent)',
                          color: 'var(--accent-secondary)',
                          fontSize: '0.74rem',
                          padding: '4px 8px',
                          borderRadius: 'var(--radius-full)',
                          cursor: 'pointer'
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="chat-bubble bot" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} className="spin-animation" />
                <span style={{ fontSize: '0.85rem' }}>Querying timetable facts offline...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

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
              placeholder="Ask a question (e.g. 'Who teaches Java?')"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              id="chatbot-query-input"
            />
            <button
              type="submit"
              className="btn btn-primary btn-icon"
              disabled={loading || !inputQuery.trim()}
              id="chatbot-send-btn"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
