import { useState } from 'react';

export function TopologyTab({
  t,
  subAgents,
  sessionsCount,
  verifiedWa,
  onOpenChat,
  onOpenWa,
  onEditPrompt,
  onOpenShare,
}) {
  const [selectedId, setSelectedId] = useState('core');
  const [layoutMode, setLayoutMode] = useState('flow'); // 'flow' | 'radial'

  const selectedAgent = subAgents.find((a) => a.id === selectedId) || null;

  // Compute coordinates cleanly inside a 840x420 viewBox for responsive vector edges
  const width = 840;
  const height = 430;
  const isRadial = layoutMode === 'radial';

  const corePos = isRadial ? { x: 420, y: 215 } : { x: 390, y: 215 };
  const webPos = isRadial ? { x: 130, y: 120 } : { x: 125, y: 130 };
  const waPos = isRadial ? { x: 130, y: 310 } : { x: 125, y: 300 };

  const agentNodes = subAgents.map((sa, idx) => {
    const count = subAgents.length;
    if (isRadial) {
      const startAngle = -Math.PI * 0.42;
      const endAngle = Math.PI * 0.42;
      const angle = count === 1 ? 0 : startAngle + (idx / (count - 1)) * (endAngle - startAngle);
      const radiusX = 275;
      const radiusY = 160;
      return {
        agent: sa,
        x: Math.round(corePos.x + Math.cos(angle) * radiusX),
        y: Math.round(corePos.y + Math.sin(angle) * radiusY),
      };
    }
    const topPad = 70;
    const usableH = height - topPad * 2;
    const y = count === 1 ? corePos.y : Math.round(topPad + (idx / (count - 1)) * usableH);
    return {
      agent: sa,
      x: 695,
      y,
    };
  });

  function renderEdge(x1, y1, x2, y2, active, key) {
    const midX = (x1 + x2) / 2;
    const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
    return (
      <g key={key}>
        <path
          d={d}
          fill="none"
          stroke={active ? 'var(--accent-primary)' : 'var(--border-strong)'}
          strokeWidth={active ? 2.4 : 1.6}
          opacity={active ? 0.9 : 0.65}
        />
        <path
          d={d}
          fill="none"
          stroke={active ? 'var(--accent-secondary)' : 'var(--accent-primary)'}
          strokeWidth={active ? 2 : 1.4}
          className="topo-edge-animated"
          opacity={active ? 0.95 : 0.55}
        />
      </g>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header & Layout Mode Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '4px' }}>{t.topologyTitle}</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', maxWidth: '680px' }}>{t.topologySub}</p>
        </div>
        <div style={{ display: 'flex', gap: '6px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', padding: '4px', borderRadius: '8px' }}>
          {[
            { key: 'flow', label: t.topologyLayoutFlow },
            { key: 'radial', label: t.topologyLayoutRadial },
          ].map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setLayoutMode(m.key)}
              className={`btn ${layoutMode === m.key ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', fontSize: '0.78rem', border: 'none' }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Blueprint + Inspector Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: '16px', alignItems: 'stretch' }} className="chat-shell-grid">
        {/* Interactive SVG Topology Canvas */}
        <div className="topo-canvas-bg" style={{ padding: '16px', minHeight: '440px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }} className="mono">
            <span>{t.topologyChannels}</span>
            <span>{t.topologyCore}</span>
            <span>{t.topologyAgentsTier} ({subAgents.length})</span>
          </div>

          <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block', direction: 'ltr' }}>
            {/* Channel Edges -> Core */}
            {renderEdge(webPos.x + 88, webPos.y, corePos.x - 95, corePos.y - 14, selectedId === 'web' || selectedId === 'core', 'edge-web')}
            {renderEdge(waPos.x + 88, waPos.y, corePos.x - 95, corePos.y + 14, selectedId === 'whatsapp' || selectedId === 'core', 'edge-wa')}

            {/* Core Edges -> Sub-Agents */}
            {agentNodes.map(({ agent, x, y }) =>
              renderEdge(corePos.x + 95, corePos.y, x - 92, y, selectedId === agent.id || selectedId === 'core', `edge-${agent.id}`)
            )}

            {/* Empty planned slot if zero agents */}
            {agentNodes.length === 0 &&
              renderEdge(corePos.x + 95, corePos.y, 695 - 92, corePos.y, false, 'edge-placeholder')}

            {/* Node: Web & Voice Hub */}
            <g transform={`translate(${webPos.x - 88}, ${webPos.y - 34})`} style={{ cursor: 'pointer' }} onClick={() => setSelectedId('web')}>
              <rect
                width="176"
                height="68"
                rx="10"
                fill="var(--bg-surface)"
                stroke={selectedId === 'web' ? 'var(--accent-primary)' : 'var(--border-strong)'}
                strokeWidth={selectedId === 'web' ? 2.2 : 1.2}
              />
              <circle cx="20" cy="24" r="5" fill="var(--accent-secondary)" />
              <text x="34" y="28" fill="var(--text-primary)" fontSize="12" fontWeight="700">{t.topologyWebNode}</text>
              <text x="16" y="49" fill="var(--text-secondary)" fontSize="11" fontFamily="JetBrains Mono, monospace">
                {sessionsCount} {t.sessionsCountLabel}
              </text>
            </g>

            {/* Node: WhatsApp Gateway */}
            <g transform={`translate(${waPos.x - 88}, ${waPos.y - 34})`} style={{ cursor: 'pointer' }} onClick={() => setSelectedId('whatsapp')}>
              <rect
                width="176"
                height="68"
                rx="10"
                fill="var(--bg-surface)"
                stroke={selectedId === 'whatsapp' ? 'var(--accent-primary)' : verifiedWa ? 'var(--accent-secondary)' : 'var(--border-strong)'}
                strokeWidth={selectedId === 'whatsapp' ? 2.2 : 1.2}
              />
              <circle cx="20" cy="24" r="5" fill={verifiedWa ? 'var(--accent-secondary)' : 'var(--accent-primary)'} />
              <text x="34" y="28" fill="var(--text-primary)" fontSize="12" fontWeight="700">{t.topologyWaNode}</text>
              <text x="16" y="49" fill="var(--text-secondary)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                {verifiedWa || t.notLinked}
              </text>
            </g>

            {/* Node: Core Orchestrator */}
            <g transform={`translate(${corePos.x - 95}, ${corePos.y - 44})`} style={{ cursor: 'pointer' }} onClick={() => setSelectedId('core')}>
              <rect
                width="190"
                height="88"
                rx="12"
                fill="var(--bg-elevated)"
                stroke={selectedId === 'core' ? 'var(--accent-primary)' : 'var(--border-strong)'}
                strokeWidth={selectedId === 'core' ? 2.5 : 1.5}
              />
              <rect x="0" y="0" width="190" height="5" rx="2" fill="var(--accent-primary)" />
              <text x="95" y="34" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800" letterSpacing="1">
                AGENT FATHER
              </text>
              <text x="95" y="54" textAnchor="middle" fill="var(--accent-secondary)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                ORCHESTRATOR HUB
              </text>
              <text x="95" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {t.onlineReady}
              </text>
            </g>

            {/* Nodes: Sub-Agents */}
            {agentNodes.map(({ agent, x, y }, idx) => {
              const active = selectedId === agent.id;
              const skillsCount = Array.isArray(agent.skills) ? agent.skills.length : 0;
              const helpersCount = Array.isArray(agent.helpers) ? agent.helpers.length : 0;
              return (
                <g
                  key={agent.id}
                  transform={`translate(${x - 92}, ${y - 34})`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedId(agent.id)}
                >
                  <rect
                    width="184"
                    height="68"
                    rx="10"
                    fill="var(--bg-surface)"
                    stroke={active ? 'var(--accent-primary)' : 'var(--border-strong)'}
                    strokeWidth={active ? 2.2 : 1.2}
                  />
                  <text x="14" y="23" fill="var(--accent-primary)" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    #{String(idx + 1).padStart(2, '0')}
                  </text>
                  <text x="38" y="24" fill="var(--text-primary)" fontSize="12" fontWeight="700">
                    {agent.name.length > 17 ? `${agent.name.slice(0, 17)}…` : agent.name}
                  </text>
                  <text x="14" y="48" fill="var(--text-secondary)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                    {skillsCount} {t.skillsLabel} · {helpersCount} {t.helpersLabel}
                  </text>
                </g>
              );
            })}

            {agentNodes.length === 0 && (
              <g transform={`translate(${695 - 92}, ${corePos.y - 34})`} style={{ cursor: 'pointer' }} onClick={onOpenChat}>
                <rect
                  width="184"
                  height="68"
                  rx="10"
                  fill="var(--bg-surface)"
                  stroke="var(--border-strong)"
                  strokeDasharray="5 4"
                />
                <text x="92" y="31" textAnchor="middle" fill="var(--text-secondary)" fontSize="12" fontWeight="700">
                  + {t.createAgentInChat}
                </text>
                <text x="92" y="49" textAnchor="middle" fill="var(--text-muted)" fontSize="10">
                  {t.tabChat}
                </text>
              </g>
            )}
          </svg>

          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            {t.topologySelectHint}
          </div>
        </div>

        {/* Right/Side Inspector Panel */}
        <div className="af-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="panel-label">Node Inspector</div>

          {selectedId === 'core' && (
            <>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-primary)' }}>Agent Father Core</div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {t.topologyCoreDesc}
              </p>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', background: 'var(--bg-inset)', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }} className="mono">
                • {subAgents.length} {t.agentsCountLabel}
                <br />
                • {sessionsCount} {t.sessionsCountLabel}
                <br />
                • {t.engineStateOk}
              </div>
              <button type="button" className="btn btn-primary" style={{ marginTop: 'auto' }} onClick={onOpenChat}>
                {t.openChatBtn}
              </button>
            </>
          )}

          {selectedId === 'web' && (
            <>
              <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>{t.topologyWebNode}</div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                ● {t.isolatedSession} — {sessionsCount} {t.sessionsCountLabel}
              </p>
              <button type="button" className="btn btn-primary" style={{ marginTop: 'auto' }} onClick={onOpenChat}>
                {t.openChatBtn}
              </button>
            </>
          )}

          {selectedId === 'whatsapp' && (
            <>
              <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>{t.topologyWaNode}</div>
              <div style={{ fontSize: '0.82rem', color: verifiedWa ? 'var(--accent-secondary)' : 'var(--accent-primary)' }} className="mono">
                {verifiedWa || t.notLinked}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                • {t.waGroupModeActive}
                <br />
                • {t.monitoringOutbound}
              </div>
              <button type="button" className="btn btn-primary" style={{ marginTop: 'auto' }} onClick={onOpenWa}>
                {verifiedWa ? t.waModalTitle : t.linkWaBtn}
              </button>
            </>
          )}

          {selectedAgent && (
            <>
              <div style={{ fontSize: '1.08rem', fontWeight: 800 }}>{selectedAgent.name}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', background: 'var(--bg-inset)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', lineHeight: 1.55, maxHeight: '170px', overflowY: 'auto' }}>
                {selectedAgent.system_prompt || '—'}
              </div>
              {Array.isArray(selectedAgent.skills) && selectedAgent.skills.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {selectedAgent.skills.map((sk) => (
                    <span key={sk} className="cmd-badge">{sk}</span>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto' }}>
                <button type="button" className="btn btn-ghost" onClick={() => onEditPrompt({ ...selectedAgent })}>
                  ✏️ {t.configureBtn}
                </button>
                <button type="button" className="btn btn-primary" onClick={() => onOpenShare(selectedAgent)}>
                  {t.shareBtn}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
