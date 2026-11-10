import { CheckCircle2, Clock, Linkedin, Lock, Mail, MapPin } from 'lucide-react'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { ContactForm } from '../components/ContactForm'
import { siteMeta } from '../data/site'
import { usePublicContent } from '../hooks/usePublicContent'

export default function Contact() {
  const content = usePublicContent()
  const email = content.contact?.email || content.profile?.emailPlaceholder || siteMeta.emailPlaceholder
  const linkedinDisplay =
    content.contact?.linkedinDisplay || content.profile?.linkedinDisplay || siteMeta.linkedinDisplay
  const linkedinUrl =
    content.contact?.linkedinUrl || content.profile?.linkedinPlaceholder || siteMeta.linkedinPlaceholder
  const location = content.contact?.location || content.profile?.location || siteMeta.location
  const availabilityNote = content.contact?.availabilityNote || 'Monitored daily for professional inquiries.'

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
                <p>
                  Actively considering senior IT support, system administration, and infrastructure engineering opportunities.
                </p>
                <div className="avail-meta">
                  <span className="meta-pill">
                    <Clock size={12} /> Response within 24-48 hours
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
                          <a
                            href={href}
                            target={href.startsWith('mailto:') ? undefined : '_blank'}
                            rel="noopener noreferrer"
                            className="channel-value"
                          >
                            {value}
                          </a>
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
                    <CheckCircle2 size={13} className="text-cyan" />
                    <span>No personal telephone or private residential addresses are published.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="text-cyan" />
                    <span>Zero third-party tracking, profiling cookies, or analytics beacons.</span>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="text-cyan" />
                    <span>All web interactions are secured with TLS 1.3 and HSTS headers.</span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  )
}
