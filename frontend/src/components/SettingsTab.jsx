import { THEMES } from '../themes';

export function SettingsTab({
  t,
  lang,
  setLang,
  prefs,
  setPrefs,
  user,
  verifiedWa,
  onOpenWa,
}) {
  const themeList = Object.values(THEMES);

  function getThemeName(th) {
    return lang === 'ar' ? th.nameAr : lang === 'fr' ? th.nameFr : th.nameEn;
  }

  function getThemeDesc(th) {
    return lang === 'ar' ? th.descAr : lang === 'fr' ? th.descFr : th.descEn;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '980px' }}>
      <div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '4px' }}>{t.settingsTitle}</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t.settingsSub}</p>
      </div>

      {/* 1. Theme & Color Palette Picker */}
      <div className="af-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="panel-label">{t.settingsThemesTitle}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
          {themeList.map((th) => {
            const active = prefs.theme === th.id;
            return (
              <button
                key={th.id}
                type="button"
                onClick={() => setPrefs((prev) => ({ ...prev, theme: th.id }))}
                style={{
                  textAlign: 'start',
                  padding: '14px',
                  borderRadius: '9px',
                  cursor: 'pointer',
                  background: active ? 'var(--accent-soft)' : 'var(--bg-inset)',
                  border: `1.5px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', width: '100%' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {getThemeName(th)}
                  </span>
                  {active && <span className="cmd-badge accent">✓</span>}
                </div>

                {/* Color Swatch Strip */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  {th.swatches.map((hex) => (
                    <span
                      key={hex}
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '6px',
                        backgroundColor: hex,
                        border: '1px solid rgba(128,128,128,0.35)',
                      }}
                    />
                  ))}
                </div>

                <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  {getThemeDesc(th)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Display & Layout Preferences */}
      <div className="af-card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="panel-label">{t.settingsLayoutTitle}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {/* Default Workspace View */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{t.settingsDefaultViewLabel}</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { key: 'grid', label: t.viewGrid },
                { key: 'list', label: t.viewList },
                { key: 'topology', label: t.viewTopology },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`btn ${prefs.defaultView === opt.key ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  onClick={() => setPrefs((p) => ({ ...p, defaultView: opt.key }))}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interface Density */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{t.settingsDensityLabel}</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { key: 'comfortable', label: t.settingsComfortable },
                { key: 'compact', label: t.settingsCompact },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`btn ${prefs.density === opt.key ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  onClick={() => setPrefs((p) => ({ ...p, density: opt.key }))}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Scale */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{t.settingsFontLabel}</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { key: 'md', label: t.settingsFontStd },
                { key: 'lg', label: t.settingsFontLg },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`btn ${prefs.fontSize === opt.key ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  onClick={() => setPrefs((p) => ({ ...p, fontSize: opt.key }))}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Topology Motion */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{t.settingsMotionLabel}</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { key: true, label: t.settingsEnabled },
                { key: false, label: t.settingsReduced },
              ].map((opt) => (
                <button
                  key={String(opt.key)}
                  type="button"
                  className={`btn ${prefs.animations === opt.key ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  onClick={() => setPrefs((p) => ({ ...p, animations: opt.key }))}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Language + Account / WhatsApp Settings */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        <div className="af-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="panel-label">{t.settingsLangTitle}</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { code: 'en', label: 'English' },
              { code: 'fr', label: 'Français' },
              { code: 'ar', label: 'العربية' },
            ].map((l) => (
              <button
                key={l.code}
                type="button"
                className={`btn ${lang === l.code ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setLang(l.code)}
                style={{ flex: 1 }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="af-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="panel-label">{t.settingsWaTitle}</div>
          <div style={{ fontSize: '0.86rem' }}>
            <strong>{t.nameLabel}</strong> {user.name} &nbsp;|&nbsp; <strong>{t.emailLabel}</strong> {user.email}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
            <span className="mono" style={{ fontSize: '0.82rem', color: verifiedWa ? 'var(--accent-secondary)' : 'var(--text-secondary)' }}>
              {verifiedWa || t.notLinked}
            </span>
            <button type="button" className="btn btn-primary" style={{ padding: '7px 14px', fontSize: '0.8rem' }} onClick={onOpenWa}>
              {verifiedWa ? t.waModalTitle : t.linkWaBtn}
            </button>
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: '8px' }}>
            {t.isolationNote}
          </div>
        </div>
      </div>
    </div>
  );
}
