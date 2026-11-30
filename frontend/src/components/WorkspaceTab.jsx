export function WorkspaceTab({ t, subAgents, onDeleteAgent, onEditPrompt, onOpenShare }) {
  return (
    <div>
      {subAgents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '72px 0', color: 'var(--highlight-silver)' }}>
          <div style={{ fontSize: '0.95rem' }}>{t.workspaceChatSub}</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {subAgents.map((sa) => (
            <div
              key={sa.id}
              style={{
                background: 'var(--surface-charcoal)',
                border: '1px solid var(--gray-dark)',
                borderRadius: '8px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{sa.name}</div>
                <button
                  type="button"
                  onClick={() => onDeleteAgent(sa.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--highlight-silver)', fontSize: '0.78rem', flexShrink: 0 }}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--gray-dark)', borderRadius: '6px', padding: '10px 12px' }}>
                <p style={{ fontSize: '0.82rem', color: 'var(--highlight-silver)', margin: 0, lineHeight: 1.55, flex: 1 }}>
                  {sa.system_prompt
                    ? (sa.system_prompt.length > 120 ? sa.system_prompt.slice(0, 120) + '…' : sa.system_prompt)
                    : '—'}
                </p>
                <button
                  type="button"
                  onClick={() => onEditPrompt({ ...sa })}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--highlight-silver)', fontSize: '0.9rem', flexShrink: 0, padding: '2px' }}
                  title={t.editPromptTitle}
                >
                  ✏️
                </button>
              </div>

              {Array.isArray(sa.skills) && sa.skills.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--gray-light)' }}>{t.skillsLabel}:</span>
                  {sa.skills.map((sk) => (
                    <span key={sk} style={{ fontSize: '0.7rem', padding: '2px 7px', borderRadius: '4px', background: 'var(--bg-pure-black)', border: '1px solid var(--gray-dark)', color: 'var(--highlight-silver)' }}>
                      {sk}
                    </span>
                  ))}
                </div>
              )}

              {Array.isArray(sa.helpers) && sa.helpers.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--gray-light)' }}>{t.helpersLabel}:</span>
                  {sa.helpers.map((hp, idx) => (
                    <span key={hp.id || idx} style={{ fontSize: '0.7rem', padding: '2px 7px', borderRadius: '4px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--gray-dark)', color: 'var(--text-white)' }}>
                      {hp.name}
                    </span>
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
