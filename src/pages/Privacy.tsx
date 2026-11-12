import { ArrowLeft, CheckCircle2, ChevronRight, ExternalLink, Globe, Mail, MapPin, Shield, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../components/Container'
import { SEO } from '../components/SEO'
import { siteMeta } from '../data/site'

export default function Privacy() {
  return (
    <>
      <SEO
        title="Privacy Policy"
        description="Official Privacy Policy for Mohd Asif's portfolio website (mohdasif.co.in), detailing data protection, website protection, cookies, security standards, and visitor privacy rights."
        canonicalPath="/privacy"
      />

      <div className="page-header-wrap">
        <Container size="narrow">
          <Link to="/" className="back-link mb-4 inline-flex items-center gap-1.5 text-xs text-muted hover:text-cyan transition-colors">
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>

          <span className="eyebrow">
            <Shield size={14} className="text-cyan" /> LEGAL &amp; DATA PRIVACY STANDARDS
          </span>
          <h1 className="page-title">
            Privacy Policy<span>.</span>
          </h1>
          <p className="page-lead">
            Clear, transparent disclosures explaining what information is handled, how website protection and security are maintained, and your privacy choices on {siteMeta.domain}.
          </p>

          <div className="privacy-meta-strip">
            <div className="privacy-pill">
              <Globe size={13} className="text-cyan" />
              <span className="pill-label">Website:</span>
              <a href="https://mohdasif.co.in" className="text-cyan hover:underline">https://mohdasif.co.in</a>
            </div>
            <div className="privacy-pill">
              <User size={13} className="text-cyan" />
              <span className="pill-label">Owner:</span>
              <span>Mohd Asif</span>
            </div>
            <div className="privacy-pill">
              <Shield size={13} className="text-cyan" />
              <span className="pill-label">Last Updated:</span>
              <span>November 11, 2026</span>
            </div>
          </div>
        </Container>
      </div>

      <section className="content-section" aria-label="Privacy Policy Details">
        <Container size="narrow">
          <article className="privacy-doc-card">
            {/* 1. Overview & Portfolio Scope */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">01</span>
                <h2>Overview &amp; Portfolio Scope</h2>
              </div>
              <p>
                Welcome to the official professional portfolio of <strong>Mohd Asif</strong> (<a href="https://mohdasif.co.in" className="text-cyan hover:underline">https://mohdasif.co.in</a>).
              </p>
              <p>
                This website is an informational portfolio dedicated to presenting enterprise IT infrastructure capabilities, system administration skills, verified career milestones, and technical case studies for prospective employers, recruiters, and engineering peers.
              </p>
              <p>
                This website is not an e-commerce platform, commercial software product, or data-collection service. We do not sell user data, run advertising networks, or deploy commercial monetization trackers. By visiting this website, you acknowledge the transparent practices outlined in this policy.
              </p>
            </div>

            {/* 2. Information Collection & Usage */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">02</span>
                <h2>Information Collection &amp; Usage</h2>
              </div>
              <p>
                Information handled through this website is strictly limited to professional communication and routine web traffic delivery:
              </p>
              <ul className="privacy-list">
                <li>
                  <strong>Direct Inquiries &amp; Recruiter Inbox System:</strong> When submitting an inquiry through the <Link to="/contact" className="text-cyan hover:underline">Contact page</Link> or direct correspondence, you voluntarily provide your name, professional email address, company/organization (optional), subject, and message. <em>Real Data Flow:</em> Inquiries submitted via the public contact form (<code>/contact</code> and public endpoint <code>/api/contact/submit</code>) are validated and recorded into our backend Cloudflare D1 database. To protect applicant and recruiter privacy, the administrative query APIs (<code>/api/admin/messages/*</code>) and the private Admin CMS dashboard (<code>/admin</code>) are ring-fenced behind Cloudflare Access Zero Trust authentication (requiring identity verification, multi-factor authentication, and administrator allowlist authorization). The public submission endpoint does not have access to view or query stored inquiries. Inquiries are retained strictly to review employment opportunities, technical collaborations, and recruitment communications, and are never shared, sold, or aggregated by third parties.
                </li>
                <li>
                  <strong>Purpose of Processing:</strong> Information provided through inquiries is used exclusively for <strong>responding to professional enquiries, employment opportunities, recruitment-related communications and collaboration requests</strong>. Please do not submit sensitive personal information, banking details, or passwords.
                </li>
                <li>
                  <strong>Technical Telemetry:</strong> Technical information may be processed by Cloudflare to deliver website content, maintain security, detect malicious traffic and provide traffic-related service analytics. This website does not intentionally use third-party advertising or cross-site behavioral advertising trackers.
                </li>
              </ul>
            </div>

            {/* 3. Security, Cookies & Website Protection */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">03</span>
                <h2>Security, Cookies &amp; Website Protection</h2>
              </div>
              <p>
                This website relies on modern web architecture and edge protection to ensure resilience and security:
              </p>
              <ul className="privacy-list">
                <li>
                  <strong>Hosting &amp; Access Controls:</strong> Content is securely delivered via <strong>Cloudflare Pages</strong>. The private administrative area (<code>/admin</code>) used to manage portfolio content is ring-fenced behind <strong>Cloudflare Access</strong>, requiring identity-based multi-factor authentication (MFA) and server-side token authorization to prevent unauthorized administrative entry.
                </li>
                <li>
                  <strong>Essential Security Cookies:</strong> Cloudflare may utilize essential security cookies (such as bot-management cookies like <code>__cf_bm</code> or session tokens for authorized administrators accessing protected areas). These technical cookies operate independently per website to detect threats and maintain secure sessions; they do not track users across unrelated websites.
                </li>
                <li>
                  <strong>Local Interface Preferences:</strong> We use your browser's local storage solely to remember your chosen interface theme (Dark Mode or Light Mode).
                </li>
                <li>
                  <strong>No Sale of Personal Data:</strong> Personal information is never sold, rented, or traded. Disclosures occur only in rare instances when legally compelled by a valid legal process or to defend the website against malicious security incidents.
                </li>
              </ul>
              <p className="text-xs text-muted">
                For additional details regarding Cloudflare's privacy practices, see{' '}
                <a
                  href="https://www.cloudflare.com/privacypolicy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="privacy-external-link"
                >
                  <span>https://www.cloudflare.com/privacypolicy/</span>
                  <ExternalLink size={11} />
                </a>.
              </p>
            </div>

            {/* 4. Data Rights, Retention & Safeguards */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">04</span>
                <h2>Data Rights, Retention &amp; Safeguards</h2>
              </div>
              <p>
                We maintain verified technical and operational controls to safeguard data integrity:
              </p>
              <ul className="privacy-list">
                <li>
                  <strong>Transport Encryption &amp; Cryptographic Protocols:</strong> All web traffic and contact form submissions are transmitted over encrypted HTTPS connections negotiating modern <strong>TLS 1.3</strong> (with fallback to minimum <strong>TLS 1.2</strong> for supported clients) using modern AEAD ciphers and <strong>HTTP Strict Transport Security (HSTS)</strong> with a 1-year duration, <code>includeSubDomains</code>, and <code>preload</code> to guarantee encrypted transit.
                </li>
                <li>
                  <strong>Strict Security Headers:</strong> Production responses enforce a strict <strong>Content Security Policy (CSP)</strong>, <code>X-Frame-Options: DENY</code>, <code>X-Content-Type-Options: nosniff</code>, and <code>Permissions-Policy</code> to mitigate cross-site scripting, framing, and unauthorized peripheral access.
                </li>
                <li>
                  <strong>Data Retention &amp; Purging Criteria:</strong> Recruiter inquiries stored in the private Cloudflare D1 database are retained for the duration of the recruitment evaluation and professional dialogue lifecycle (typically up to 12 months from submission). <em>Enforcement Mechanism:</em> The administrator conducts routine administrative audits within the private Admin CMS to identify, archive, and permanently purge correspondence exceeding the 12-month retention window. In addition, individual records can be purged on demand using the administrative deletion controls in the Recruiter Inbox, or immediately upon receipt of a deletion request from the sender.
                </li>
                <li>
                  <strong>Your Privacy Rights:</strong> Under applicable privacy laws, you may at any time contact Mohd Asif to inquire what information you have provided, request corrections to inaccurate records, or request the deletion of eligible communications.
                </li>
              </ul>
            </div>

            {/* 5. Contact Information & Disclosures */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">05</span>
                <h2>Contact Information &amp; Disclosures</h2>
              </div>
              <p>
                For privacy-related questions, data access requests, or professional recruitment discussions, please contact:
              </p>

              <div className="privacy-contact-card">
                <div className="contact-item">
                  <User size={16} className="text-cyan" />
                  <div>
                    <span className="label">WEBSITE OWNER:</span>
                    <strong>Mohd Asif</strong>
                  </div>
                </div>
                <div className="contact-item">
                  <Globe size={16} className="text-cyan" />
                  <div>
                    <span className="label">WEBSITE:</span>
                    <a href="https://mohdasif.co.in" className="text-cyan hover:underline">https://mohdasif.co.in</a>
                  </div>
                </div>
                <div className="contact-item">
                  <Mail size={16} className="text-cyan" />
                  <div>
                    <span className="label">EMAIL:</span>
                    <a href="mailto:Mohdasifalbd@gmail.com" className="text-cyan hover:underline">Mohdasifalbd@gmail.com</a>
                  </div>
                </div>
                <div className="contact-item">
                  <MapPin size={16} className="text-cyan" />
                  <div>
                    <span className="label">LOCATION:</span>
                    <strong>Pune, Maharashtra, India</strong>
                  </div>
                </div>
              </div>

              <p className="text-xs text-muted mt-4">
                <em>External Links:</em> This portfolio contains links to external professional services (such as LinkedIn and GitHub). Once you leave this domain, the privacy policies of those independent third-party platforms apply.
              </p>

              <div className="privacy-footer-action">
                <div className="privacy-footer-status">
                  <CheckCircle2 size={14} className="text-emerald" />
                  <span>&copy; {new Date().getFullYear()} Mohd Asif. All rights reserved.</span>
                </div>
                <Link to="/contact" className="btn btn-primary privacy-footer-btn">
                  <span>Send Direct Inquiry</span>
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </article>
        </Container>
      </section>
    </>
  )
}
