import { useState } from 'react'
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Download,
  GraduationCap,
  Languages,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Printer,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import {
  siteMeta,
  journeyMilestones as defaultJourneyMilestones,
  education as defaultEducation,
  additionalDetails as defaultAdditionalDetails,
} from '../data/site'
import { usePublicContent } from '../hooks/usePublicContent'

export default function Resume() {
  const content = usePublicContent()
  const [downloadNotice, setDownloadNotice] = useState<string>('')
  const [copiedText, setCopiedText] = useState(false)

  const handleCopyPlainText = () => {
    const plainText = `# MOHD ASIF
Senior Desktop Support Engineer (L2 Support)
Location: Pune, Maharashtra, India | Email: asifmd084@gmail.com
LinkedIn: https://linkedin.com/in/mohd-asif-6889b719b | Portfolio: https://mohdasif.co.in

## PROFESSIONAL SUMMARY
Senior Desktop Support Engineer (L2 Support) with 5+ years of verified enterprise IT infrastructure and end-user support experience across Prose Technologies and Excel IT Services. Specialized in Active Directory, Microsoft 365, Windows Server (2016-2022), OTRS ticketing with candidate-reported 95%+ SLA compliance, TCP/IP diagnostics, and IT asset lifecycle management.

## PROFESSIONAL EXPERIENCE
- Prose Technologies India Pvt Ltd | Senior IT Support Engineer
  June 2022 – Present | Pune, India
  * Candidate-reported 95%+ SLA resolution recorded through OTRS ticketing system.
  * Administer hybrid Active Directory and Microsoft 365 enterprise environment for 300+ local and remote engineers.
  * Manage enterprise IT asset lifecycle via Snipe-IT and automated backup routines.

- Excel IT Services Pvt Ltd | Desktop Support Engineer
  November 2020 – June 2022 | Pune, India
  * Provided L1/L2 desktop, hardware, and OS troubleshooting for 200+ multi-vendor workstations.
  * Resolved network connectivity, TCP/IP, DNS, DHCP, and enterprise VPN incidents.

## CORE TECHNICAL COMPETENCIES
- Systems & Directory: Active Directory, Group Policy (GPO), Windows Server 2016-2022, Windows 10/11 Enterprise
- Cloud & Collaboration: Microsoft 365, Exchange Online, Outlook, Teams, OneDrive Sync
- Networking & Infrastructure: TCP/IP, DNS, DHCP, LAN/WAN, Enterprise VPN, Ruckus APs
- Operations & Service Management: OTRS, Jira Service Desk, SLA Compliance (95%+), Snipe-IT, Backup Exec

## CERTIFICATIONS & EDUCATION
- Cisco Networking Basics (Cisco Networking Academy)
- Bachelor of Arts (B.A.)
`
    navigator.clipboard.writeText(plainText)
    setCopiedText(true)
    setTimeout(() => setCopiedText(false), 2000)
  }

  const milestones =
    content.experience && content.experience.length > 0 ? content.experience : defaultJourneyMilestones
  const educationList =
    content.education && content.education.length > 0 ? content.education : defaultEducation
  const strengths =
    content.about?.strengths && content.about.strengths.length > 0
      ? content.about.strengths
      : defaultAdditionalDetails.strengths
  const languages =
    content.about?.languages && content.about.languages.length > 0
      ? content.about.languages
      : defaultAdditionalDetails.languages

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    setDownloadNotice(
      'Use the browser "Print / Save as PDF" dialog to generate a crisp, vector PDF copy of this verified resume.'
    )
    setTimeout(() => {
      window.print()
    }, 400)
  }

  return (
    <>
      <SEO
        title="Resume & Curriculum Vitae"
        description="Official Curriculum Vitae of Mohd Asif: Senior Desktop Support Engineer (L2 Support) with 5+ years of enterprise experience in Active Directory, Microsoft 365, and systems support."
        canonicalPath="/resume"
      />

      <div className="page-header-wrap no-print">
        <Container size="default">
          <span className="eyebrow">
            <span className="status-dot" /> VERIFIED CURRICULUM VITAE
          </span>
          <h1 className="page-title">
            Professional Resume<span>.</span>
          </h1>
          <p className="page-lead">
            Official resume of {content.profile?.brand || 'Mohd Asif'}, directly grounded in verified enterprise experience across Prose Technologies India Pvt Ltd and Excel IT Services Pvt Ltd.
          </p>
        </Container>
      </div>

      <section className="content-section" aria-label="Resume Document">
        <Container size="narrow">
          {/* Action Toolbar */}
          <div className="resume-toolbar no-print">
            <div className="toolbar-info">
              <ShieldCheck size={18} className="text-cyan" />
              <span>100% Verified from Official Resume · Public Professional Version</span>
            </div>
            <div className="toolbar-buttons">
              <button type="button" className="button button-primary" onClick={handleDownload}>
                <Download size={15} />
                <span>Save as PDF</span>
              </button>
              {content.resume?.downloadUrl && (
                <a
                  href={content.resume.downloadUrl}
                  download={content.resume.filename || 'Mohd_Asif_Resume_Verified.pdf'}
                  className="button button-outline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download size={15} />
                  <span>Download PDF ({content.resume.fileSizeFormatted || '124 KB'})</span>
                </a>
              )}
              <button type="button" className="button button-ghost" onClick={handleCopyPlainText}>
                {copiedText ? <Check size={15} className="text-emerald" /> : <Copy size={15} />}
                <span>{copiedText ? 'Copied to Clipboard!' : 'Copy Plaintext'}</span>
              </button>
              <button type="button" className="button button-ghost" onClick={handlePrint}>
                <Printer size={15} />
                <span>Print Resume</span>
              </button>
            </div>
          </div>

          {downloadNotice && (
            <div className="notice-banner no-print" role="status">
              <ShieldCheck size={16} className="text-cyan shrink-0" />
              <span>{downloadNotice}</span>
            </div>
          )}

          {/* Printable Resume Sheet matching PDF layout */}
          <article className="resume-sheet" id="printable-resume">
            {/* Resume Header */}
            <header className="resume-header">
              <div className="resume-name-block">
                <h1 className="resume-name">{content.profile?.brand || siteMeta.brand}</h1>
                <span className="resume-title">{content.profile?.role || siteMeta.role}</span>
              </div>

              <div className="resume-contact-block">
                <div className="contact-line">
                  <MapPin size={13} />
                  <span>{content.profile?.location || siteMeta.location}</span>
                </div>
                <div className="contact-line">
                  <Mail size={13} />
                  <a
                    href={`mailto:${content.contact?.email || content.profile?.emailPlaceholder || siteMeta.emailPlaceholder}`}
                    className="text-link-clean"
                  >
                    {content.contact?.email || content.profile?.emailPlaceholder || siteMeta.emailPlaceholder}
                  </a>
                </div>
                <div className="contact-line">
                  <Linkedin size={13} />
                  <a
                    href={content.contact?.linkedinUrl || content.profile?.linkedinPlaceholder || siteMeta.linkedinPlaceholder}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link-clean"
                  >
                    {content.contact?.linkedinDisplay || content.profile?.linkedinDisplay || siteMeta.linkedinDisplay}
                  </a>
                </div>
                <div className="contact-line verified-tag">
                  <CheckCircle2 size={13} />
                  <span>Verified Credentials</span>
                </div>
              </div>
            </header>

            {/* Professional Summary */}
            <section className="resume-section">
              <h2 className="section-title">
                <Briefcase size={16} />
                <span>Professional Summary</span>
              </h2>
              <p className="resume-summary-text">{content.about?.summary || content.profile?.bioSummary || siteMeta.bioSummary}</p>
            </section>

            {/* Core Technical Skills */}
            <section className="resume-section">
              <h2 className="section-title">
                <Wrench size={16} />
                <span>Core Technical Skills</span>
              </h2>
              <div className="resume-skills-grid">
                <div className="skill-cell">
                  <strong>Operating Systems</strong>
                  <span>Windows 10/11, Windows Server</span>
                </div>
                <div className="skill-cell">
                  <strong>Directory Services</strong>
                  <span>Active Directory (User Management, GPO, Access Control)</span>
                </div>
                <div className="skill-cell">
                  <strong>Cloud &amp; Productivity</strong>
                  <span>Microsoft 365, Outlook, Teams, OneDrive</span>
                </div>
                <div className="skill-cell">
                  <strong>Networking</strong>
                  <span>TCP/IP, DNS, DHCP, VPN, AP, LAN/WAN Troubleshooting</span>
                </div>
                <div className="skill-cell">
                  <strong>ITSM Tools</strong>
                  <span>OTRS, ServiceDesk Plus, Snipe-IT, RDP, TeamViewer</span>
                </div>
                <div className="skill-cell">
                  <strong>Backup &amp; Security</strong>
                  <span>Arctera Backup Exec, Endpoint Security, Antivirus Management</span>
                </div>
                <div className="skill-cell full-width">
                  <strong>Other Tools &amp; Peripherals</strong>
                  <span>IP Phones, Label Printers, Projectors</span>
                </div>
              </div>
            </section>

            {/* Professional Experience */}
            <section className="resume-section">
              <h2 className="section-title">
                <Briefcase size={16} />
                <span>Professional Experience</span>
              </h2>

              <div className="resume-experience-list">
                {milestones.map((exp, idx) => (
                  <div className="resume-exp-item" key={idx}>
                    <div className="exp-top-row">
                      <div>
                        <h3 className="exp-role">{exp.title}</h3>
                        <span className="exp-company">{exp.scope}</span>
                      </div>
                      <span className="exp-period">{exp.period}</span>
                    </div>
                    <ul className="exp-bullets">
                      {exp.keyAccomplishments.map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Certifications */}
            <section className="resume-section">
              <h2 className="section-title">
                <Award size={16} />
                <span>Certifications</span>
              </h2>
              <div className="resume-cred-list">
                <div className="resume-cred-item">
                  <div className="cred-bullet" />
                  <div>
                    <strong>Jetking Certified Hardware &amp; Networking Engineer + Cloud V2</strong>
                    <span className="cred-sub">Jetking Infotrain</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Education */}
            <section className="resume-section">
              <h2 className="section-title">
                <GraduationCap size={16} />
                <span>Education</span>
              </h2>
              <div className="resume-cred-list">
                {educationList.map((edu, idx) => (
                  <div className="resume-cred-item" key={idx}>
                    <div className="cred-bullet" />
                    <div>
                      <strong>{edu.degree} – {edu.field}</strong>
                      <span className="cred-sub">{edu.institution}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Additional Details */}
            <section className="resume-section">
              <h2 className="section-title">
                <Languages size={16} />
                <span>Additional Details</span>
              </h2>
              <div className="resume-additional-grid">
                <div className="add-cell">
                  <strong>Languages:</strong>
                  <span>{languages.join(', ')}</span>
                </div>
                <div className="add-cell">
                  <strong>Strengths:</strong>
                  <span>{strengths.join(', ')}</span>
                </div>
              </div>
            </section>

            {/* Verification Footer */}
            <footer className="resume-footer-note">
              <CheckCircle2 size={13} className="text-cyan" />
              <span>Verified Public Profile · {siteMeta.domain} · <Link to="/privacy" className="text-cyan hover:underline">Privacy Policy</Link> · Official Curriculum Vitae</span>
            </footer>
          </article>

          {/* Privacy, Verification & Credential Standards Card */}
          <div className="resume-privacy-standards-card no-print" aria-label="Privacy and Credential Verification Standards">
            <div className="standards-card-header">
              <div className="header-badge-icon">
                <ShieldCheck size={20} className="text-cyan" />
              </div>
              <div>
                <h4>Privacy, Verification &amp; Credential Protection Standards</h4>
                <p>Ensuring candidate authenticity, data minimization, and adherence to professional privacy frameworks.</p>
              </div>
            </div>
            <div className="standards-grid">
              <div className="standard-item">
                <Lock size={15} className="text-cyan shrink-0 mt-0.5" />
                <div>
                  <strong>PII Redaction Notice</strong>
                  <span>Direct phone numbers, residential addresses, and government identification are intentionally withheld from public display to prevent automated harvesting.</span>
                </div>
              </div>
              <div className="standard-item">
                <CheckCircle2 size={15} className="text-cyan shrink-0 mt-0.5" />
                <div>
                  <strong>Factual Authenticity Guarantee</strong>
                  <span>100% of employment milestones (Prose Technologies &amp; Excel IT), credentials, and certifications reflect verified service records.</span>
                </div>
              </div>
              <div className="standard-item">
                <ShieldCheck size={15} className="text-cyan shrink-0 mt-0.5" />
                <div>
                  <strong>Background Screening Channels</strong>
                  <span>Official HR screening and verification agencies can request complete unredacted documentation through authorized corporate email channels.</span>
                </div>
              </div>
            </div>
            <div className="standards-footer">
              <Link to="/privacy" className="privacy-policy-link">
                <span>View Full Enterprise Privacy Policy</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>

          {/* Bottom Inquiries CTA */}
          <div className="resume-bottom-cta no-print">
            <h3>Interested in discussing enterprise IT support roles?</h3>
            <p>Reach out directly via email or LinkedIn.</p>
            <div className="bottom-cta-actions">
              <Link to="/contact" className="button button-primary">
                <span>Inquire Directly</span>
                <ArrowUpRight size={15} />
              </Link>
              <Link to="/skills" className="button button-ghost">
                <span>Explore Technical Skills</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
