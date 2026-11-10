import React from 'react';
import {
  Clock,
  ShieldCheck,
  Layers,
  FileCode,
  Lock,
  Activity,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { impactMetrics } from '../data/site';

export const ImpactDashboard: React.FC = () => {
  const getMetricIcon = (label: string) => {
    if (label.includes('Experience')) return <Clock size={20} className="text-blue" />;
    if (label.includes('Escalation')) return <ShieldCheck size={20} className="text-green" />;
    if (label.includes('Competencies')) return <Layers size={20} className="text-cyan" />;
    if (label.includes('Operating')) return <FileCode size={20} className="text-amber" />;
    if (label.includes('Philosophy')) return <Lock size={20} className="text-indigo" />;
    return <Activity size={20} className="text-rose" />;
  };

  return (
    <div className="impact-dashboard-card" id="operational-impact-section">
      <div className="impact-header-row">
        <div className="impact-title-group">
          <Activity size={18} className="text-cyan pulse-anim" />
          <span className="impact-badge-label">
            OPERATIONAL TELEMETRY &amp; SLA MILESTONES
          </span>
        </div>
        <div className="impact-verified-tag">
          <CheckCircle2 size={14} className="text-green" />
          <span>User-Verified Metrics Only</span>
        </div>
      </div>

      {/* Grid of 6 Metrics */}
      <div className="impact-metrics-grid">
        {impactMetrics.map((metric) => (
          <div key={metric.label} className="impact-metric-node">
            <div className="metric-node-top">
              <div className="metric-icon-box">
                {getMetricIcon(metric.label)}
              </div>
              <span className="metric-status-dot" title={metric.verifiedStatus} />
            </div>

            <div className="metric-value-box">
              <strong className="metric-number">{metric.value}</strong>
              <span className="metric-label">{metric.label}</span>
            </div>

            <p className="metric-subtext">{metric.subtext}</p>
          </div>
        ))}
      </div>

      {/* Transparency Note */}
      <div className="impact-disclosure-bar">
        <Info size={15} className="text-cyan shrink-0" />
        <span>
          <strong>Operational Disclosure:</strong> Metrics represent direct enterprise systems administration tenure, Tier 2/3 escalation coverage, verified technical certifications, and authored SOP runbooks. Zero speculative commercial claims.
        </span>
      </div>
    </div>
  );
};
