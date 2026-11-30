import { useState } from 'react';

export function ChatTab({
  t,
  sessions,
  activeSessionId,
  messages,
  chatInput,
  setChatInput,
  chatBusy,
  micState,
  chatEndRef,
  onNewSession,
  onSelectSession,
  onDeleteSession,
  onSendChat,
  onMicToggle,
}) {
  const [sessionFilter, setSessionFilter] = useState('');
  const q = sessionFilter.trim().toLowerCase();
  const visibleSessions = q
    ? sessions.filter((s) => (s.title || '').toLowerCase().includes(q))
    : sessions;

  return (
    <div className="chat-shell-grid">
      {/* Sessions Drawer */}
      <div className="af-card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px', height: '600px' }}>
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%', fontSize: '0.84rem' }}
          onClick={onNewSession}
        >
          + {t.newSession}
        </button>

        <input
          className="input"
          placeholder={t.searchSessions}
          value={sessionFilter}
          onChange={(e) => setSessionFilter(e.target.value)}
          style={{ padding: '7px 10px', fontSize: '0.8rem' }}
        />

        <div className="panel-label" style={{ marginTop: '2px' }}>
          {t.sessionsTitle} ({visibleSessions.length})
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {visibleSessions.length === 0 ? (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', padding: '12px 4px' }}>
              {t.noSessions}
            </div>
          ) : (
            visibleSessions.map((s) => {
              const active = activeSessionId === s.id;
              return (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                    padding: '9px 10px',
                    borderRadius: '7px',
                    cursor: 'pointer',
                    background: active ? 'var(--accent-soft)' : 'var(--bg-inset)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    transition: 'border-color 0.15s ease',
                  }}
                  onClick={() => onSelectSession(s.id)}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: active ? 700 : 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                    {s.title}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDeleteSession(s.id); }}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.72rem', flexShrink: 0 }}
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Agent Father Chat */}
      <div className="chat-panel">
        <div className="chat-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: 'var(--accent-secondary)', display: 'inline-block' }} />
            <span className="chat-head-title">{t.chatTitle}</span>
          </div>
          <span className="cmd-badge mono" style={{ color: 'var(--accent-secondary)', borderColor: 'var(--accent-secondary)' }}>
            ● {t.isolatedSession}
          </span>
        </div>

        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.text && <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>}
              {m.audio_url && (
                <audio
                  controls
                  src={m.audio_url}
                  style={{ marginTop: m.text ? 8 : 0, maxWidth: '100%', height: 36 }}
                />
              )}
            </div>
          ))}
          {chatBusy && <div className="msg agent" style={{ opacity: 0.65 }}>...</div>}
          <div ref={chatEndRef} />
        </div>

        {/* Starter Quick Command Chips */}
        {Array.isArray(t.quickPrompts) && messages.length <= 2 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '10px 16px 0', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', alignSelf: 'center', marginInlineEnd: '4px' }}>
              {t.quickPromptsTitle}:
            </span>
            {t.quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                className="btn btn-ghost"
                style={{ padding: '4px 10px', fontSize: '0.74rem', borderRadius: '999px' }}
                onClick={() => setChatInput(qp)}
              >
                {qp}
              </button>
            ))}
          </div>
        )}

        <form className="chat-input-row" onSubmit={onSendChat}>
          <input
            className="input"
            placeholder={t.chatPlaceholder}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
          />
          <button
            type="button"
            className={`btn ${micState === 'listening' ? 'btn-primary pulse-ring' : 'btn-ghost'}`}
            onClick={onMicToggle}
            disabled={chatBusy || micState === 'transcribing'}
            title={micState === 'listening' ? 'Stop recording' : 'Voice input'}
            style={{ minWidth: '44px', padding: '0 12px', fontSize: '1rem' }}
          >
            {micState === 'listening' ? '⏹️' : micState === 'transcribing' ? '⏳' : '🎤'}
          </button>
          <button className="btn btn-primary" type="submit" disabled={chatBusy}>
            {chatBusy ? '...' : t.send}
          </button>
        </form>
      </div>
    </div>
  );
}
