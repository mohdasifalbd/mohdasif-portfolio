import { useState, useEffect } from 'react'
import { ArrowUpRight, Check, CheckCircle2, Clock, Copy, Globe, Linkedin, Lock, Mail, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { ContactForm } from '../components/ContactForm'
import { siteMeta } from '../data/site'
import { usePublicContent } from '../hooks/usePublicContent'

export default function Contact() {
  const content = usePublicContent()
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [currentTimeIST, setCurrentTimeIST] = useState<string>(() => {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date())
  })

  useEffect(() => {
    const updateTime = () => {
      setCurrentTimeIST(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).format(new Date())
      )
    }

    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])
  const email = content.contact?.email || content.profile?.emailPlaceholder || siteMeta.emailPlaceholder
  const linkedinDisplay =
    content.contact?.linkedinDisplay || content.profile?.linkedinDisplay || siteMeta.linkedinDisplay
  const linkedinUrl =
    content.contact?.linkedinUrl || content.profile?.linkedinPlaceholder || siteMeta.linkedinPlaceholder
  const location = content.contact?.location || content.profile?.location || siteMeta.location
  const availabilityNote = content.contact?.availabilityNote || 'Monitored daily for professional inquiries.'

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  const contactChannels = [
    {
      icon: Mail,
      label: 'Direct Email',
      value: email,
      href: `mailto:${email}`,
      note: availabilityNote,
    },
    {
      icon: Linkedin,
      label: 'LinkedIn Profile',
      value: linkedinDisplay,
      href: linkedinUrl,
      note: 'Professional networking and career connection.',
    },
    {
      icon: MapPin,
      label: 'Geographic Location',
      value: location,
      href: undefined,
      note: 'Available for localized opportunities in Pune and remote setups.',
    },
  ]

  return (
    <>
      <SEO
        title="Contact & Inquiries"
        description="Get in touch with Mohd Asif for Senior Desktop Support (L2) roles, enterprise systems operations, or technical inquiries."
        canonicalPath="/contact"
      />

      <div className="page-header-wrap">
        <Container size="default">
          <span className="eyebrow">
            <span className="status-dot" /> PROFESSIONAL INQUIRIES
          </span>
          <h1 className="page-title">
            Get in Touch<span>.</span>
          </h1>
          <p className="page-lead">
            Initiate a conversation regarding enterprise IT roles, infrastructure stability, technical systems support, or software collaboration.
          </p>
        </Container>
      </div>

      <section className="content-section" aria-label="Contact Interface">
        <Container size="default">
          <div className="contact-layout-grid">
            {/* Left Column: Form */}
            <div className="contact-main-col">
              <ContactForm />
            </div>

            {/* Right Column: Channels & Privacy */}
            <aside className="contact-sidebar" aria-label="Direct Communication Channels">
              <div className="availability-card">
                <div className="avail-top">
                  <span className="avail-pulse" />
                  <strong>Current Status: Available</strong>
                </div>

                <div className="live-clock-badge">
                  <Clock size={13} className="text-cyan animate-pulse" />
                  <span>Current Time: <strong>{currentTimeIST} IST</strong></span>
                </div>

                <p className="avail-statement">
                  Availability: Monitored daily for senior enterprise IT opportunities.
                </p>

                <div className="avail-meta">
                  <span className="meta-pill">
                    <Globe size={12} /> Pune, India (UTC+5:30)
                  </span>
                  <span className="meta-pill">
                    <Clock size={12} /> Typical Response: &lt; 24h
                  </span>
                </div>
              </div>

              <div className="channels-card">
                <h3 className="channels-heading">Direct Channels</h3>
                <div className="channels-list">
                  {contactChannels.map(({ icon: Icon, label, value, href, note }) => (
                    <div className="channel-item" key={label}>
                      <div className="channel-icon-box">
                        <Icon size={18} />
                      </div>
                      <div className="channel-info">
                        <span className="channel-label">{label}</span>
                        {href ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <a
                              href={href}
                              target={href.startsWith('mailto:') ? undefined : '_blank'}
                              rel="noopener noreferrer"
                              className="channel-value"
                            >
                              {value}
                            </a>
                            {label === 'Direct Email' && (
                              <button
                                type="button"
                                onClick={handleCopyEmail}
                                data-testid="contact-sidebar-copy-email-btn"
                                aria-label="Copy direct email address from channels list"
                                className="channel-copy-btn"
                              >
                                {copiedEmail ? <Check size={12} className="text-emerald" /> : <Copy size={12} />}
                                <span>{copiedEmail ? 'Copied!' : 'Copy'}</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="channel-value-static">{value}</span>
                        )}
                        <span className="channel-note">{note}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Privacy and Security Guarantee */}
              <div className="privacy-guarantee-card">
                <div className="guarantee-header">
                  <Lock size={16} className="text-cyan" />
                  <h4>Privacy &amp; Security Standards</h4>
                </div>
                <ul>
                  <li>
                    <CheckCircle2 size={13} className="text-cyan shrink-0 mt-0.5" />
                    <span>No personal telephone numbers, private residential addresses, or government IDs are published.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="text-cyan shrink-0 mt-0.5" />
                    <span>Zero third-party advertising cookies, profiling scripts, or telemetry tracking beacons.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="text-cyan shrink-0 mt-0.5" />
                    <span>End-to-end transport encryption via TLS 1.3, strict HSTS, and Cloudflare edge perimeter defenses.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="text-cyan shrink-0 mt-0.5" />
                    <span>Inquiries are handled with professional discretion and never sold, rented, or shared with third parties.</span>
                  </li>
                </ul>
                <div className="privacy-card-footer">
                  <Link to="/privacy" className="privacy-policy-link">
                    <span>Read Full Privacy Policy</span>
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  )
}
