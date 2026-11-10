import React, { useState } from 'react';
import {
  Network,
  Server,
  ArrowRight,
  ArrowLeftRight,
  Cpu,
  Radio,
  Info,
} from 'lucide-react';
import { architectureDiagrams } from '../data/site';
import type { ArchitectureDiagram, ArchitectureDiagramNode } from '../data/site';

interface ArchitectureDiagramsProps {
  initialDiagramId?: string;
}

export const ArchitectureDiagrams: React.FC<ArchitectureDiagramsProps> = ({
  initialDiagramId,
}) => {
  const [activeDiagramId, setActiveDiagramId] = useState<string>(
    initialDiagramId || architectureDiagrams[0]?.id || ''
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const activeDiagram: ArchitectureDiagram =
    architectureDiagrams.find((d) => d.id === activeDiagramId) || architectureDiagrams[0];

  const activeNode: ArchitectureDiagramNode =
    activeDiagram.nodes.find((n) => n.id === selectedNodeId) || activeDiagram.nodes[0];

  const handleDiagramChange = (id: string) => {
    setActiveDiagramId(id);
    const targetDiag = architectureDiagrams.find((d) => d.id === id);
    if (targetDiag && targetDiag.nodes.length > 0) {
      setSelectedNodeId(targetDiag.nodes[0].id);
    }
  };

  const getCategoryBadgeStyle = (category: ArchitectureDiagramNode['category']) => {
    switch (category) {
      case 'on-prem':
        return { background: 'rgba(37, 99, 235, 0.15)', color: '#60a5fa', borderColor: 'rgba(37, 99, 235, 0.35)' };
      case 'cloud':
        return { background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', borderColor: 'rgba(6, 182, 212, 0.35)' };
      case 'network':
        return { background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', borderColor: 'rgba(245, 158, 11, 0.35)' };
      case 'security':
        return { background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.35)' };
      case 'process':
        return { background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.35)' };
      default:
        return { background: 'rgba(148, 163, 184, 0.15)', color: '#94a3b8', borderColor: 'rgba(148, 163, 184, 0.35)' };
    }
  };

  return (
    <div className="architecture-diagram-card" id="architecture-diagrams-section">
      {/* Header and Context */}
      <div className="diagram-header-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Network size={14} />
              <span>ENTERPRISE TOPOLOGY BLUEPRINTS</span>
            </span>
            <h2 className="section-title" style={{ fontSize: '1.75rem', margin: '4px 0 8px 0' }}>
              Interactive Systems Architecture<span>.</span>
            </h2>
            <p className="section-lead" style={{ margin: 0, maxWidth: '680px', fontSize: '0.9375rem' }}>
              High-availability infrastructure topology designs spanning identity, directory services, core networking, and security perimeters.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 'var(--radius-lg)', background: 'var(--surface2)', border: '1px solid var(--line)', fontSize: '0.75rem', color: 'var(--muted)', maxWidth: '340px' }}>
            <Info size={16} className="text-cyan shrink-0" />
            <span>Click any node to inspect operational protocols, ports, and resilience controls.</span>
          </div>
        </div>

        {/* Diagram Selector Tabs */}
        <div className="diagram-tabs-row" style={{ margin: '14px 0 0 0' }}>
          {architectureDiagrams.map((diag) => {
            const isSelected = diag.id === activeDiagramId;
            return (
              <button
                key={diag.id}
                onClick={() => handleDiagramChange(diag.id)}
                className={`diagram-tab-btn ${isSelected ? 'active' : ''}`}
              >
                <Cpu size={14} />
                <span>{diag.title.split('&')[0].trim()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Diagram Canvas */}
      <div>
        <div className="diagram-banner-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
            <Radio size={13} className="text-cyan" />
            <span>{activeDiagram.category}</span>
          </div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.25rem', fontWeight: 700, color: 'var(--fg)' }}>
            {activeDiagram.title}
          </h3>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.5, maxWidth: '820px' }}>
            {activeDiagram.description}
          </p>
        </div>

        {/* Nodes Grid Canvas */}
        <div className="diagram-nodes-grid">
          {activeDiagram.nodes.map((node) => {
            const isNodeSelected = node.id === activeNode.id;
            const badgeStyle = getCategoryBadgeStyle(node.category);
            return (
              <div
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                className={`diagram-node-item ${isNodeSelected ? 'selected' : ''}`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setSelectedNodeId(node.id);
                  }
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span
                      style={{
                        ...badgeStyle,
                        fontSize: '0.625rem',
                        fontFamily: 'var(--font-mono)',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        borderWidth: 1,
                        borderStyle: 'solid',
                        textTransform: 'uppercase',
                        fontWeight: 700,
                      }}
                    >
                      {node.category}
                    </span>
                    <span style={{ fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
                      ID: {node.id}
                    </span>
                  </div>

                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9375rem', fontWeight: 700, color: 'var(--fg)' }}>
                    {node.label}
                  </h4>
                  <p style={{ margin: '0 0 8px 0', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>
                    {node.sublabel}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.45 }}>
                    {node.description}
                  </p>
                </div>

                {node.portsProtocols && (
                  <div style={{ paddingTop: 10, borderTop: '1px solid var(--line)', marginTop: 8 }}>
                    <span style={{ display: 'block', fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', color: '#38bdf8', background: 'rgba(56, 189, 248, 0.08)', padding: '3px 8px', borderRadius: 4, border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                      {node.portsProtocols}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Node Detailed Inspector */}
        {activeNode && (
          <div className="diagram-inspector-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 14, borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--blue)', display: 'grid', placeItems: 'center', color: '#fff' }}>
                  <Server size={20} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h4 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: 'var(--fg)' }}>
                      {activeNode.label}
                    </h4>
                    <span
                      style={{
                        ...getCategoryBadgeStyle(activeNode.category),
                        fontSize: '0.625rem',
                        fontFamily: 'var(--font-mono)',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        borderWidth: 1,
                        borderStyle: 'solid',
                        textTransform: 'uppercase',
                        fontWeight: 700,
                      }}
                    >
                      {activeNode.category}
                    </span>
                  </div>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>
                    {activeNode.sublabel}
                  </p>
                </div>
              </div>
              <div style={{ fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', background: 'var(--surface2)', padding: '6px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--line)', color: 'var(--muted)' }}>
                ACTIVE TELEMETRY NODE
              </div>
            </div>

            <p style={{ margin: '14px 0', fontSize: '0.875rem', color: 'var(--fg-soft)', lineHeight: 1.6 }}>
              {activeNode.description}
            </p>

            {/* Ports and Protocols Bar */}
            {activeNode.portsProtocols && (
              <div style={{ marginBottom: 14 }}>
                <span style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 4 }}>
                  Bound Ports &amp; Operational Protocols:
                </span>
                <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--surface2)', color: 'var(--cyan)', border: '1px solid var(--line)', fontWeight: 500 }}>
                  {activeNode.portsProtocols}
                </div>
              </div>
            )}

            {/* Best Practice Note */}
            {activeNode.bestPractice && (
              <div style={{ paddingTop: 12, borderTop: '1px solid var(--line)' }}>
                <span style={{ display: 'block', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#34d399', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>
                  Hardening &amp; Resilience Standard:
                </span>
                <p style={{ margin: 0, fontSize: '0.8125rem', fontFamily: 'var(--font-mono)', color: 'var(--fg-soft)', lineHeight: 1.5 }}>
                  {activeNode.bestPractice}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Interconnected Flow & Protocol Matrix */}
        <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginBottom: 12 }}>
            <ArrowLeftRight size={14} className="text-blue" />
            <span>Inter-Node Protocol Flow Matrix</span>
          </div>
          <div className="diagram-matrix-grid">
            {activeDiagram.connections.map((conn, idx) => {
              const fromNode = activeDiagram.nodes.find((n) => n.id === conn.from);
              const toNode = activeDiagram.nodes.find((n) => n.id === conn.to);
              return (
                <div key={idx} className="diagram-matrix-node">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ color: 'var(--fg)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '42%' }}>
                      {fromNode?.label || conn.from}
                    </span>
                    <ArrowRight size={12} className="text-blue shrink-0" />
                    <span style={{ color: 'var(--fg)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '42%', textAlign: 'right' }}>
                      {toNode?.label || conn.to}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, borderTop: '1px solid var(--line)', fontSize: '0.6875rem' }}>
                    <span style={{ color: 'var(--cyan)', fontWeight: 600 }}>{conn.label || 'Synchronized Unicast'}</span>
                    <span style={{ color: 'var(--muted)' }}>Active</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
