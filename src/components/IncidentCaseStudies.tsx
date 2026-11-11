import React, { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Terminal,
  Copy,
  Check,
  Search,
  Server,
  FileCode,
  Info,
} from 'lucide-react';
import { caseStudies } from '../data/site';
import type { CaseStudy } from '../data/site';

interface IncidentCaseStudiesProps {
  initialCaseId?: string;
}

export const IncidentCaseStudies: React.FC<IncidentCaseStudiesProps> = ({
  initialCaseId,
}) => {
  const [activeId, setActiveId] = useState<string>(initialCaseId || caseStudies[0]?.id || '');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  const activeCase: CaseStudy | undefined = caseStudies.find((c) => c.id === activeId) || caseStudies[0];

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 1800);
  };

  const getSeverityBadge = (severity: CaseStudy['severity']) => {
    switch (severity) {
      case 'Critical Tier-1':
        return (
          <span className="rca-severity-badge-critical">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f87171', display: 'inline-block' }} />
            Critical Tier-1
          </span>
        );
      case 'High-Severity Tier-2':
        return (
          <span className="rca-severity-badge-high">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fbbf24', display: 'inline-block' }} />
            High-Severity Tier-2
          </span>
        );
      default:
        return (
          <span className="rca-severity-badge-standard">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#60a5fa', display: 'inline-block' }} />
            Standard Operational
          </span>
        );
    }
  };

  return (
    <div className="case-studies-container" id="incident-case-studies-section">
      {/* Header and Anonymization Notice */}
      <div className="case-studies-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Layers size={14} />
              <span>APPLIED TECHNICAL RUNBOOKS / SIMULATION SCENARIOS</span>
            </span>
            <h2 className="section-title" style={{ fontSize: '1.75rem', margin: '4px 0 8px 0' }}>
              Applied Troubleshooting Runbooks &amp; RCA<span>.</span>
            </h2>
            <p className="section-lead" style={{ margin: 0, maxWidth: '680px', fontSize: '0.9375rem' }}>
              Simulated enterprise infrastructure scenarios demonstrating systematic diagnostic methodology, PowerShell automation, and ITIL root-cause analysis.
            </p>
          </div>

          {/* Security & Confidentiality Tag */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 'var(--radius-lg)', background: 'var(--surface2)', border: '1px solid var(--line)', fontSize: '0.75rem', color: 'var(--muted)', maxWidth: '420px' }}>
            <Info size={18} className="text-cyan shrink-0" />
            <span>
              <strong style={{ color: 'var(--fg)' }}>Simulation &amp; Methodology Notice:</strong> These scenarios are architectural simulations and applied troubleshooting runbooks created to demonstrate diagnostic methodology and PowerShell remediation. They are distinct from formal employer records and contain zero client-confidential operational logs.
            </span>
          </div>
        </div>
      </div>

      {/* Case Study Tab Selector Grid */}
      <div className="case-studies-selector-grid">
        {caseStudies.map((cs) => {
          const isSelected = cs.id === activeId;
          return (
            <button
              key={cs.id}
              onClick={() => setActiveId(cs.id)}
              className={`case-study-select-card ${isSelected ? 'active' : ''}`}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <span style={{ fontSize: '0.625rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                    {cs.domain}
                  </span>
                  {getSeverityBadge(cs.severity)}
                </div>
                <h3 style={{ margin: '0 0 6px 0', fontSize: '0.875rem', fontWeight: 700, color: 'var(--fg)', lineHeight: 1.35 }}>
                  {cs.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--muted)', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {cs.problemStatement}
                </p>
              </div>

              <div style={{ paddingTop: 10, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Server size={12} className="text-cyan" />
                  RCA Ready
                </span>
                <span style={{ color: '#34d399', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle2 size={12} />
                  Remediated
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Case Study Detail Box */}
      {activeCase && (
        <div className="case-study-active-display">
          {/* Header Banner */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              {getSeverityBadge(activeCase.severity)}
              <span style={{ padding: '3px 10px', fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', fontWeight: 600, borderRadius: 'var(--radius-full)', background: 'rgba(6, 182, 212, 0.12)', color: '#22d3ee', border: '1px solid rgba(6, 182, 212, 0.3)' }}>
                {activeCase.domain}
              </span>
              <span style={{ padding: '3px 10px', fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', fontWeight: 600, borderRadius: 'var(--radius-full)', background: 'rgba(16, 185, 129, 0.12)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={13} />
                Permanent Fix Deployed
              </span>
            </div>

            <div>
              <h3 style={{ margin: 0, fontSize: '1.375rem', fontWeight: 700, color: 'var(--fg)' }}>
                {activeCase.title}
              </h3>
            </div>

            {/* Environment Scope Pill */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'var(--surface2)', border: '1px solid var(--line)', fontSize: '0.75rem', color: 'var(--fg-soft)' }}>
              <Server size={14} className="text-cyan shrink-0" />
              <span>
                <strong style={{ color: 'var(--fg)' }}>Operating Environment:</strong> {activeCase.environment}
              </span>
            </div>
          </div>

          {/* 7-Step RCA Layout */}
          <div className="rca-pipeline-grid">
            {/* 1. Problem Statement */}
            <div className="rca-step-card">
              <div className="rca-step-header" style={{ color: '#f87171' }}>
                <AlertTriangle size={15} />
                <span>1. Symptom &amp; Problem Statement</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--fg-soft)', lineHeight: 1.55 }}>
                {activeCase.problemStatement}
              </p>
            </div>

            {/* 2. Business Impact */}
            <div className="rca-step-card">
              <div className="rca-step-header" style={{ color: '#fbbf24' }}>
                <Clock size={15} />
                <span>2. Business Impact Assessment</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--fg-soft)', lineHeight: 1.55 }}>
                {activeCase.businessImpact}
              </p>
            </div>
          </div>

          {/* 3. Investigation & Telemetry Pipeline */}
          <div className="rca-step-card">
            <div className="rca-step-header" style={{ color: '#60a5fa' }}>
              <Search size={15} />
              <span>3. Telemetry &amp; Systematic Investigation</span>
            </div>
            <div className="rca-telemetry-steps-grid">
              {activeCase.investigation.map((step, idx) => (
                <div key={idx} className="rca-telemetry-step-item">
                  <span className="rca-step-counter">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Root Cause Analysis Callout */}
          <div className="rca-highlight-box">
            <div className="rca-step-header" style={{ color: '#f87171' }}>
              <ShieldCheck size={16} />
              <span>4. Confirmed Root Cause (RCA)</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--fg)', fontWeight: 500, lineHeight: 1.6 }}>
              {activeCase.rootCause}
            </p>
          </div>

          {/* 5. Zero-Downtime Remediation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="rca-step-header" style={{ color: '#34d399' }}>
              <CheckCircle2 size={16} />
              <span>5. Remediation &amp; Recovery Sequence</span>
            </div>
            <div className="rca-remediation-steps-grid">
              {activeCase.remediation.map((rem, idx) => (
                <div key={idx} className="rca-remediation-step-item">
                  <Check size={16} />
                  <span>{rem}</span>
                </div>
              ))}
            </div>

            {/* Optional Remediation Code Script */}
            {activeCase.remediationScript && (
              <div className="rca-code-container">
                <div className="rca-code-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FileCode size={15} className="text-blue" />
                    <span style={{ fontWeight: 600 }}>{activeCase.remediationScript.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyCode(
                        activeCase.remediationScript!.code,
                        activeCase.id
                      )
                    }
                    className="button button-ghost"
                    style={{ padding: '4px 10px', fontSize: '0.75rem', height: 'auto', gap: 6 }}
                  >
                    {copiedCodeId === activeCase.id ? (
                      <>
                        <Check size={13} className="text-emerald" />
                        <span style={{ color: '#34d399' }}>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy Script</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="rca-code-pre">
                  <code>{activeCase.remediationScript.code}</code>
                </pre>
              </div>
            )}
          </div>

          {/* 6 & 7: Prevention and Lessons Learned */}
          <div className="rca-lessons-grid">
            {/* Prevention */}
            <div className="rca-lesson-card">
              <div className="rca-step-header" style={{ color: '#22d3ee' }}>
                <ShieldCheck size={15} />
                <span>6. Prevention &amp; Policy Hardening</span>
              </div>
              <ul className="rca-bullet-list">
                {activeCase.prevention.map((prev, idx) => (
                  <li key={idx}>
                    <span style={{ color: 'var(--cyan)', fontWeight: 700 }}>▪</span>
                    <span>{prev}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Lessons Learned */}
            <div className="rca-lesson-card">
              <div className="rca-step-header" style={{ color: '#818cf8' }}>
                <Terminal size={15} />
                <span>7. Lessons Learned &amp; SOP Guidelines</span>
              </div>
              <div style={{ marginTop: 10, padding: 12, borderRadius: 'var(--radius-md)', background: 'var(--surface)', border: '1px solid var(--line)', fontSize: '0.8125rem', color: 'var(--fg-soft)', lineHeight: 1.55 }}>
                {activeCase.lessonsLearned}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div style={{ paddingTop: 14, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, borderTop: '1px solid var(--line)' }}>
            <span style={{ fontSize: '0.6875rem', fontFamily: 'var(--font-mono)', color: 'var(--muted)', fontWeight: 600 }}>TAGS:</span>
            {activeCase.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: '0.6875rem',
                  fontFamily: 'var(--font-mono)',
                  padding: '2px 8px',
                  borderRadius: 4,
                  background: 'var(--surface2)',
                  color: 'var(--muted)',
                  border: '1px solid var(--line)',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
