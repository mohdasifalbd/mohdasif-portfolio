import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Network,
  Server,
  ArrowRight,
  ArrowLeftRight,
  Cpu,
  Radio,
  Info,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
} from 'lucide-react';
import { architectureDiagrams } from '../data/site';
import type { ArchitectureDiagram, ArchitectureDiagramNode } from '../data/site';

interface ArchitectureDiagramsProps {
  initialDiagramId?: string;
}

const DIAGRAM_COORDINATES: Record<string, Record<string, { x: number; y: number }>> = {
  'ad-hybrid-flow': {
    'onprem-dc': { x: 50, y: 140 },
    'entra-connect': { x: 270, y: 40 },
    'entra-cloud': { x: 490, y: 40 },
    'm365-apps': { x: 710, y: 40 },
    'endpoints': { x: 270, y: 240 },
  },
  'dns-dhcp-resilience': {
    'client-node': { x: 50, y: 140 },
    'l2-switch': { x: 270, y: 140 },
    'dhcp-cluster': { x: 490, y: 40 },
    'dns-ad-integrated': { x: 490, y: 240 },
    'fw-gateway': { x: 710, y: 140 },
  },
};

export const ArchitectureDiagrams: React.FC<ArchitectureDiagramsProps> = ({
  initialDiagramId,
}) => {
  const [activeDiagramId, setActiveDiagramId] = useState<string>(
    initialDiagramId || architectureDiagrams[0]?.id || ''
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Full-screen zoom/pan modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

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
    // Reset zoom and pan when switching diagrams
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isModalOpen) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  // Zoom helpers
  const handleZoomIn = () => setZoomLevel((z) => Math.min(2.5, +(z + 0.2).toFixed(2)));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(0.6, +(z - 0.2).toFixed(2)));
  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Drag-to-pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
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

  const getNodeCoords = (nodeId: string, index: number) => {
    const coordsMap = DIAGRAM_COORDINATES[activeDiagram.id];
    if (coordsMap && coordsMap[nodeId]) {
      return coordsMap[nodeId];
    }
    return { x: 50 + (index % 4) * 220, y: 50 + Math.floor(index / 4) * 150 };
  };

  const renderTopologySvg = (isModalView: boolean) => {
    const nodeWidth = 176;
    const nodeHeight = 84;

    return (
      <svg
        viewBox="0 0 940 370"
        className="diagram-topology-svg"
        style={{
          width: '100%',
          height: isModalView ? '100%' : 'auto',
          maxHeight: isModalView ? '70vh' : '420px',
          display: 'block',
        }}
      >
        <defs>
          <marker
            id="topo-arrow"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#38bdf8" />
          </marker>
          <filter id="topo-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Connections Layer */}
        {activeDiagram.connections.map((conn, idx) => {
          const fromIdx = activeDiagram.nodes.findIndex((n) => n.id === conn.from);
          const toIdx = activeDiagram.nodes.findIndex((n) => n.id === conn.to);
          const fromPos = getNodeCoords(conn.from, fromIdx >= 0 ? fromIdx : 0);
          const toPos = getNodeCoords(conn.to, toIdx >= 0 ? toIdx : 1);

          const startX = fromPos.x + nodeWidth;
          const startY = fromPos.y + nodeHeight / 2;
          const endX = toPos.x;
          const endY = toPos.y + nodeHeight / 2;

          // Midpoint curve calculation
          const midX = (startX + endX) / 2;
          const midY = (startY + endY) / 2;
          const isHighlighted =
            activeNode.id === conn.from ||
            activeNode.id === conn.to ||
            hoveredNodeId === conn.from ||
            hoveredNodeId === conn.to;

          const pathD = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX - 8} ${endY}`;

          return (
            <g key={idx} className="topology-conn-group">
              <path
                d={pathD}
                fill="none"
                stroke={isHighlighted ? '#22d3ee' : 'var(--line-strong)'}
                strokeWidth={isHighlighted ? 2.5 : 1.5}
                strokeDasharray={isHighlighted ? '6 3' : 'none'}
                markerEnd="url(#topo-arrow)"
                filter={isHighlighted ? 'url(#topo-glow)' : 'none'}
                style={{ transition: 'stroke 0.2s, stroke-width 0.2s' }}
              />
              <rect
                x={midX - 52}
                y={midY - 10}
                width="104"
                height="20"
                rx="4"
                fill="var(--surface)"
                stroke={isHighlighted ? '#22d3ee' : 'var(--line)'}
                strokeWidth="1"
              />
              <text
                x={midX}
                y={midY + 3.5}
                textAnchor="middle"
                fontSize="9"
                fontFamily="var(--font-mono)"
                fill={isHighlighted ? '#38bdf8' : 'var(--muted)'}
                fontWeight="600"
              >
                {conn.label ? (conn.label.length > 18 ? conn.label.slice(0, 16) + '..' : conn.label) : 'Flow'}
              </text>
            </g>
          );
        })}

        {/* Nodes Layer */}
        {activeDiagram.nodes.map((node, idx) => {
          const pos = getNodeCoords(node.id, idx);
          const isSelected = activeNode.id === node.id;
          const isHovered = hoveredNodeId === node.id;
          const badgeStyle = getCategoryBadgeStyle(node.category);

          return (
            <g
              key={node.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              className={`topology-node-group ${isSelected ? 'selected' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedNodeId(node.id);
              }}
              onMouseEnter={() => setHoveredNodeId(node.id)}
              onMouseLeave={() => setHoveredNodeId(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                width={nodeWidth}
                height={nodeHeight}
                rx="10"
                fill="var(--surface)"
                stroke={isSelected ? '#22d3ee' : isHovered ? '#60a5fa' : 'var(--line)'}
                strokeWidth={isSelected ? 2 : 1}
                filter={isSelected ? 'url(#topo-glow)' : 'none'}
                style={{ transition: 'all 0.18s ease' }}
              />

              {/* Node Category Pill */}
              <rect
                x="10"
                y="10"
                width="64"
                height="16"
                rx="3"
                fill={badgeStyle.background}
                stroke={badgeStyle.borderColor}
                strokeWidth="1"
              />
              <text
                x="42"
                y="21.5"
                textAnchor="middle"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill={badgeStyle.color}
                style={{ textTransform: 'uppercase' }}
              >
                {node.category}
              </text>

              {/* Node ID */}
              <text
                x={nodeWidth - 10}
                y="21"
                textAnchor="end"
                fontSize="9"
                fontFamily="var(--font-mono)"
                fill="var(--muted)"
              >
                {node.id}
              </text>

              {/* Node Label */}
              <text
                x="10"
                y="43"
                fontSize="12.5"
                fontWeight="700"
                fontFamily="var(--font-heading)"
                fill="var(--fg)"
              >
                {node.label.length > 19 ? node.label.slice(0, 18) + '…' : node.label}
              </text>

              {/* Node Sublabel */}
              <text
                x="10"
                y="58"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fill="var(--cyan)"
              >
                {node.sublabel.length > 24 ? node.sublabel.slice(0, 23) + '…' : node.sublabel}
              </text>

              {/* Port pill */}
              {node.portsProtocols && (
                <text
                  x="10"
                  y="74"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--muted)"
                >
                  {node.portsProtocols.length > 25 ? node.portsProtocols.slice(0, 24) + '…' : node.portsProtocols}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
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
            <span>Click any node to inspect protocols, or click Full-Screen to zoom and pan.</span>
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

        {/* Interactive SVG Topology Blueprint Canvas */}
        <div className="topology-svg-wrapper">
          <div className="topology-svg-header">
            <span className="topology-status-pill">
              <span className="topology-pulse-dot" /> LIVE TOPOLOGY BLUEPRINT
            </span>
            <button
              type="button"
              className="diagram-fullscreen-trigger"
              onClick={() => setIsModalOpen(true)}
              aria-label="Open Full-Screen Zoomable Architecture Modal"
            >
              <Maximize2 size={13} />
              <span>Full-Screen Blueprint</span>
            </button>
          </div>

          <div
            className="topology-svg-canvas"
            onClick={() => setIsModalOpen(true)}
            title="Click to view full-screen zoomable blueprint"
          >
            {renderTopologySvg(false)}
          </div>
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

      {/* Full-Screen Zoomable Architecture Modal */}
      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="diagram-modal-backdrop animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Full-Screen Architecture Topology Viewer"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="diagram-modal-window"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="diagram-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Cpu size={18} className="text-cyan" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: 'var(--text)' }}>
                    {activeDiagram.title}
                  </h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
                    Enterprise Topology Viewer · Drag to Pan · Click Nodes to Inspect
                  </p>
                </div>
              </div>

              {/* Zoom & Action Controls */}
              <div className="diagram-modal-controls">
                <button
                  type="button"
                  className="diagram-ctrl-btn"
                  onClick={handleZoomOut}
                  title="Zoom Out (-)"
                  aria-label="Zoom Out"
                >
                  <ZoomOut size={15} />
                </button>

                <span className="diagram-zoom-badge">
                  {Math.round(zoomLevel * 100)}%
                </span>

                <button
                  type="button"
                  className="diagram-ctrl-btn"
                  onClick={handleZoomIn}
                  title="Zoom In (+)"
                  aria-label="Zoom In"
                >
                  <ZoomIn size={15} />
                </button>

                <button
                  type="button"
                  className="diagram-ctrl-btn"
                  onClick={handleResetZoom}
                  title="Reset Zoom & Pan (1:1)"
                  aria-label="Reset Zoom and Pan"
                >
                  <RotateCcw size={14} />
                </button>

                <button
                  type="button"
                  className="diagram-modal-close-btn"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close Full-Screen View (ESC)"
                  title="Close (ESC)"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Interactive Canvas Body */}
            <div
              className={`diagram-modal-canvas-area ${isDragging ? 'dragging' : ''}`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <div
                className="diagram-modal-transform-container"
                style={{
                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
                  transformOrigin: 'center center',
                  transition: isDragging ? 'none' : 'transform 0.15s ease-out',
                }}
              >
                {renderTopologySvg(true)}
              </div>
            </div>

            {/* Modal Bottom Inspector Drawer */}
            <div className="diagram-modal-footer-inspector">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
                <strong style={{ fontSize: '0.9375rem', color: 'var(--text)' }}>
                  {activeNode.label}
                </strong>
                <span style={{ fontSize: '0.8125rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>
                  ({activeNode.sublabel})
                </span>
              </div>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.4 }}>
                {activeNode.description} {activeNode.portsProtocols && <span>· <strong>Ports:</strong> {activeNode.portsProtocols}</span>}
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
