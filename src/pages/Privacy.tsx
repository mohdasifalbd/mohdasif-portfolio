import { ArrowLeft, CheckCircle2, ChevronRight, ExternalLink, Globe, Lock, Mail, MapPin, Server, Shield, User } from 'lucide-react'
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
            {/* 1. Introduction */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">01</span>
                <h2>Introduction</h2>
              </div>
              <p>Welcome to the official portfolio website of Mohd Asif.</p>
              <p>
                Your privacy matters. This Privacy Policy explains what information may be collected when you visit this website, how that information is used, how it is protected, and what choices are available to you.
              </p>
              <p>
                By using this website, you acknowledge the practices described in this Privacy Policy.
              </p>
            </div>

            {/* 2. Information We Collect */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">02</span>
                <h2>Information We Collect</h2>
              </div>
              <p>This website may process the following categories of information:</p>

              <h3 className="privacy-subheading">A. Information you voluntarily provide</h3>
              <p>
                When you contact me through the email address or contact options published on this website, you may voluntarily provide:
              </p>
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Your name.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Your email address.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>The contents of your message.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Any other information you choose to include.</span>
                </li>
              </ul>
              <div className="privacy-warning-callout">
                <Lock size={15} className="text-amber-400 shrink-0 mt-0.5" />
                <span>Please avoid sending passwords, financial details, or other sensitive personal information.</span>
              </div>

              <h3 className="privacy-subheading">B. Automatically processed technical information</h3>
              <p>
                When you visit this website, its hosting and security infrastructure may process technical information such as:
              </p>
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Internet Protocol (IP) address.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Browser and device information.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Operating system.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Requested page or URL.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Date and time of requests.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Referring website information, where available.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Security and traffic-related metadata.</span>
                </li>
              </ul>
              <p>
                This information may be processed for website delivery, performance, troubleshooting, and security.
              </p>
            </div>

            {/* 3. How We Use Information */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">03</span>
                <h2>How We Use Information</h2>
              </div>
              <p>Information may be used for the following purposes:</p>
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>To operate and maintain the website.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>To respond to professional enquiries.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>To maintain website security.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>To detect suspicious requests and prevent unauthorized access.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>To troubleshoot errors and improve website performance.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>To maintain the administration and publication of portfolio content.</span>
                </li>
              </ul>
              <p>Personal information is not intentionally collected for unrelated purposes.</p>
            </div>

            {/* 4. Hosting and Third-Party Infrastructure */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">04</span>
                <h2>Hosting and Third-Party Infrastructure</h2>
              </div>
              <p>This website uses services provided by Cloudflare, including:</p>
              <ul className="privacy-list">
                <li>
                  <Server size={15} className="text-cyan shrink-0 mt-1" />
                  <span><strong>Cloudflare Pages:</strong> Website hosting and global edge delivery.</span>
                </li>
                <li>
                  <Server size={15} className="text-cyan shrink-0 mt-1" />
                  <span><strong>Cloudflare D1:</strong> Storage of portfolio content, publication information, revision records, and administrative data.</span>
                </li>
                <li>
                  <Server size={15} className="text-cyan shrink-0 mt-1" />
                  <span><strong>Cloudflare Access:</strong> Protection of restricted administrative pages and authentication of authorized administrators.</span>
                </li>
              </ul>
              <p>
                These services may process technical information, security metadata, and authentication-related information as necessary to provide their services.
              </p>
              <p>
                Cloudflare operates a global network. Relevant technical metadata may therefore be processed in locations outside India, subject to the provider's applicable privacy and data-handling practices.
              </p>
              <p>
                For more information, visit:{' '}
                <a
                  href="https://www.cloudflare.com/privacypolicy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cyan hover:underline font-mono text-xs"
                >
                  <span>https://www.cloudflare.com/privacypolicy/</span>
                  <ExternalLink size={12} />
                </a>
              </p>
            </div>

            {/* 5. Administrative Access and Security */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">05</span>
                <h2>Administrative Access and Security</h2>
              </div>
              <p>
                The website includes a restricted administration area used to manage portfolio content.
              </p>
              <p>
                Administrative access is protected using Cloudflare Zero Trust Access and identity-based authentication.
              </p>
              <p>Authentication-related information may include:</p>
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Administrator email identity.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Authentication events.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Session-related information.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Security and access logs.</span>
                </li>
              </ul>
              <p>
                These controls are intended to prevent unauthorized access to the website administration system.
              </p>
              <p>
                The administrative area is separate from the ordinary public browsing experience.
              </p>
            </div>

            {/* 6. Cookies and Similar Technologies */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">06</span>
                <h2>Cookies and Similar Technologies</h2>
              </div>
              <p>
                The website or its infrastructure providers may use essential cookies or similar technologies for security, authentication, and service functionality.
              </p>
              <p>
                For example, Cloudflare Access may use session-related cookies when an authorized administrator accesses protected pages.
              </p>
              <p>
                These technologies help maintain secure sessions and protect restricted areas.
              </p>
              <p>
                You can manage cookies through your browser settings. Blocking essential cookies may affect authentication or certain website features.
              </p>
            </div>

            {/* 7. Information Sharing */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">07</span>
                <h2>Information Sharing</h2>
              </div>
              <p><strong>Personal information is not sold or rented.</strong></p>
              <p>Information may be processed or disclosed in limited circumstances:</p>
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>To infrastructure providers that help operate and secure the website.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>To email service providers when responding to messages.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>When required by applicable law or a valid legal request.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>When reasonably necessary to protect the website, its owner, or other users from security threats or misuse.</span>
                </li>
              </ul>
              <p>
                Third-party websites linked from this portfolio operate under their own privacy policies.
              </p>
            </div>

            {/* 8. Data Storage and Retention */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">08</span>
                <h2>Data Storage and Retention</h2>
              </div>
              <p>
                Information is retained only for as long as reasonably necessary for its intended purpose or as required by applicable law.
              </p>
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Professional enquiries may remain in the relevant email account while necessary for communication and record-keeping.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Technical and security information may be retained by infrastructure providers according to their service configurations and retention policies.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Portfolio content and administration records are stored using the website's database infrastructure.</span>
                </li>
              </ul>
            </div>

            {/* 9. Data Security */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">09</span>
                <h2>Data Security</h2>
              </div>
              <p>
                Reasonable technical and organizational measures are used to protect information handled through this website.
              </p>
              <p>Security measures include:</p>
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>HTTPS-encrypted website connections.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Restricted administrative access.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Cloudflare Access authentication.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Server-side authorization checks.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Protected administrative API endpoints.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Separation of public and administrative functionality.</span>
                </li>
              </ul>
              <p>
                No method of internet transmission or electronic storage can guarantee absolute security.
              </p>
            </div>

            {/* 10. Your Privacy Choices and Requests */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">10</span>
                <h2>Your Privacy Choices and Requests</h2>
              </div>
              <p>Subject to applicable law, you may contact me to:</p>
              <ul className="privacy-list">
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Ask what personal information you have provided.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Request correction of inaccurate information.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Request deletion of eligible information.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Raise concerns about the processing of your information.</span>
                </li>
                <li>
                  <CheckCircle2 size={15} className="text-cyan shrink-0 mt-1" />
                  <span>Ask questions about this Privacy Policy.</span>
                </li>
              </ul>
              <p>
                Requests can be sent to the contact email listed below.
              </p>
            </div>

            {/* 11. Children's Privacy */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">11</span>
                <h2>Children's Privacy</h2>
              </div>
              <p>
                This website is a professional portfolio intended for general audiences and is not specifically directed at children.
              </p>
              <p>
                The website does not intentionally seek to collect personal information from children.
              </p>
            </div>

            {/* 12. External Websites and Links */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">12</span>
                <h2>External Websites and Links</h2>
              </div>
              <p>
                This website may contain links to external services, professional platforms, social media profiles, and other websites.
              </p>
              <p>
                Once you access an external website, its own privacy policy and terms apply.
              </p>
              <p>
                I do not control the independent data collection practices of third-party websites.
              </p>
            </div>

            {/* 13. Changes to This Privacy Policy */}
            <div className="privacy-section">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">13</span>
                <h2>Changes to This Privacy Policy</h2>
              </div>
              <p>
                This Privacy Policy may be updated when website functionality, infrastructure, or data-handling practices change.
              </p>
              <p>
                Any updated version will be published on this page with a revised Last Updated date.
              </p>
            </div>

            {/* 14. Contact Information */}
            <div className="privacy-section border-b-0 pb-0">
              <div className="privacy-section-header">
                <span className="privacy-badge-number">14</span>
                <h2>Contact Information</h2>
              </div>
              <p>For privacy-related questions, requests, or concerns, please contact:</p>
              <div className="privacy-contact-card">
                <div className="contact-row">
                  <User size={15} className="text-cyan shrink-0 mt-0.5" />
                  <div>
                    <span className="row-label">Website Owner:</span>
                    <strong>Mohd Asif</strong>
                  </div>
                </div>
                <div className="contact-row">
                  <Globe size={15} className="text-cyan shrink-0 mt-0.5" />
                  <div>
                    <span className="row-label">Website:</span>
                    <a href="https://mohdasif.co.in" className="text-cyan hover:underline font-mono">https://mohdasif.co.in</a>
                  </div>
                </div>
                <div className="contact-row">
                  <Mail size={15} className="text-cyan shrink-0 mt-0.5" />
                  <div>
                    <span className="row-label">Email:</span>
                    <a href="mailto:Mohdasifalbd@gmail.com" className="text-cyan hover:underline font-mono">Mohdasifalbd@gmail.com</a>
                  </div>
                </div>
                <div className="contact-row">
                  <MapPin size={15} className="text-cyan shrink-0 mt-0.5" />
                  <div>
                    <span className="row-label">Location:</span>
                    <span>Pune, Maharashtra, India</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-muted">
                <span>© 2026 Mohd Asif. All rights reserved.</span>
                <Link to="/contact" className="inline-flex items-center gap-1 text-cyan hover:underline font-semibold">
                  <span>Send Direct Inquiry</span>
                  <ChevronRight size={13} />
                </Link>
              </div>
            </div>
          </article>
        </Container>
      </section>
    </>
  )
}
