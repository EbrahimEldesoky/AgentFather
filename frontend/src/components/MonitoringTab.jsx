export function MonitoringTab({ t, subAgents }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Live Runtime & Security Posture Banner */}
      <div>
        <div className="panel-label" style={{ marginBottom: '10px' }}>{t.monitoringTelemetryTitle}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <div className="telemetry-card">
            <span className="telemetry-label">{t.waChannelLabel}</span>
            <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>
              ● {t.monitoringGroupGate}
            </span>
          </div>
          <div className="telemetry-card">
            <span className="telemetry-label">WhatsApp Direct</span>
            <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>
              ● {t.monitoringOutbound}
            </span>
          </div>
          <div className="telemetry-card">
            <span className="telemetry-label">{t.engineStateLabel}</span>
            <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
              ● {t.monitoringSecurityLock}
            </span>
          </div>
        </div>
      </div>

      {/* Future Animated Avatars Monitoring Stage */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{t.monitoringTitle}</h3>
              <span className="cmd-badge accent">{t.soon}</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '680px', lineHeight: 1.6 }}>
              {t.monitoringSub}
            </p>
          </div>
        </div>

        {subAgents.length === 0 ? (
          <div className="topo-canvas-bg" style={{ padding: '56px 24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <div style={{ fontSize: '2.2rem', marginBottom: '10px' }}>🛰️</div>
            <div style={{ fontSize: '0.92rem' }}>{t.monitoringEmpty}</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '16px' }}>
            {subAgents.map((sa, idx) => (
              <div key={sa.id} className="af-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px', opacity: 0.92 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div
                      className="pulse-ring"
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        background: 'var(--accent-soft)',
                        border: '1.5px solid var(--accent-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem',
                        flexShrink: 0,
                      }}
                    >
                      🤖
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--accent-primary)', fontWeight: 700 }}>
                        NODE #{String(idx + 1).padStart(2, '0')}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.96rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {sa.name}
                      </div>
                    </div>
                  </div>
                  <span className="cmd-badge accent">{t.soon}</span>
                </div>

                {/* Future Live Feed Slot */}
                <div style={{ background: 'var(--bg-inset)', border: '1px dashed var(--border-subtle)', borderRadius: '7px', padding: '10px 12px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  ● {t.monitoringAvatarStatus}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
