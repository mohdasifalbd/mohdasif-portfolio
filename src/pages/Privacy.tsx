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
        description="Official Privacy Policy for Mohd Asif's portfolio website (mohdasif.co.in), detailing data protection, Cloudflare hosting infrastructure, Zero Trust access security, and visitor privacy rights."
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
            Official disclosures explaining what information is processed, how security is enforced across Cloudflare edge infrastructure, and what privacy choices you have on {siteMeta.domain}.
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
                Welcome to the official portfolio website of <strong>Mohd Asif</strong> (<a href="https://mohdasif.co.in" className="text-cyan hover:underline">https://mohdasif.co.in</a>).
              </p>
              <p>
                This website is an informational professional portfolio dedicated to showcasing enterprise infrastructure engineering capabilities, technical competencies, verified career milestones, and selected technical articles. It is designed for prospective employers, collaborators, and technology peers.
              </p>
              <p>
                Your privacy is respected. This platform is not an e-commerce storefront, advertising network, or data aggregation service. We do not monetize personal data or run user profiling algorithms. By browsing this website, you acknowledge the transparent data practices described in this policy.
              </p>
            </div>

            {/* 2. Information We Collect & How It Is Used */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">02</span>
                <h2>Information We Collect &amp; How It Is Used</h2>
              </div>
              <p>
                We minimize data processing to only what is strictly necessary for professional communication and secure edge website delivery:
              </p>
              <ul className="privacy-list">
                <li>
                  <strong>Voluntarily Provided Information:</strong> When you initiate contact via the <Link to="/contact" className="text-cyan hover:underline">Contact Form</Link> or direct email, you voluntarily provide your name, email address, message contents, and any professional documents (such as job descriptions or RFPs). This information is used solely to evaluate opportunities, respond to inquiries, and conduct professional correspondence. <em>(Please avoid submitting passwords, banking credentials, or sensitive personal data.)</em>
                </li>
                <li>
                  <strong>Automatically Processed Technical Telemetry:</strong> When accessing this site, standard edge network metadata is processed by our global hosting provider (Cloudflare), including Internet Protocol (IP) addresses, browser and device user-agents, operating system identifiers, requested URLs, referring headers, and request timestamps. This telemetry is processed exclusively for HTTP traffic delivery, load balancing, server error diagnostics, and DDoS mitigation.
                </li>
              </ul>
              <p>
                Personal information is never processed or repurpose-harvested for unsolicited marketing, automated scoring, or unrelated commercial ventures.
              </p>
            </div>

            {/* 3. Cloudflare Edge Infrastructure & Zero Trust Security */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">03</span>
                <h2>Cloudflare Edge Infrastructure &amp; Zero Trust Security</h2>
              </div>
              <p>
                This portfolio is architected on enterprise-grade edge infrastructure provided by <strong>Cloudflare, Inc.</strong>:
              </p>
              <ul className="privacy-list">
                <li>
                  <strong>Cloudflare Pages:</strong> Global static hosting and content delivery network (CDN) ensuring fast, secure edge caching worldwide.
                </li>
                <li>
                  <strong>Cloudflare D1:</strong> Serverless edge database storage for portfolio content, revision histories, and administrative settings.
                </li>
                <li>
                  <strong>Cloudflare Access:</strong> Protection of the restricted administrative console (<code>/admin</code>) via Zero Trust identity verification, mandatory multi-factor authentication (MFA), and server-side JSON Web Token (JWT) audience validation.
                </li>
              </ul>
              <p>
                Cloudflare operates an international network; technical routing metadata may be processed globally subject to Cloudflare's standards. Review their comprehensive practices at{' '}
                <a
                  href="https://www.cloudflare.com/privacypolicy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cyan hover:underline"
                >
                  <span>https://www.cloudflare.com/privacypolicy/</span>
                  <ExternalLink size={12} />
                </a>.
              </p>
              <p>
                <strong>Cookies &amp; Local Storage:</strong> We do not deploy third-party advertising, cross-site behavioral tracking, or analytics cookies. We use only essential security tokens (e.g., Cloudflare Access session cookies for authenticated administrators) and local storage strictly to remember your interface preferences (such as Dark/Light theme).
              </p>
              <p>
                <strong>Zero-Sale Guarantee:</strong> We never sell, rent, lease, or trade personal information to data brokers or third parties. Disclosures occur only if required by applicable legal process or to defend site security against malicious attacks.
              </p>
            </div>

            {/* 4. Data Rights, Retention & Security Safeguards */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">04</span>
                <h2>Data Rights, Retention &amp; Security Safeguards</h2>
              </div>
              <p>
                Technical and organizational security controls are actively enforced across this portfolio:
              </p>
              <ul className="privacy-list">
                <li>
                  <strong>End-to-End Encryption:</strong> Enforced HTTPS with TLS 1.3 encryption across all public and administrative communication.
                </li>
                <li>
                  <strong>Hardened Headers:</strong> Strict Content Security Policy (CSP), HTTP Strict Transport Security (HSTS), and frame-ancestors restrictions prevent eavesdropping, clickjacking, and injection vulnerabilities.
                </li>
                <li>
                  <strong>Strict Privilege Separation:</strong> Administrative content mutation and publication controls are separated from public reader traffic.
                </li>
              </ul>
              <p>
                <strong>Data Retention:</strong> Inquiries remain in professional email accounts only for as long as relevant to the professional relationship. Technical telemetry logs are handled by Cloudflare per standard retention cycles.
              </p>
              <p>
                <strong>Your Privacy Rights:</strong> In accordance with applicable data privacy laws, you may at any time request to inspect what personal information you have submitted, request correction of inaccurate details, or request full deletion of eligible records by sending an email to the contact address below.
              </p>
            </div>

            {/* 5. Contact Information & Disclosures */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">05</span>
                <h2>Contact Information &amp; Disclosures</h2>
              </div>
              <p>
                For privacy-related questions, data requests, or compliance verification, please contact the site owner directly:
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
                <em>External Links Note:</em> This website contains links to external platforms (such as LinkedIn, GitHub, and credential verifiers). Once navigating to an external domain, their respective terms and privacy policies govern data handling.
              </p>

              <div className="privacy-footer-action">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <CheckCircle2 size={14} className="text-emerald" />
                  <span>&copy; {new Date().getFullYear()} Mohd Asif. All rights reserved.</span>
                </div>
                <Link to="/contact" className="btn btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5">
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
