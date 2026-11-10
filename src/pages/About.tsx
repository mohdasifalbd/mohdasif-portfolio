import { ArrowUpRight, Award, CheckCircle2, FileText, HeartHandshake, Shield, Sparkles, Terminal, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { siteMeta } from '../data/site'
import { usePublicContent } from '../hooks/usePublicContent'

export default function About() {
  const content = usePublicContent()
  const narrative =
    content.about?.careerNarrative && content.about.careerNarrative.length > 0
      ? content.about.careerNarrative
      : [
          'With over five years of enterprise IT support and systems administration experience, I have dedicated my career to maintaining high-availability workstations, network endpoints, and cloud productivity suites. My experience spans key technical roles at Prose Technologies India Pvt Ltd and Excel IT Services Pvt Ltd in Pune, Maharashtra.',
          'My expertise centers on Active Directory (user provisioning, access control, and policy enforcement), Microsoft 365 (Exchange Online, Outlook, Teams, OneDrive), Windows client/server operating systems, and network troubleshooting. I have a proven record of maintaining 95%+ SLA compliance through efficient ticket resolution using OTRS and ServiceDesk Plus.',
          'Experienced in handling L2 escalations, critical incidents, and dedicated VIP user support, I approach each failure with methodical root cause analysis (RCA). Beyond endpoint support, I configure and manage Ruckus Wi-Fi Access Points, track IT assets with Snipe-IT, administer backup routines with Backup Exec, and manage endpoint security across the enterprise fleet.',
        ]

  const principles = [
    {
      icon: Wrench,
      title: 'Root-Cause Problem Solving (RCA)',
      description:
        'Temporary workarounds only delay outages. I perform methodical root cause analysis on recurring incidents, network bottlenecks, and OS issues to eliminate recurrence permanently.',
    },
    {
      icon: Shield,
      title: '95%+ SLA Compliance & Operational Stability',
      description:
        'Maintaining high SLA compliance (95%+) through disciplined ticket management in OTRS and ServiceDesk Plus, ensuring minimal downtime for mission-critical enterprise teams.',
    },
    {
      icon: Terminal,
      title: 'VIP Support & High-Priority Escalations',
      description:
        'Experienced in delivering dedicated white-glove technical support to directors, managers, and executive leadership under strict response SLAs with calm, clear communication.',
    },
    {
      icon: HeartHandshake,
      title: 'Analytical Thinking & Adaptability',
      description:
        'Navigating evolving workplace technologies—from on-premise Active Directory and Windows Server environments to Microsoft 365 cloud suites and modern enterprise wireless networks.',
    },
  ]

  return (
    <>
      <SEO
        title="About Me"
        description="Professional biography of Mohd Asif: Senior Desktop Support Engineer (L2 Support) with 5+ years of enterprise experience across Active Directory, Microsoft 365, and systems support."
        canonicalPath="/about"
      />

      <div className="page-header-wrap">
        <Container size="default">
          <span className="eyebrow">
            <span className="status-dot" /> PROFESSIONAL PROFILE
          </span>
          <h1 className="page-title">
            About Mohd Asif<span>.</span>
          </h1>
          <p className="page-lead">
            {content.profile?.role || siteMeta.role} committed to system stability, proactive troubleshooting, and high-efficiency enterprise IT operations.
          </p>
        </Container>
      </div>

      {/* Main Biography Section */}
      <section className="content-section" aria-label="Biography Details">
        <Container size="default">
          <div className="bio-split-grid">
            <div className="bio-prose">
              <span className="eyebrow">WHO I AM</span>
              <h2>Solving technical challenges with discipline and curiosity.</h2>

              {narrative.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}

              <div className="verified-callout-box">
                <div className="callout-icon">
                  <CheckCircle2 size={24} className="text-cyan" />
                </div>
                <div className="callout-text">
                  <h4>Public Information Integrity</h4>
                  <p>
                    All roles, technical capabilities, and operational milestones displayed on this website represent verified
                    professional experience directly grounded in Mohd Asif’s official curriculum vitae. Personal telephone numbers
                    and residential records are kept private.
                  </p>
                </div>
              </div>
            </div>

            {/* Sidebar Highlights */}
            <aside className="bio-sidebar" aria-label="Profile Quick Facts">
              <div className="profile-card">
                <div className="profile-avatar-art">
                  <img
                    src="/brand-mark-dark.png"
                    alt="MA Emblem"
                    className="avatar-emblem dark-only"
                    width="56"
                    height="33"
                  />
                  <img
                    src="/brand-mark.png"
                    alt="MA Emblem"
                    className="avatar-emblem light-only"
                    width="56"
                    height="33"
                  />
                  <div className="avatar-ring" />
                </div>

                <div className="profile-meta">
                  <h3>{content.profile?.brand || 'MOHD ASIF'}</h3>
                  <span className="profile-role">{content.profile?.role || siteMeta.role}</span>
                  <span className="profile-loc">📍 {content.profile?.location || siteMeta.location}</span>
                </div>

                <div className="profile-key-stats">
                  <div className="p-stat">
                    <strong>{content.profile?.experienceYears || '5+ Years'}</strong>
                    <span>Experience</span>
                  </div>
                  <div className="p-stat">
                    <strong>95%+</strong>
                    <span>SLA Compliance</span>
                  </div>
                  <div className="p-stat">
                    <strong>L2 / VIP</strong>
                    <span>Support Tier</span>
                  </div>
                </div>

                <div className="profile-actions">
                  <Link to="/resume" className="button button-primary btn-full">
                    <FileText size={16} />
                    <span>View Formal Resume</span>
                  </Link>
                  <Link to="/contact" className="button button-ghost btn-full">
                    <span>Contact Directly</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {/* Core Principles */}
      <section className="content-section surface-band" aria-label="Engineering Principles">
        <Container size="default">
          <div className="section-heading">
            <div>
              <span className="eyebrow">GUIDING PRINCIPLES</span>
              <h2 className="heading-title">
                How I Work and Deliver<span>.</span>
              </h2>
              <p className="section-subtext">
                Professional pillars grounded in real-world enterprise IT support, structured RCA, and user satisfaction.
              </p>
            </div>
          </div>

          <div className="principles-grid">
            {principles.map(({ icon: Icon, title, description }) => (
              <div className="principle-card" key={title}>
                <div className="principle-icon-wrap">
                  <Icon size={24} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Cross Navigation Bar */}
      <section className="content-section" aria-label="Related Pages">
        <Container size="default">
          <div className="explore-links-band">
            <div className="band-card">
              <Award size={28} className="text-cyan" />
              <div>
                <h4>Explore Career Timeline</h4>
                <p>Read about verified roles at Prose Technologies and Excel IT Services.</p>
              </div>
              <Link to="/journey" className="text-link">
                <span>View Timeline</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="band-card">
              <Sparkles size={28} className="text-cyan" />
              <div>
                <h4>Technical Competencies</h4>
                <p>Inspect detailed skill categorizations across Windows, AD, M365, and networking.</p>
              </div>
              <Link to="/skills" className="text-link">
                <span>View Skills</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
