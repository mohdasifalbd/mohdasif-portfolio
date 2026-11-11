import { useState, useEffect } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  FileText,
  Laptop,
  Linkedin,
  Mail,
  Network,
  Server,
  ShieldCheck,
  Terminal,
  Users,
  Bell,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { ImpactDashboard } from '../components/ImpactDashboard'
import { PowerShellTerminal } from '../components/PowerShellTerminal'
import {
  siteMeta,
  focusAreas as defaultFocusAreas,
  skillCategories as defaultSkillCategories,
  journeyMilestones as defaultJourneyMilestones,
  achievements,
} from '../data/site'
import { cmsStorage } from '../admin/services/cmsStorageService'
import { defaultNavItems } from '../admin/services/defaultContent'
import { usePublicContent } from '../hooks/usePublicContent'

export default function Home() {
  const content = usePublicContent()
  const [publicContent, setPublicContent] = useState(() => cmsStorage.getPublicWebsiteContent())

  useEffect(() => {
    const handleStorage = () => {
      setPublicContent(cmsStorage.getPublicWebsiteContent())
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('cms-content-updated', handleStorage)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('cms-content-updated', handleStorage)
    }
  }, [])

  const navItems = content.publicWebsite?.navItems || defaultNavItems
  const isNavKeyEnabled = (key: string) => {
    const item = navItems.find((n) => n.key === key)
    return item ? item.isEnabled : true
  }

  const publishedKeys = new Set(publicContent.sections.map((s) => s.sectionKey))
  const announcementsSection = publicContent.sections.find((s) => s.sectionKey === 'announcements')
  const customSections = publicContent.sections.filter((s) => s.category === 'Custom')
  const categories = content.skills && content.skills.length > 0 ? content.skills : defaultSkillCategories
  const milestones = content.experience && content.experience.length > 0 ? content.experience : defaultJourneyMilestones
  const activeFocusAreas =
    content.about?.focusAreas && content.about.focusAreas.length > 0
      ? content.about.focusAreas
      : defaultFocusAreas

  const iconMap: Record<string, typeof Laptop> = {
    Laptop,
    Server,
    Network,
    ShieldCheck,
    Users,
    Cpu,
    Terminal,
  }

  return (
    <>
      <SEO
        title="Home"
        description="Senior Desktop Support Engineer (L2 Support) with 5+ years of enterprise experience in Active Directory, Microsoft 365, Windows systems, and network troubleshooting."
        canonicalPath="/"
      />

      {/* Hero Section */}
      <section className="hero-section" aria-label="Introduction">
        <Container size="default" className="hero-container">
          <div className="hero-copy">
            <div className="hero-badge-wrap">
              <span className="eyebrow">
                <span className="status-dot" /> {content.profile?.statusPillText || 'AVAILABLE FOR ENTERPRISE IT ROLES'}
              </span>
            </div>

            <h1 className="hero-title">
              Hello, I’m <br />
              <span className="text-gradient">Mohd Asif.</span>
            </h1>

            <div className="hero-role-subline">
              <span>{content.profile?.role || siteMeta.role}</span>
              <span className="role-divider" />
            </div>

            <p className="hero-tagline">{content.profile?.tagline || siteMeta.tagline}</p>

            <p className="hero-lead">{content.profile?.bioSummary || siteMeta.bioSummary}</p>

            <div className="hero-actions">
              {isNavKeyEnabled('skills') && (
                <Link className="button button-primary hero-btn-gradient" to="/skills">
                  <span>Explore Technical Skills</span>
                  <ArrowUpRight size={17} />
                </Link>
              )}
              {isNavKeyEnabled('resume') && (
                <Link className="button button-outline" to="/resume">
                  <FileText size={16} />
                  <span>Download Verified CV</span>
                </Link>
              )}
              {isNavKeyEnabled('about') && (
                <Link className="button button-ghost" to="/about">
                  <span>About Background</span>
                  <ArrowDownRight size={16} />
                </Link>
              )}
            </div>

            {/* Quick connectivity channels */}
            <div className="hero-channels-row" aria-label="Direct professional channels">
              <a
                href={siteMeta.linkedinPlaceholder}
                target="_blank"
                rel="noopener noreferrer"
                className="channel-link-btn"
                title="LinkedIn Profile"
                aria-label="LinkedIn Profile"
              >
                <Linkedin size={17} />
              </a>
              {isNavKeyEnabled('contact') && (
                <Link
                  to="/contact"
                  className="channel-link-btn"
                  title="Direct Secure Inquiry"
                  aria-label="Direct Secure Inquiry"
                >
                  <Mail size={17} />
                </Link>
              )}
              <a
                href="#powershell-terminal-section"
                className="channel-link-btn"
                title="PowerShell Console"
                aria-label="PowerShell Console"
              >
                <Terminal size={17} />
              </a>
            </div>

            <div className="hero-stats-strip">
              <div className="stat-node">
                <strong>5+ Years</strong>
                <span>IT Support Experience</span>
              </div>
              <div className="stat-node">
                <strong>95%+ SLA</strong>
                <span>Compliance Rate (OTRS, Prose Tech)</span>
              </div>
              <div className="stat-node">
                <strong>L2 Support</strong>
                <span>Incident &amp; VIP Coverage</span>
              </div>
            </div>
          </div>

          {/* Right Hero Art - Modern Glowing Card with Floating Badges */}
          <div className="hero-art-wrapper" aria-label="Official MA monogram emblem and identity card">
            <div className="hero-aura-glow" />

            {/* Top-right floating callout pill */}
            <div className="hero-floating-pill pill-top">
              <Terminal size={15} className="text-cyan shrink-0" />
              <span>L2 Support Engineer</span>
            </div>

            {/* Bottom-left floating callout pill */}
            <div className="hero-floating-pill pill-bottom">
              <ShieldCheck size={15} className="text-emerald shrink-0" />
              <span>95%+ SLA Compliance</span>
            </div>

            {/* Central Portrait Card */}
            <div className="hero-portrait-card">
              <div className="portrait-emblem-box">
                <img
                  src="/brand-mark-dark.png"
                  alt="Mohd Asif MA Geometric Emblem"
                  className="portrait-emblem-img dark-only"
                  width="120"
                  height="71"
                />
                <img
                  src="/brand-mark.png"
                  alt="Mohd Asif MA Geometric Emblem"
                  className="portrait-emblem-img light-only"
                  width="120"
                  height="71"
                />
              </div>
              <h2 className="portrait-name">Mohd Asif</h2>
              <div className="portrait-role">Senior Desktop Support (L2)</div>
              <div className="portrait-tech-pills">
                <span className="tech-bubble">Active Directory</span>
                <span className="tech-bubble">Microsoft 365</span>
                <span className="tech-bubble">Windows Server</span>
                <span className="tech-bubble">OTRS</span>
                <span className="tech-bubble">Ruckus APs</span>
                <span className="tech-bubble">Snipe-IT</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Operational Impact Telemetry */}
      <section className="telemetry-section" aria-label="Operational Telemetry">
        <Container size="default">
          <ImpactDashboard />
        </Container>
      </section>

      {/* Optional Published Announcements Section */}
      {announcementsSection && announcementsSection.content?.headline && (
        <section className="announcement-section py-4 bg-cyan-950/40 border-y border-cyan-800/40 my-6" aria-label="Operational Announcement">
          <Container size="default">
            <div className="flex items-center gap-3 text-cyan-300 text-xs">
              <Bell size={16} className="text-cyan-400 shrink-0" />
              <div>
                <strong>{announcementsSection.content.headline}:</strong>{' '}
                <span>{announcementsSection.content.bodyMarkdown}</span>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* Areas of Focus Strip (Services - Governed by Public Website Management) */}
      {publishedKeys.has('services') && (
        <section className="focus-section" aria-label="Areas of Expertise">
          <Container size="default">
            <div className="focus-strip">
              {activeFocusAreas.map(({ iconName, title, detail }) => {
                const Icon = iconMap[iconName] || Laptop
                return (
                  <article className="focus-item" key={title}>
                    <div className="focus-icon-box">
                      <Icon size={22} />
                    </div>
                    <div className="focus-text">
                      <strong className="focus-title">{title}</strong>
                      <p className="focus-detail">{detail}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          </Container>
        </section>
      )}

      {/* Core Technical Domains Section */}
      {(isNavKeyEnabled('skills') || isNavKeyEnabled('projects')) && (
        <section className="content-section" aria-label="Core Technical Domains">
          <Container size="default">
            <div className="section-heading">
              <div>
                <span className="eyebrow">RESUME COMPETENCIES</span>
                <h2 className="heading-title">
                  Technical Domains<span>.</span>
                </h2>
                <p className="section-subtext">
                  Hands-on operational skills across Windows workstations, Active Directory, M365, networking, and ITSM.
                </p>
              </div>
              <Link className="text-link" to="/skills">
                <span>Explore all skills</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="skills-category-grid">
              {categories.slice(0, 4).map((cat, idx) => {
                const Icon = iconMap[cat.iconName] || Laptop
                return (
                  <div className="skill-cat-card" key={cat.title}>
                    <div className="cat-card-header">
                      <div className="cat-icon-box">
                        <Icon size={22} />
                      </div>
                      <div>
                        <span className="cat-index">DOMAIN 0{idx + 1}</span>
                        <h3 className="cat-title">{cat.title}</h3>
                      </div>
                    </div>
                    <p className="cat-desc">{cat.description}</p>
                    <div className="skill-item-list">
                      {cat.skills.slice(0, 3).map((s) => (
                        <div className="skill-item-row" key={s.name}>
                          <div className="skill-item-info">
                            <span className="skill-name">{s.name}</span>
                            <span className="skill-detail">{s.detail}</span>
                          </div>
                          <span className="level-pill level-core-expertise">{s.level}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </Container>
        </section>
      )}

      {/* Interactive Simulated PowerShell Terminal */}
      <section className="content-section" id="powershell-terminal-section" aria-label="Simulated Administrator Terminal">
        <Container size="default">
          <PowerShellTerminal />
        </Container>
      </section>

      {/* Professional Journey Overview */}
      {(isNavKeyEnabled('journey') || isNavKeyEnabled('experience')) && (
        <section className="content-section" aria-label="Career Journey Overview">
          <Container size="default">
            <div className="section-heading">
              <div>
                <span className="eyebrow">CAREER OVERVIEW</span>
                <h2 className="heading-title">
                  Professional Journey<span>.</span>
                </h2>
                <p className="section-subtext">
                  Verified employment tenures at Prose Technologies India Pvt Ltd and Excel IT Services Pvt Ltd in Pune.
                </p>
              </div>
              <Link className="text-link" to="/journey">
                <span>Full timeline</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="journey-summary-grid">
              {milestones.map((item, idx) => (
                <div className="journey-summary-card" key={idx}>
                  <div className="milestone-badge-row">
                    <span className="period-pill">{item.period}</span>
                    {item.isVerified && (
                      <span className="verified-pill">
                        <CheckCircle2 size={12} /> Verified
                      </span>
                    )}
                  </div>
                  <h3 className="milestone-title">{item.title}</h3>
                  <span className="milestone-scope">{item.scope}</span>
                  <p className="milestone-summary">{item.summary}</p>
                  <div className="milestone-tech-pills">
                    {item.technologies.slice(0, 5).map((tech) => (
                      <span key={tech} className="mini-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Selected Achievements & Education Section */}
      {(isNavKeyEnabled('achievements') || isNavKeyEnabled('certifications') || isNavKeyEnabled('education')) && (
        <section className="content-section surface-band" aria-label="Selected Achievements and Education">
          <Container size="default">
            <div className="section-heading">
              <div>
                <span className="eyebrow">CREDENTIALS &amp; QUALIFICATIONS</span>
                <h2 className="heading-title">
                  Verified Qualifications<span>.</span>
                </h2>
                <p className="section-subtext">
                  Formal technical certification from Jetking Infotrain, university degree, and enterprise SLA milestones.
                </p>
              </div>
              <Link className="text-link" to="/achievements">
                <span>All qualifications</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="achievements-preview-grid">
              {achievements.map((ach, idx) => (
                <div className="achievement-preview-card" key={idx}>
                  <div className="ach-card-top">
                    <div className="ach-icon-circle">
                      <Award size={20} className="text-cyan" />
                    </div>
                    <span className="status-chip chip-verified">{ach.verifiedStatus}</span>
                  </div>
                  <h3 className="ach-title">{ach.title}</h3>
                  <span className="ach-issuer">{ach.issuer}</span>
                  <p className="ach-desc">{ach.description}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* About Philosophy Band (Governed by Public Website Management) */}
      {publishedKeys.has('about') && isNavKeyEnabled('about') && (
        <section className="about-band" aria-label="About Philosophy">
          <Container size="default" className="about-band-inner">
            <div className="about-symbol">
              <Code2 size={44} />
              <span>5+ YEARS · 95%+ SLA</span>
            </div>
            <div className="about-copy">
              <span className="eyebrow">APPROACH &amp; COMMITMENT</span>
              <h2>Enterprise Systems Stability &amp; Rapid SLA Resolution.</h2>
              <p>
                My professional focus is maintaining rock-solid enterprise infrastructure: keeping workstations healthy,
                securing Active Directory user access, configuring Microsoft 365 services, and swiftly resolving L2 escalations.
              </p>
              <Link className="text-link" to="/about">
                <span>Learn more about my background</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </Container>
        </section>
      )}

      {/* Published Custom Sections (Governed by Public Website Management) */}
      {customSections.map((sec) => (
        <section key={sec.id} className="content-section" aria-label={sec.title}>
          <Container size="default">
            <div className="p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
              <div className="flex items-center gap-2 mb-2 text-xs font-mono uppercase text-cyan-400">
                <Sparkles size={14} />
                <span>{sec.title}</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{sec.content?.headline || sec.title}</h2>
              {sec.content?.bodyMarkdown && (
                <p className="text-sm text-slate-300 leading-relaxed mb-4 whitespace-pre-line">
                  {sec.content.bodyMarkdown}
                </p>
              )}
            </div>
          </Container>
        </section>
      ))}

      {/* Stay Connected / Contact CTA (Governed by Public Website Management) */}
      {publishedKeys.has('contact') && isNavKeyEnabled('contact') && (
        <section className="closing-section" aria-label="Contact Call to Action">
          <Container size="narrow">
            <span className="eyebrow">START A CONVERSATION</span>
            <h2 className="closing-title">
              Have an enterprise IT support or systems role<span>?</span>
            </h2>
            <p className="closing-text">
              I am available for Senior Desktop Support (L2) and systems administration opportunities in Pune and remote enterprise setups.
            </p>
            <div className="closing-actions">
              <Link className="button button-primary" to="/contact">
                <span>Get in Touch</span>
                <Mail size={16} />
              </Link>
              <Link className="button button-ghost" to="/resume">
                <span>View Full Resume</span>
                <BookOpen size={16} />
              </Link>
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
