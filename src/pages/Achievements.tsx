import { Award, CheckCircle2, FileText, HelpCircle, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { achievements as defaultAchievements } from '../data/site'
import { usePublicContent } from '../hooks/usePublicContent'

export default function Achievements() {
  const content = usePublicContent()
  const certs =
    content.certifications && content.certifications.length > 0
      ? content.certifications
      : defaultAchievements

  return (
    <>
      <SEO
        title="Achievements & Certifications"
        description="Verified competencies, formal qualifications, and professional certifications of Mohd Asif across enterprise IT support and infrastructure."
        canonicalPath="/achievements"
      />

      <div className="page-header-wrap">
        <Container size="default">
          <span className="eyebrow">
            <span className="status-dot" /> QUALIFICATIONS &amp; STANDARDS
          </span>
          <h1 className="page-title">
            Achievements &amp; Certifications<span>.</span>
          </h1>
          <p className="page-lead">
            An authentic record of certified enterprise technical qualifications, academic degrees, and operational SLA achievements.
          </p>
        </Container>
      </div>

      <section className="content-section" aria-label="Credentials Grid">
        <Container size="default">
          {/* Transparency Standard Callout */}
          <div className="skills-methodology-note">
            <div className="methodology-icon">
              <ShieldCheck size={20} className="text-cyan" />
            </div>
            <div>
              <strong>Strict Qualification Integrity</strong>
              <p>
                To maintain uncompromising credibility, every qualification and credential below is directly verified from
                Mohd Asif’s official curriculum vitae, backed by formal completion certificates and institutional documentation.
              </p>
            </div>
          </div>

          <div className="achievements-catalog-grid">
            {certs.map((item, index) => {
              return (
                <article
                  className="achievement-card card-verified-border"
                  key={index}
                >
                  <div className="ach-card-header">
                    <div className="ach-icon-box">
                      <Award size={22} className="text-cyan" />
                    </div>
                    <div className="ach-status-badge">
                      <span className="badge-verified">
                        <CheckCircle2 size={13} />
                        <span>{item.verifiedStatus}</span>
                      </span>
                    </div>
                  </div>

                  <span className="ach-type-pill">{item.type}</span>
                  <h2 className="ach-title">{item.title}</h2>
                  <span className="ach-issuer-label">{item.issuer}</span>

                  <p className="ach-description">{item.description}</p>

                  <div className="ach-footer-row">
                    <span className="ach-date">{item.date}</span>
                  </div>
                </article>
              )
            })}
          </div>

          {/* Verification Protocol Box */}
          <div className="verification-protocol-card">
            <div className="proto-icon-box">
              <HelpCircle size={24} className="text-cyan" />
            </div>
            <div className="proto-content">
              <h3>Direct Credential Documentation</h3>
              <p>
                Official graduation certificates, Jetking credential transcripts, and verified employment letters from
                Prose Technologies India Pvt Ltd and Excel IT Services Pvt Ltd are available upon formal inquiry.
              </p>
              <div className="proto-actions">
                <Link to="/contact" className="button button-primary">
                  <span>Request Verification Details</span>
                </Link>
                <Link to="/resume" className="button button-ghost">
                  <FileText size={15} />
                  <span>Review Resume</span>
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
