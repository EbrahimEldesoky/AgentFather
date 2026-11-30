import { COUNTRY_CODES } from '../i18n';

export function EditPromptModal({ t, editAgent, setEditAgent, editBusy, onSavePrompt }) {
  if (!editAgent) return null;
  return (
    <div className="modal-backdrop" onClick={() => setEditAgent(null)}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{editAgent.name} — {t.editPromptTitle}</h3>
          <button type="button" className="btn btn-ghost" onClick={() => setEditAgent(null)}>X</button>
        </div>
        <form className="form-stack" onSubmit={onSavePrompt}>
          <textarea
            className="input"
            rows={7}
            value={editAgent.system_prompt || ''}
            onChange={(e) => setEditAgent({ ...editAgent, system_prompt: e.target.value })}
            style={{ resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.5 }}
            required
          />
          <button className="btn btn-primary" type="submit" disabled={editBusy}>
            {editBusy ? '...' : t.savePrompt}
          </button>
        </form>
      </div>
    </div>
  );
}

export function ShareAgentModal({
  t,
  shareAgent,
  setShareAgent,
  shareCountryCode,
  setShareCountryCode,
  sharePhone,
  setSharePhone,
  shareBusy,
  shareFeedback,
  onShareAgent,
}) {
  if (!shareAgent) return null;
  return (
    <div className="modal-backdrop" onClick={() => setShareAgent(null)}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{t.shareTitle}: {shareAgent.name}</h3>
          <button type="button" className="btn btn-ghost" onClick={() => setShareAgent(null)}>X</button>
        </div>
        <form className="form-stack" onSubmit={onShareAgent}>
          <p style={{ fontSize: '0.88rem', color: 'var(--highlight-silver)' }}>{t.shareDesc}</p>
          <select className="input" value={shareCountryCode} onChange={(e) => setShareCountryCode(e.target.value)}>
            {COUNTRY_CODES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
          </select>
          <input
            className="input"
            type="tel"
            placeholder="1012345678"
            value={sharePhone}
            onChange={(e) => setSharePhone(e.target.value)}
            required
          />
          <button className="btn btn-primary" type="submit" disabled={shareBusy}>
            {shareBusy ? '...' : t.shareSend}
          </button>
          {shareFeedback && (
            <div className={`status-banner ${shareFeedback.ok ? 'ok' : 'err'}`}>{shareFeedback.text}</div>
          )}
        </form>
      </div>
    </div>
  );
}

export function WhatsAppOtpModal({
  t,
  waModalOpen,
  setWaModalOpen,
  waStep,
  setWaStep,
  countryCode,
  setCountryCode,
  phoneNumber,
  setPhoneNumber,
  otpCode,
  setOtpCode,
  waBusy,
  waFeedback,
  onRequestOtp,
  onVerifyOtp,
}) {
  if (!waModalOpen) return null;
  return (
    <div className="modal-backdrop" onClick={() => setWaModalOpen(false)}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{t.waModalTitle}</h3>
          <button type="button" className="btn btn-ghost" onClick={() => setWaModalOpen(false)}>X</button>
        </div>
        {waStep === 1 ? (
          <form className="form-stack" onSubmit={onRequestOtp}>
            <p style={{ fontSize: '0.88rem', color: 'var(--highlight-silver)' }}>{t.waStep1Desc}</p>
            <select className="input" value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
              {COUNTRY_CODES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
            <input className="input" type="tel" placeholder="1012345678" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
            <button className="btn btn-primary" type="submit" disabled={waBusy}>{waBusy ? '...' : t.waSendCode}</button>
          </form>
        ) : (
          <form className="form-stack" onSubmit={onVerifyOtp}>
            <p style={{ fontSize: '0.88rem', color: 'var(--highlight-silver)' }}>{t.waStep2Desc}</p>
            <input className="input" type="text" maxLength={6} placeholder="000000" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} required />
            <button className="btn btn-primary" type="submit" disabled={waBusy}>{waBusy ? '...' : t.waVerifyBtn}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setWaStep(1)}>Back</button>
          </form>
        )}
        {waFeedback && (
          <div className={`status-banner ${waFeedback.ok ? 'ok' : 'err'}`}>{waFeedback.text}</div>
        )}
      </div>
    </div>
  );
}

export function AuthModal({ t, authModal, setAuthModal, authForm, setAuthForm, authMsg, onSubmit }) {
  if (!authModal) return null;
  return (
    <div className="modal-backdrop" onClick={() => setAuthModal(null)}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{authModal === 'signup' ? t.signup : t.login}</h3>
          <button type="button" className="btn btn-ghost" onClick={() => setAuthModal(null)}>X</button>
        </div>
        <form className="form-stack" onSubmit={onSubmit}>
          {authModal === 'signup' && (
            <input className="input" placeholder="Full Name" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} required />
          )}
          <input className="input" type="text" placeholder="Username or Email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} required />
          <input className="input" type="password" placeholder="Password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} required />
          <button className="btn btn-primary" type="submit">{authModal === 'signup' ? t.signup : t.login}</button>
        </form>
        <div className="divider"><span>OR</span></div>
        <button type="button" className="btn" style={{ width: '100%', opacity: 0.6, cursor: 'default' }} disabled>
          {t.googleSoon}
        </button>
        {authMsg && <div className="status-banner err">{authMsg}</div>}
      </div>
    </div>
  );
}
