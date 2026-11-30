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
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 260px) 1fr', gap: '16px', alignItems: 'stretch' }}>
      <div style={{ background: 'var(--surface-charcoal)', border: '1px solid var(--gray-dark)', borderRadius: '8px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px', height: '580px' }}>
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%', fontSize: '0.84rem' }}
          onClick={onNewSession}
        >
          + {t.newSession}
        </button>
        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--gray-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px' }}>
          {t.sessionsTitle}
        </div>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {sessions.length === 0 ? (
            <div style={{ fontSize: '0.78rem', color: 'var(--gray-light)', padding: '12px 4px' }}>
              {t.noSessions}
            </div>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '6px',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  background: activeSessionId === s.id ? 'rgba(220,38,38,0.16)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${activeSessionId === s.id ? 'var(--accent-red-primary)' : 'transparent'}`,
                }}
                onClick={() => onSelectSession(s.id)}
              >
                <span style={{ fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                  {s.title}
                </span>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onDeleteSession(s.id); }}
                  style={{ background: 'none', border: 'none', color: 'var(--gray-light)', cursor: 'pointer', fontSize: '0.72rem', flexShrink: 0 }}
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="chat-panel" style={{ height: '580px' }}>
        <div className="chat-head">
          <span className="chat-head-title">{t.chatTitle}</span>
          <span style={{ fontSize: '0.75rem', color: '#25D366' }}>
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
          {chatBusy && <div className="msg agent" style={{ opacity: 0.6 }}>...</div>}
          <div ref={chatEndRef} />
        </div>
        <form className="chat-input-row" onSubmit={onSendChat}>
          <input
            className="input"
            placeholder={t.chatPlaceholder}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
          />
          <button
            type="button"
            className={`btn ${micState === 'listening' ? 'btn-primary' : 'btn-ghost'}`}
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
