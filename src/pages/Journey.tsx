import { ArrowUpRight, Award, Calendar, CheckCircle2, FileText, GraduationCap, Info, Layers, Milestone, Terminal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { journeyMilestones as defaultJourneyMilestones } from '../data/site'
import { usePublicContent } from '../hooks/usePublicContent'

export default function Journey() {
  const content = usePublicContent()
  const milestones =
    content.experience && content.experience.length > 0 ? content.experience : defaultJourneyMilestones

  return (
    <>
      <SEO
        title="Professional Journey"
        description="Career progression and experience timeline of Mohd Asif: 5+ years across enterprise IT support and systems administration at Prose Technologies and Excel IT Services."
        canonicalPath="/journey"
      />

      <div className="page-header-wrap">
        <Container size="default">
          <span className="eyebrow">
            <span className="status-dot" /> CAREER TIMELINE
          </span>
          <h1 className="page-title">
            Professional Journey<span>.</span>
          </h1>
          <p className="page-lead">
            A chronological progression of 5+ years in enterprise IT operations, system administration, and infrastructure support.
          </p>
        </Container>
      </div>

      <section className="content-section" aria-label="Timeline Nodes">
        <Container size="narrow">
          {/* Transparency Disclaimer Notice */}
          <div className="timeline-intro-note">
            <Info size={20} className="text-cyan shrink-0" />
            <div>
              <strong>Verified Career Progression</strong>
              <p>
                The milestones below reflect 5+ years of enterprise IT support experience verified directly from Mohd Asif’s
                curriculum vitae, representing tenures at <strong>Prose Technologies India Pvt Ltd</strong> and{' '}
                <strong>Excel IT Services Pvt Ltd</strong> in Pune, Maharashtra.
              </p>
            </div>
          </div>

          <div className="vertical-timeline" role="feed" aria-label="Career Timeline">
            {milestones.map((item, index) => (
              <article className="timeline-node" key={index} aria-label={item.title}>
                <div className="timeline-marker">
                  <div className="marker-dot">
                    <Milestone size={14} />
                  </div>
                  <div className="marker-line" />
                </div>

                <div className="timeline-card">
                  <div className="timeline-card-header">
                    <div className="period-group">
                      <span className="timeline-period">
                        <Calendar size={13} />
                        <span>{item.period}</span>
                      </span>
                      {item.isVerified && (
                        <span className="verified-badge">
                          <CheckCircle2 size={12} /> Verified Role
                        </span>
                      )}
                    </div>
                    <span className="node-number">0{index + 1}</span>
                  </div>

                  <h2 className="timeline-title">{item.title}</h2>
                  <span className="timeline-scope">{item.scope}</span>

                  <p className="timeline-summary">{item.summary}</p>

                  <div className="timeline-accomplishments">
                    <div className="accomplishment-header">
                      <Layers size={14} />
                      <span>Key Responsibilities &amp; Outcomes</span>
                    </div>
                    <ul>
                      {item.keyAccomplishments.map((acc, aIdx) => (
                        <li key={aIdx}>{acc}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="timeline-tech-row" aria-label="Core technologies used">
                    <span className="tech-row-label">
                      <Terminal size={13} />
                    </span>
                    <div className="tech-pill-list">
                      {item.technologies.map((t) => (
                        <span key={t} className="tech-bubble">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}

            {/* Academic & Professional Credentials Nodes */}
            <article className="timeline-node" aria-label="Jetking Certification">
              <div className="timeline-marker">
                <div className="marker-dot">
                  <Award size={14} />
                </div>
                <div className="marker-line" />
              </div>

              <div className="timeline-card">
                <div className="timeline-card-header">
                  <div className="period-group">
                    <span className="timeline-period">
                      <Award size={13} />
                      <span>Professional Certification</span>
                    </span>
                    <span className="verified-badge">
                      <CheckCircle2 size={12} /> Verified Credential
                    </span>
                  </div>
                  <span className="node-number">03</span>
                </div>

                <h2 className="timeline-title">Jetking Certified Hardware &amp; Networking Engineer + Cloud V2</h2>
                <span className="timeline-scope">Jetking Infotrain</span>
                <p className="timeline-summary">
                  Comprehensive industry certification encompassing computer hardware engineering, enterprise networking,
                  Windows Server administration, and cloud infrastructure foundations.
                </p>
              </div>
            </article>

            <article className="timeline-node" aria-label="Formal Education">
              <div className="timeline-marker">
                <div className="marker-dot">
                  <GraduationCap size={14} />
                </div>
              </div>

              <div className="timeline-card">
                <div className="timeline-card-header">
                  <div className="period-group">
                    <span className="timeline-period">
                      <GraduationCap size={13} />
                      <span>Academic Qualifications</span>
                    </span>
                    <span className="verified-badge">
                      <CheckCircle2 size={12} /> Verified Education
                    </span>
                  </div>
                  <span className="node-number">04</span>
                </div>

                <h2 className="timeline-title">Bachelor of Arts (B.A.) – Hindi &amp; English</h2>
                <span className="timeline-scope">University Graduate Degree | Intermediate &amp; High School (U.P. Board)</span>
                <p className="timeline-summary">
                  Undergraduate degree fostering strong communication, analytical thinking, and documentation skills,
                  preceded by secondary and higher secondary education under the Uttar Pradesh State Board.
                </p>
              </div>
            </article>
          </div>

          <div className="timeline-bottom-cta">
            <div className="cta-box">
              <h3>Need verified resume documentation?</h3>
              <p>
                Download a clean, printable summary of my professional credentials and technical history.
              </p>
              <div className="cta-actions">
                <Link to="/resume" className="button button-primary">
                  <FileText size={16} />
                  <span>View Full Resume</span>
                </Link>
                <Link to="/contact" className="button button-ghost">
                  <span>Contact Mohd Asif</span>
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
