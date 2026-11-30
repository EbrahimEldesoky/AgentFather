import { useEffect, useRef, useState } from 'react';
import { COPY } from './i18n';
import { DEFAULT_PREFS, THEMES } from './themes';
import { IntegrationCategories } from './components/Integrations';
import { WorkspaceTab } from './components/WorkspaceTab';
import { TopologyTab } from './components/TopologyTab';
import { ChatTab } from './components/ChatTab';
import { MonitoringTab } from './components/MonitoringTab';
import { SettingsTab } from './components/SettingsTab';
import {
  AuthModal,
  EditPromptModal,
  ShareAgentModal,
  WhatsAppOtpModal,
} from './components/Modals';

function loadPrefs() {
  try {
    const raw = localStorage.getItem('af_prefs');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PREFS,
        ...parsed,
        theme: THEMES[parsed.theme] ? parsed.theme : DEFAULT_PREFS.theme,
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PREFS;
}

export default function App() {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('af_lang');
    return COPY[saved] ? saved : 'en';
  });
  const langRef = useRef(lang);
  useEffect(() => {
    langRef.current = lang;
    localStorage.setItem('af_lang', lang);
  }, [lang]);
  const t = COPY[lang];

  const [prefs, setPrefs] = useState(loadPrefs);
  useEffect(() => {
    localStorage.setItem('af_prefs', JSON.stringify(prefs));
    const themeObj = THEMES[prefs.theme] || THEMES[DEFAULT_PREFS.theme];
    const root = document.documentElement;
    Object.entries(themeObj.vars).forEach(([k, v]) => {
      root.style.setProperty(k, v);
    });
  }, [prefs]);

  const [page, setPage] = useState('home');

  const [token, setToken] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      localStorage.setItem('af_token', urlToken);
      window.history.replaceState({}, '', '/');
      return urlToken;
    }
    return localStorage.getItem('af_token') || '';
  });
  const [user, setUser] = useState(null);
  const [authModal, setAuthModal] = useState(null);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authMsg, setAuthMsg] = useState('');

  const [dashTab, setDashTab] = useState('workspace');

  const [subAgents, setSubAgents] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState('');

  const [editAgent, setEditAgent] = useState(null);
  const [editBusy, setEditBusy] = useState(false);

  const [shareAgent, setShareAgent] = useState(null);
  const [shareCountryCode, setShareCountryCode] = useState('+20');
  const [sharePhone, setSharePhone] = useState('');
  const [shareBusy, setShareBusy] = useState(false);
  const [shareFeedback, setShareFeedback] = useState(null);

  const [waModalOpen, setWaModalOpen] = useState(false);
  const [waStep, setWaStep] = useState(1);
  const [countryCode, setCountryCode] = useState('+20');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [waBusy, setWaBusy] = useState(false);
  const [waFeedback, setWaFeedback] = useState(null);
  const [verifiedWa, setVerifiedWa] = useState('');

  const [messages, setMessages] = useState([{ role: 'agent', text: COPY.en.greeting }]);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [micState, setMicState] = useState('idle');
  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, dashTab, page]);

  useEffect(() => {
    if (!token) return;
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setUser(d.user);
        setPage('dashboard');
        if (d.user?.whatsapp_number) setVerifiedWa(`+${d.user.whatsapp_number}`);
        fetch('/api/chat/history', { headers: { Authorization: `Bearer ${token}` } })
          .then((hr) => (hr.ok ? hr.json() : null))
          .then((hd) => {
            if (hd?.messages && hd.messages.length > 0) {
              setMessages(hd.messages);
            } else {
              setMessages([{ role: 'agent', text: COPY[langRef.current].greeting }]);
            }
          })
          .catch(() => {});
        fetch('/api/sub-agents', { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => (r.ok ? r.json() : null))
          .then((sa) => { if (sa?.sub_agents) setSubAgents(sa.sub_agents); })
          .catch(() => {});
        fetch('/api/chat/sessions', { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => (r.ok ? r.json() : null))
          .then((ss) => { if (ss?.sessions) setSessions(ss.sessions); })
          .catch(() => {});
      })
      .catch(() => {
        localStorage.removeItem('af_token');
        setToken('');
        setUser(null);
      });
  }, [token]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthMsg('');
    const endpoint = authModal === 'signup' ? '/api/auth/signup' : '/api/auth/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthMsg(data.error || 'Authentication failed');
        return;
      }
      localStorage.setItem('af_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setAuthModal(null);
      setAuthForm({ name: '', email: '', password: '' });
      setPage('dashboard');
      setDashTab('workspace');
    } catch {
      setAuthMsg('Network error');
    }
  }

  function handleLogout() {
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('af_token');
    setToken('');
    setUser(null);
    setVerifiedWa('');
    setMessages([{ role: 'agent', text: t.greeting }]);
    setSubAgents([]);
    setSessions([]);
    setActiveSessionId('');
    setPage('home');
  }

  async function refreshSubAgents() {
    if (!token) return;
    try {
      const r = await fetch('/api/sub-agents', { headers: { Authorization: `Bearer ${token}` } });
      if (r.ok) {
        const d = await r.json();
        setSubAgents(d.sub_agents || []);
      }
    } catch {
      // ignore
    }
  }

  async function handleDeleteSubAgent(id) {
    if (!token) return;
    await fetch(`/api/sub-agents/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setSubAgents((prev) => prev.filter((s) => s.id !== id));
  }

  async function loadSessions(saId) {
    if (!token) return;
    const qs = saId ? `?sub_agent_id=${encodeURIComponent(saId)}` : '';
    try {
      const r = await fetch(`/api/chat/sessions${qs}`, { headers: { Authorization: `Bearer ${token}` } });
      if (r.ok) {
        const d = await r.json();
        setSessions(d.sessions || []);
      }
    } catch {
      // ignore
    }
  }

  async function selectSession(sid) {
    setActiveSessionId(sid);
    if (!token) return;
    try {
      const r = await fetch(`/api/chat/history?session_id=${encodeURIComponent(sid)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.ok) {
        const d = await r.json();
        if (d.messages && d.messages.length > 0) {
          setMessages(d.messages);
        } else {
          setMessages([{ role: 'agent', text: t.greeting }]);
        }
      }
    } catch {
      // ignore
    }
  }

  async function handleNewSession() {
    if (!token) return;
    try {
      const r = await fetch('/api/chat/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: t.newSession }),
      });
      if (r.ok) {
        const d = await r.json();
        if (d.session) {
          setSessions((prev) => [d.session, ...prev]);
          setActiveSessionId(d.session.id);
          setMessages([{ role: 'agent', text: t.greeting }]);
        }
      }
    } catch {
      // ignore
    }
  }

  async function handleDeleteSession(sid) {
    if (!token) return;
    try {
      await fetch(`/api/chat/sessions/${encodeURIComponent(sid)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setSessions((prev) => prev.filter((s) => s.id !== sid));
      if (activeSessionId === sid) {
        setActiveSessionId('');
        setMessages([{ role: 'agent', text: t.greeting }]);
      }
    } catch {
      // ignore
    }
  }

  async function handleSavePrompt(e) {
    e.preventDefault();
    if (!editAgent || editBusy) return;
    setEditBusy(true);
    try {
      const res = await fetch(`/api/sub-agents/${encodeURIComponent(editAgent.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: editAgent.name,
          role: editAgent.role,
          system_prompt: editAgent.system_prompt,
        }),
      });
      const data = await res.json();
      if (res.ok && data.sub_agent) {
        setSubAgents((prev) => prev.map((a) => (a.id === data.sub_agent.id ? data.sub_agent : a)));
        setEditAgent(null);
      }
    } catch {
      // ignore
    } finally {
      setEditBusy(false);
    }
  }

  async function handleShareAgent(e) {
    e.preventDefault();
    if (!shareAgent || shareBusy) return;
    setShareBusy(true);
    setShareFeedback(null);
    try {
      const res = await fetch(`/api/sub-agents/${encodeURIComponent(shareAgent.id)}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ country_code: shareCountryCode, phone_number: sharePhone }),
      });
      const data = await res.json();
      if (res.ok) {
        setShareFeedback({ ok: true, text: `✓ ${data.sent_to}` });
        setTimeout(() => {
          setShareAgent(null);
          setSharePhone('');
          setShareFeedback(null);
        }, 1400);
      } else {
        setShareFeedback({ ok: false, text: data.error || 'Failed to share' });
      }
    } catch {
      setShareFeedback({ ok: false, text: 'Connection error' });
    } finally {
      setShareBusy(false);
    }
  }

  async function handleMicToggle() {
    if (micState === 'transcribing') return;

    if (micState === 'listening') {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.lang = lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript.trim()) {
          setChatInput((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
        }
      };
      rec.onerror = () => {
        setMicState('idle');
        recognitionRef.current = null;
      };
      rec.onend = () => {
        setMicState('idle');
        recognitionRef.current = null;
      };
      recognitionRef.current = rec;
      setMicState('listening');
      rec.start();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size === 0) {
          setMicState('idle');
          return;
        }
        setMicState('transcribing');
        try {
          const buf = await blob.arrayBuffer();
          let binary = '';
          const bytes = new Uint8Array(buf);
          for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
          const b64 = btoa(binary);
          const res = await fetch('/api/chat/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ audio_base64: b64, mime_type: recorder.mimeType || 'audio/webm' }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.text) {
              setChatInput((prev) => (prev ? `${prev} ${data.text}` : data.text));
            }
          }
        } catch {
          // ignore
        } finally {
          setMicState('idle');
          mediaRecorderRef.current = null;
        }
      };
      mediaRecorderRef.current = recorder;
      setMicState('listening');
      recorder.start();
    } catch {
      setMicState('idle');
    }
  }

  function openDashboardOrLogin(tab = 'chat') {
    if (user) {
      setDashTab(tab);
      setPage('dashboard');
    } else {
      setAuthModal('login');
    }
  }

  async function handleRequestOtp(e) {
    e.preventDefault();
    setWaBusy(true);
    setWaFeedback(null);
    try {
      const res = await fetch('/api/whatsapp/request-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ country_code: countryCode, phone_number: phoneNumber, include_voice: true }),
      });
      const data = await res.json();
      if (res.ok) {
        setWaStep(2);
        setWaFeedback({ ok: true, text: data.message });
      } else {
        setWaFeedback({ ok: false, text: data.error || 'Failed to send code' });
      }
    } catch {
      setWaFeedback({ ok: false, text: 'Connection error' });
    } finally {
      setWaBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setWaBusy(true);
    setWaFeedback(null);
    try {
      const res = await fetch('/api/whatsapp/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ country_code: countryCode, phone_number: phoneNumber, otp_code: otpCode }),
      });
      const data = await res.json();
      if (res.ok) {
        setVerifiedWa(data.verified_number);
        setWaFeedback({ ok: true, text: `${t.waLinkedSuccess}: ${data.verified_number}` });
        setTimeout(() => {
          setWaModalOpen(false);
          setWaStep(1);
          setOtpCode('');
        }, 1200);
      } else {
        setWaFeedback({ ok: false, text: data.error || 'Invalid code' });
      }
    } catch {
      setWaFeedback({ ok: false, text: 'Connection error' });
    } finally {
      setWaBusy(false);
    }
  }

  async function handleSendChat(e) {
    e.preventDefault();
    if (!token) {
      setAuthModal('login');
      return;
    }
    const text = chatInput.trim();
    if (!text || chatBusy) return;
    setChatInput('');
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setChatBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: text,
          session_id: activeSessionId || null,
        }),
      });
      const data = await res.json();
      if (data.session_id) {
        setActiveSessionId(data.session_id);
        loadSessions('');
      }
      if (data.agent_created || data.agent_updated) {
        refreshSubAgents();
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          text: data.reply || data.error || 'No response',
          audio_url: data.audio_url || null,
        },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: 'agent', text: 'Connection error' }]);
    } finally {
      setChatBusy(false);
    }
  }

  function cycleTheme() {
    const keys = Object.keys(THEMES);
    const nextIdx = (keys.indexOf(prefs.theme) + 1) % keys.length;
    setPrefs((p) => ({ ...p, theme: keys[nextIdx] }));
  }

  const activeTheme = THEMES[prefs.theme] || THEMES[DEFAULT_PREFS.theme];
  const themeTitle = lang === 'ar' ? activeTheme.nameAr : lang === 'fr' ? activeTheme.nameFr : activeTheme.nameEn;

  const sidebarItems = [
    { key: 'workspace', label: t.tabWorkspace, icon: '▣', badge: subAgents.length },
    { key: 'topology', label: t.tabTopology, icon: '◈' },
    { key: 'chat', label: t.tabChat, icon: '◎', badge: sessions.length },
    { key: 'integrations', label: t.tabIntegrations, icon: '◫' },
    { key: 'monitoring', label: t.tabMonitoring, icon: '◉', badge: t.soon, accentBadge: true },
    { key: 'settings', label: t.tabSettings, icon: '⚙' },
  ];

  return (
    <div
      className="app-root"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      data-density={prefs.density}
      data-font-size={prefs.fontSize}
      data-motion={prefs.animations ? 'on' : 'reduced'}
    >
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#" className="brand" onClick={(e) => { e.preventDefault(); setPage('home'); }}>
            <span className="brand-mark" />
            <span>AGENT FATHER</span>
          </a>

          <nav className="nav-links">
            <button type="button" className={`nav-link-btn ${page === 'home' ? 'active' : ''}`} onClick={() => setPage('home')}>
              {t.navHome}
            </button>
            <button type="button" className={`nav-link-btn ${page === 'features' ? 'active' : ''}`} onClick={() => setPage('features')}>
              {t.navFeatures}
            </button>
            <button type="button" className={`nav-link-btn ${page === 'pricing' ? 'active' : ''}`} onClick={() => setPage('pricing')}>
              {t.navPricing}
            </button>
            <button type="button" className={`nav-link-btn ${page === 'status' ? 'active' : ''}`} onClick={() => setPage('status')}>
              {t.navStatus}
            </button>
            {user && (
              <button type="button" className={`nav-link-btn ${page === 'dashboard' ? 'active' : ''}`} onClick={() => setPage('dashboard')}>
                {t.navDash}
              </button>
            )}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={cycleTheme}
              title={t.settingsThemesTitle}
              style={{ padding: '6px 10px', fontSize: '0.75rem' }}
            >
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--accent-primary)', display: 'inline-block' }} />
              <span>{themeTitle}</span>
            </button>

            <div style={{ display: 'flex', border: '1px solid var(--border-subtle)', borderRadius: '6px', overflow: 'hidden' }}>
              {['en', 'fr', 'ar'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  style={{
                    padding: '6px 9px',
                    fontSize: '0.75rem',
                    fontWeight: lang === code ? 700 : 500,
                    background: lang === code ? 'var(--accent-primary)' : 'transparent',
                    color: lang === code ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            {user ? (
              <>
                <span className="nav-user-badge">{user.name}</span>
                <button type="button" className="btn btn-ghost" onClick={handleLogout}>{t.logout}</button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-ghost" onClick={() => setAuthModal('login')}>{t.login}</button>
                <button type="button" className="btn btn-primary" onClick={() => setAuthModal('signup')}>{t.signup}</button>
              </>
            )}
          </div>
        </div>
      </header>

      {page === 'home' && (
        <>
          <section className="hero-full">
            <div className="hero-banner-wrap">
              <img className="hero-banner-img" src="/brand-assets/main.png?v=1795736206" alt="Agent Father" />
            </div>
            <div className="hero-under">
              <h1>AGENT FATHER</h1>
              <p>{t.subtitle}</p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ fontSize: '0.95rem', padding: '12px 28px' }}
                  onClick={() => openDashboardOrLogin('chat')}
                >
                  {user ? t.enterDash : t.getStarted}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ fontSize: '0.95rem', padding: '12px 24px' }}
                  onClick={() => setPage('features')}
                >
                  {t.navFeatures}
                </button>
              </div>
            </div>
          </section>

          <section style={{ padding: '64px 0', borderBottom: '1px solid var(--border-subtle)' }}>
            <div className="container">
              <div style={{ textAlign: 'center', marginBottom: '44px' }}>
                <h2 style={{ fontSize: '1.7rem', fontWeight: 800, letterSpacing: '0.06em', marginBottom: '10px' }}>
                  {t.integrationsTitle}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  {t.integrationsSub}
                </p>
              </div>
              <IntegrationCategories
                t={t}
                verifiedWa={verifiedWa}
                onWaClick={() => {
                  if (!user) setAuthModal('login');
                  else { setWaFeedback(null); setWaModalOpen(true); }
                }}
              />
            </div>
          </section>
        </>
      )}

      {page === 'features' && (
        <section style={{ padding: '64px 0', minHeight: '75vh', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container">
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px' }}>
              {t.featuresTitle}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '40px', maxWidth: '680px' }}>
              {t.featuresSub}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {t.featuresList.map((item) => (
                <div key={item.title} className="af-card" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '10px' }}>{item.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {page === 'pricing' && (
        <section style={{ padding: '64px 0', minHeight: '75vh', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '44px' }}>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '10px' }}>
                {t.pricingTitle}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                {t.pricingSub}
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', maxWidth: '960px', margin: '0 auto' }}>
              {t.plans.filter((p) => !p.highlight && p.price !== 'Custom' && p.price !== 'مخصص' && p.price !== 'Sur mesure').map((plan) => (
                <div
                  key={plan.name}
                  className="af-card"
                  style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}
                >
                  <div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px' }}>{plan.name}</div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '18px' }}>
                      {plan.price} <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 400 }}>{plan.period}</span>
                    </div>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      {plan.features.map((f) => <li key={f}>• {f}</li>)}
                    </ul>
                  </div>
                  <button type="button" className="btn btn-primary" onClick={() => openDashboardOrLogin('chat')}>
                    {t.getStarted}
                  </button>
                </div>
              ))}

              {['Pro', 'Enterprise'].map((tier) => {
                const tierFeatures = tier === 'Pro'
                  ? t.plans.find((p) => p.highlight)?.features
                  : t.plans.find((p) => !p.highlight && (p.price === 'Custom' || p.price === 'مخصص' || p.price === 'Sur mesure'))?.features;
                return (
                  <div
                    key={tier}
                    className="af-card"
                    style={{
                      padding: '28px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '20px',
                      opacity: 0.78,
                      position: 'relative',
                    }}
                  >
                    <div style={{ position: 'absolute', top: 14, right: 14 }}>
                      <span className="cmd-badge accent">{t.soon}</span>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px' }}>{tier}</div>
                      <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '18px', color: 'var(--text-secondary)' }}>
                        —
                      </div>
                      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                        {tierFeatures?.map((f) => <li key={f}>• {f}</li>)}
                      </ul>
                    </div>
                    <button type="button" className="btn btn-ghost" disabled style={{ opacity: 0.55, cursor: 'default' }}>
                      {t.soon}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {page === 'status' && (
        <section style={{ padding: '64px 0', minHeight: '75vh', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container" style={{ maxWidth: '760px' }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px' }}>
              {t.statusTitle}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
              {t.statusSub}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {t.statusItems.map((s) => (
                <div key={s.name} className="af-card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{s.name}</span>
                  <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: s.status === 'OPERATIONAL' ? 'var(--accent-secondary)' : 'var(--text-muted)' }}>
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {page === 'dashboard' && user && (
        <section className="cmd-shell">
          {/* Command Sidebar */}
          <aside className="cmd-sidebar">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div className="cmd-identity">
                <div className="panel-label">{t.dashWelcome}</div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800 }}>{user.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', color: verifiedWa ? 'var(--accent-secondary)' : 'var(--text-secondary)' }} className="mono">
                  <span>●</span>
                  <span>{verifiedWa || t.notLinked}</span>
                </div>
              </div>

              <nav className="cmd-nav">
                {sidebarItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setDashTab(item.key)}
                    className={`cmd-nav-item ${dashTab === item.key ? 'active' : ''}`}
                  >
                    <span className="cmd-nav-left">
                      <span style={{ color: dashTab === item.key ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className={`cmd-badge ${item.accentBadge ? 'accent' : ''}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: '100%', justifyContent: 'space-between', fontSize: '0.78rem' }}
                onClick={() => { setWaFeedback(null); setWaModalOpen(true); }}
              >
                <span>WhatsApp</span>
                <span className="mono" style={{ color: verifiedWa ? 'var(--accent-secondary)' : 'var(--accent-primary)' }}>
                  {verifiedWa ? t.linked : t.connect}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', fontSize: '0.82rem' }}
                onClick={() => setDashTab('chat')}
              >
                {t.openChatBtn}
              </button>
            </div>
          </aside>

          {/* Main Command Workspace */}
          <main className="cmd-main">
            {/* Telemetry Ribbon */}
            <div className="telemetry-ribbon">
              <div className="telemetry-card">
                <span className="telemetry-label">{t.agentsCountLabel}</span>
                <div className="telemetry-val mono">
                  <span>{subAgents.length}</span>
                  <span className="cmd-badge accent">AGENTS</span>
                </div>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">{t.sessionsCountLabel}</span>
                <div className="telemetry-val mono">
                  <span>{sessions.length}</span>
                  <span className="cmd-badge">HUB</span>
                </div>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">{t.waChannelLabel}</span>
                <div className="telemetry-val" style={{ fontSize: '0.88rem' }}>
                  <span style={{ color: verifiedWa ? 'var(--accent-secondary)' : 'var(--text-secondary)' }}>
                    {verifiedWa || t.notLinked}
                  </span>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t.waGroupModeActive}</span>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">{t.engineStateLabel}</span>
                <div className="telemetry-val" style={{ fontSize: '0.88rem', color: 'var(--accent-secondary)' }}>
                  <span>● {t.onlineReady}</span>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t.engineStateOk}</span>
              </div>
            </div>

            {dashTab === 'workspace' && (
              <WorkspaceTab
                t={t}
                subAgents={subAgents}
                defaultView={prefs.defaultView}
                sessionsCount={sessions.length}
                verifiedWa={verifiedWa}
                onOpenChat={() => setDashTab('chat')}
                onOpenWa={() => { setWaFeedback(null); setWaModalOpen(true); }}
                onDeleteAgent={handleDeleteSubAgent}
                onEditPrompt={setEditAgent}
                onOpenShare={(sa) => { setShareFeedback(null); setSharePhone(''); setShareAgent(sa); }}
              />
            )}

            {dashTab === 'topology' && (
              <TopologyTab
                t={t}
                subAgents={subAgents}
                sessionsCount={sessions.length}
                verifiedWa={verifiedWa}
                onOpenChat={() => setDashTab('chat')}
                onOpenWa={() => { setWaFeedback(null); setWaModalOpen(true); }}
                onEditPrompt={setEditAgent}
                onOpenShare={(sa) => { setShareFeedback(null); setSharePhone(''); setShareAgent(sa); }}
              />
            )}

            {dashTab === 'chat' && (
              <ChatTab
                t={t}
                sessions={sessions}
                activeSessionId={activeSessionId}
                messages={messages}
                chatInput={chatInput}
                setChatInput={setChatInput}
                chatBusy={chatBusy}
                micState={micState}
                chatEndRef={chatEndRef}
                onNewSession={handleNewSession}
                onSelectSession={selectSession}
                onDeleteSession={handleDeleteSession}
                onSendChat={handleSendChat}
                onMicToggle={handleMicToggle}
              />
            )}

            {dashTab === 'integrations' && (
              <IntegrationCategories
                t={t}
                verifiedWa={verifiedWa}
                onWaClick={() => { setWaFeedback(null); setWaModalOpen(true); }}
              />
            )}

            {dashTab === 'monitoring' && (
              <MonitoringTab t={t} subAgents={subAgents} />
            )}

            {dashTab === 'settings' && (
              <SettingsTab
                t={t}
                lang={lang}
                setLang={setLang}
                prefs={prefs}
                setPrefs={setPrefs}
                user={user}
                verifiedWa={verifiedWa}
                onOpenWa={() => { setWaFeedback(null); setWaModalOpen(true); }}
              />
            )}
          </main>
        </section>
      )}

      <footer className="footer">
        <div className="container footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="brand-mark" />
            <span>AGENT FATHER</span>
          </div>
          <span>© 2026 Agent Father</span>
        </div>
      </footer>

      <EditPromptModal
        t={t}
        editAgent={editAgent}
        setEditAgent={setEditAgent}
        editBusy={editBusy}
        onSavePrompt={handleSavePrompt}
      />

      <ShareAgentModal
        t={t}
        shareAgent={shareAgent}
        setShareAgent={setShareAgent}
        shareCountryCode={shareCountryCode}
        setShareCountryCode={setShareCountryCode}
        sharePhone={sharePhone}
        setSharePhone={setSharePhone}
        shareBusy={shareBusy}
        shareFeedback={shareFeedback}
        onShareAgent={handleShareAgent}
      />

      <WhatsAppOtpModal
        t={t}
        waModalOpen={waModalOpen}
        setWaModalOpen={setWaModalOpen}
        waStep={waStep}
        setWaStep={setWaStep}
        countryCode={countryCode}
        setCountryCode={setCountryCode}
        phoneNumber={phoneNumber}
        setPhoneNumber={setPhoneNumber}
        otpCode={otpCode}
        setOtpCode={setOtpCode}
        waBusy={waBusy}
        waFeedback={waFeedback}
        onRequestOtp={handleRequestOtp}
        onVerifyOtp={handleVerifyOtp}
      />

      <AuthModal
        t={t}
        authModal={authModal}
        setAuthModal={setAuthModal}
        authForm={authForm}
        setAuthForm={setAuthForm}
        authMsg={authMsg}
        onSubmit={handleAuthSubmit}
      />
    </div>
  );
}
