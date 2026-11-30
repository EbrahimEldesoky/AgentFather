import { useState } from 'react';
import { TopologyTab } from './TopologyTab';

export function WorkspaceTab({
  t,
  subAgents,
  defaultView,
  sessionsCount,
  verifiedWa,
  onOpenChat,
  onOpenWa,
  onDeleteAgent,
  onEditPrompt,
  onOpenShare,
}) {
  const [viewMode, setViewMode] = useState(defaultView || 'grid');
  const [query, setQuery] = useState('');

  const normalizedQ = query.trim().toLowerCase();
  const filtered = normalizedQ
    ? subAgents.filter((sa) => {
        const hay = `${sa.name || ''} ${sa.system_prompt || ''} ${(sa.skills || []).join(' ')}`.toLowerCase();
        return hay.includes(normalizedQ);
      })
    : subAgents;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Workspace Toolbar: Search + View Mode Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ flex: '1 1 260px', maxWidth: '420px' }}>
          <input
            className="input"
            placeholder={t.searchAgents}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ background: 'var(--bg-surface)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', padding: '4px', borderRadius: '8px' }}>
          {[
            { key: 'grid', label: t.viewGrid },
            { key: 'list', label: t.viewList },
            { key: 'topology', label: t.viewTopology },
          ].map((v) => (
            <button
              key={v.key}
              type="button"
              onClick={() => setViewMode(v.key)}
              className={`btn ${viewMode === v.key ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', fontSize: '0.78rem', border: 'none' }}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'topology' ? (
        <TopologyTab
          t={t}
          subAgents={filtered}
          sessionsCount={sessionsCount}
          verifiedWa={verifiedWa}
          onOpenChat={onOpenChat}
          onOpenWa={onOpenWa}
          onEditPrompt={onEditPrompt}
          onOpenShare={onOpenShare}
        />
      ) : subAgents.length === 0 ? (
        <div className="topo-canvas-bg" style={{ textAlign: 'center', padding: '72px 24px', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '0.96rem', marginBottom: '16px' }}>{t.workspaceChatSub}</div>
          <button type="button" className="btn btn-primary" onClick={onOpenChat}>
            {t.openChatBtn}
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="af-card" style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-secondary)' }}>
          {t.noAgentsMatch}
        </div>
      ) : viewMode === 'list' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map((sa, idx) => (
            <div
              key={sa.id}
              className="af-card ws-list-row"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <span className="cmd-badge mono">#{String(idx + 1).padStart(2, '0')}</span>
                <span style={{ fontWeight: 700, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {sa.name}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                  {sa.system_prompt || '—'}
                </span>
                <button
                  type="button"
                  onClick={() => onEditPrompt({ ...sa })}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.88rem', flexShrink: 0 }}
                  title={t.editPromptTitle}
                >
                  ✏️
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button type="button" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.76rem' }} onClick={() => onOpenShare(sa)}>
                  {t.shareBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => onDeleteAgent(sa.id)}
                  style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(305px, 1fr))', gap: '16px' }}>
          {filtered.map((sa, idx) => (
            <div
              key={sa.id}
              className="af-card"
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                  <span className="cmd-badge mono">#{String(idx + 1).padStart(2, '0')}</span>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sa.name}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteAgent(sa.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.82rem', flexShrink: 0 }}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '10px 12px' }}>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.55, flex: 1 }}>
                  {sa.system_prompt
                    ? (sa.system_prompt.length > 130 ? sa.system_prompt.slice(0, 130) + '…' : sa.system_prompt)
                    : '—'}
                </p>
                <button
                  type="button"
                  onClick={() => onEditPrompt({ ...sa })}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem', flexShrink: 0, padding: '2px' }}
                  title={t.editPromptTitle}
                >
                  ✏️
                </button>
              </div>

              {Array.isArray(sa.skills) && sa.skills.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t.skillsLabel}:</span>
                  {sa.skills.map((sk) => (
                    <span key={sk} className="cmd-badge">{sk}</span>
                  ))}
                </div>
              )}

              {Array.isArray(sa.helpers) && sa.helpers.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t.helpersLabel}:</span>
                  {sa.helpers.map((hp, hIdx) => (
                    <span key={hp.id || hIdx} className="cmd-badge accent">{hp.name}</span>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: 'auto', width: '100%', fontSize: '0.84rem', letterSpacing: '0.06em' }}
                onClick={() => onOpenShare(sa)}
              >
                {t.shareBtn}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
