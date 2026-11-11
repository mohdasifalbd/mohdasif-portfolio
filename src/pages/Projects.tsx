import { ArrowUpRight, Briefcase, Cpu, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { IncidentCaseStudies } from '../components/IncidentCaseStudies'

export default function Projects() {
  return (
    <>
      <SEO
        title="Applied Technical Runbooks & Simulations"
        description="Applied technical troubleshooting runbooks, simulation scenarios, and ITIL root-cause analysis (RCA) deep-dives by Mohd Asif."
        canonicalPath="/projects"
      />

      <div className="page-header-wrap">
        <Container size="default">
          <span className="eyebrow">
            <span className="status-dot" /> APPLIED TECHNICAL RUNBOOKS
          </span>
          <h1 className="page-title">
            Technical Runbooks &amp; Simulations<span>.</span>
          </h1>
          <p className="page-lead">
            Structured root cause analysis (RCA) runbooks and architectural simulation scenarios demonstrating systematic enterprise troubleshooting, PowerShell automation, and incident governance.
          </p>
        </Container>
      </div>

      <section className="content-section" aria-label="Simulation Notice">
        <Container size="default">
          <div className="skills-methodology-note" style={{ marginBottom: '2rem' }}>
            <div className="methodology-icon">
              <Info size={20} className="text-cyan" />
            </div>
            <div>
              <strong>Transparent Technical Runbooks &amp; Simulation Scenarios</strong>
              <p>
                The scenarios below represent <strong>Applied Technical Runbooks and Architectural Simulations</strong> authored to demonstrate diagnostic methodology, structured triage flows, and PowerShell remediation scripting. They are distinct from formal employer records and contain zero client-confidential or proprietary operational incident data.
              </p>
            </div>
          </div>

          {/* Interactive Incident Runbooks Component */}
          <IncidentCaseStudies />

          {/* Cross-Reference Navigation Cards */}
          <div style={{ marginTop: '3.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <div className="card" style={{ padding: '1.5rem', background: 'var(--surface2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <Briefcase size={20} className="text-cyan" />
                <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Verified Career Journey</h3>
              </div>
              <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--muted)' }}>
                Inspect verified employment history, enterprise L1/L2 responsibilities, and operational milestones across Prose Technologies and Excel IT Services.
              </p>
              <Link to="/journey" className="text-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.875rem' }}>
                <span>Explore Career Journey</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="card" style={{ padding: '1.5rem', background: 'var(--surface2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <Cpu size={20} className="text-cyan" />
                <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Technical Skills Taxonomy</h3>
              </div>
              <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--muted)' }}>
                Review the 9 enterprise technology domains, operational proficiency levels, and infrastructure ecosystems.
              </p>
              <Link to="/skills" className="text-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.875rem' }}>
                <span>Explore Technical Skills</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
