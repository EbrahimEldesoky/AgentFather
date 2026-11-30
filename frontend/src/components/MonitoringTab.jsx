export function MonitoringTab({ t, subAgents }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{t.monitoringTitle}</h3>
            <span style={{ padding: '2px 10px', borderRadius: '20px', background: 'rgba(220,38,38,0.16)', border: '1px solid var(--accent-red-primary)', color: 'var(--accent-red-bright)', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.08em' }}>
              {t.soon}
            </span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--highlight-silver)', maxWidth: '680px', lineHeight: 1.6 }}>
            {t.monitoringSub}
          </p>
        </div>
      </div>

      {subAgents.length === 0 ? (
        <div style={{ background: 'var(--surface-charcoal)', border: '1px dashed var(--gray-dark)', borderRadius: '8px', padding: '56px 24px', textAlign: 'center', color: 'var(--highlight-silver)' }}>
          <div style={{ fontSize: '2.2rem', marginBottom: '10px' }}>🛰️</div>
          <div style={{ fontSize: '0.92rem' }}>{t.monitoringEmpty}</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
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
                opacity: 0.88,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(220,38,38,0.15)', border: '1px solid var(--accent-red-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                    🤖
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{sa.name}</div>
                </div>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--gray-light)' }}>
                  {t.soon}
                </span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--highlight-silver)', borderTop: '1px solid var(--gray-dark)', paddingTop: '10px' }}>
                ● {t.monitoringAvatarStatus}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
