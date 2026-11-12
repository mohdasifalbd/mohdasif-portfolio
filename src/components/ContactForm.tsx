import React, { useState } from 'react'
import { AlertCircle, Check, CheckCircle2, Copy, Info, Send, ShieldCheck } from 'lucide-react'
import { siteMeta } from '../data/site'
import { cmsStorage } from '../admin/services/cmsStorageService'

interface FormState {
  name: string
  email: string
  organization: string
  subject: string
  message: string
  website_trap: string // honeypot
}

interface FormErrors {
  name?: string
  email?: string
  organization?: string
  subject?: string
  message?: string
}

const SUCCESS_MESSAGE =
  'Your message has been submitted successfully. Thank you for contacting Mohd Asif. Your inquiry has been recorded and will be reviewed.'

export function ContactForm() {
  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    organization: '',
    subject: '',
    message: '',
    website_trap: '',
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'ready_to_send' | 'error'>('idle')
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [copiedEmail, setCopiedEmail] = useState(false)

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(siteMeta.emailPlaceholder)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  const validate = (data: FormState): FormErrors => {
    const errs: FormErrors = {}
    if (!data.name.trim()) {
      errs.name = 'Please provide your name.'
    } else if (data.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters.'
    }

    if (!data.email.trim()) {
      errs.email = 'Please provide your professional email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errs.email = 'Please provide a valid email address (e.g., name@domain.com).'
    }

    if (data.organization.trim().length > 150) {
      errs.organization = 'Company name cannot exceed 150 characters.'
    }

    if (!data.subject.trim()) {
      errs.subject = 'Please specify the subject of your inquiry.'
    } else if (data.subject.trim().length < 3) {
      errs.subject = 'Subject must be at least 3 characters.'
    }

    if (!data.message.trim()) {
      errs.message = 'Please include a message describing your inquiry.'
    } else if (data.message.trim().length < 15) {
      errs.message = 'Message must be at least 15 characters.'
    }

    return errs
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (touched[name]) {
      const currentErrors = validate({ ...formData, [name]: value })
      setErrors((prev) => ({ ...prev, [name]: currentErrors[name as keyof FormErrors] }))
    }
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    const currentErrors = validate(formData)
    setErrors(currentErrors)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Honeypot anti-spam check
    if (formData.website_trap) {
      setStatus('ready_to_send')
      setStatusMessage(SUCCESS_MESSAGE)
      return
    }

    const validationErrors = validate(formData)
    setErrors(validationErrors)
    setTouched({ name: true, email: true, organization: true, subject: true, message: true })

    if (Object.keys(validationErrors).length > 0) {
      setStatus('error')
      setStatusMessage('Please correct the highlighted fields before sending.')
      return
    }

    setStatus('submitting')

    try {
      const result = await cmsStorage.submitRecruiterMessage({
        fullName: formData.name,
        email: formData.email,
        organization: formData.organization.trim() || undefined,
        subject: formData.subject,
        message: formData.message,
        website_trap: formData.website_trap,
      })

      if (result.success) {
        setStatus('ready_to_send')
        setStatusMessage(SUCCESS_MESSAGE)
        // Reset form inputs upon successful submission
        setFormData({
          name: '',
          email: '',
          organization: '',
          subject: '',
          message: '',
          website_trap: '',
        })
        setErrors({})
        setTouched({})
      } else {
        setStatus('error')
        setStatusMessage(result.message || 'Submission failed. Your details have been preserved.')
      }
    } catch {
      setStatus('error')
      setStatusMessage('An error occurred during submission. Your details have been preserved.')
    }
  }

  const handleReset = () => {
    setFormData({ name: '', email: '', organization: '', subject: '', message: '', website_trap: '' })
    setErrors({})
    setTouched({})
    setStatus('idle')
    setStatusMessage('')
  }

  return (
    <div className="contact-card-box">
      <div className="contact-form-header">
        <div className="header-meta">
          <span className="eyebrow">
            <span className="status-dot" /> SECURE INQUIRY
          </span>
          <h3 className="form-heading">Send a Professional Message</h3>
        </div>
        <div className="security-badge">
          <ShieldCheck size={16} />
          <span>Server-Secured · Cloudflare D1</span>
        </div>
      </div>

      <p className="form-subtext">
        For enterprise opportunities, infrastructure discussions, or technical inquiries. Inquiries are recorded
        securely into our backend inbox and reviewed directly by Mohd Asif.
      </p>

      {status === 'ready_to_send' ? (
        <div className="form-success-banner" role="status">
          <CheckCircle2 size={24} className="banner-icon text-cyan" />
          <div className="banner-content">
            <h4>Inquiry Submitted Successfully</h4>
            <p>{statusMessage}</p>
            <div className="success-actions">
              <button
                type="button"
                className="button button-outline copy-email-btn"
                onClick={handleCopyEmail}
                aria-label="Copy direct email address"
              >
                {copiedEmail ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
                <span>{copiedEmail ? 'Copied to Clipboard!' : 'Copy Direct Email'}</span>
              </button>
              <button type="button" className="button button-primary" onClick={handleReset}>
                Send Another Inquiry
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="contact-form" aria-label="Contact Mohd Asif">
          {/* Honeypot field for anti-spam bots */}
          <div style={{ display: 'none' }} aria-hidden="true">
            <label htmlFor="website_trap">Leave this blank</label>
            <input
              type="text"
              id="website_trap"
              name="website_trap"
              value={formData.website_trap}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="contact_name" className="field-label">
                Your Full Name <span className="req">*</span>
              </label>
              <input
                id="contact_name"
                name="name"
                type="text"
                className={`field-input ${errors.name && touched.name ? 'input-error' : ''}`}
                placeholder="e.g. Sarah Jenkins"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.name && touched.name)}
                aria-describedby={errors.name && touched.name ? 'name-error' : undefined}
                required
              />
              {errors.name && touched.name && (
                <span id="name-error" className="error-text" role="alert">
                  <AlertCircle size={13} /> {errors.name}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact_email" className="field-label">
                Professional Email Address <span className="req">*</span>
              </label>
              <input
                id="contact_email"
                name="email"
                type="email"
                className={`field-input ${errors.email && touched.email ? 'input-error' : ''}`}
                placeholder="e.g. s.jenkins@company.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.email && touched.email)}
                aria-describedby={errors.email && touched.email ? 'email-error' : undefined}
                required
              />
              {errors.email && touched.email && (
                <span id="email-error" className="error-text" role="alert">
                  <AlertCircle size={13} /> {errors.email}
                </span>
              )}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="contact_org" className="field-label">
                Company / Organization <span className="opt-label" style={{ color: 'var(--muted)', fontSize: '0.75rem', fontWeight: 400 }}>(Optional)</span>
              </label>
              <input
                id="contact_org"
                name="organization"
                type="text"
                className={`field-input ${errors.organization && touched.organization ? 'input-error' : ''}`}
                placeholder="e.g. Enterprise Tech Partners"
                value={formData.organization}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.organization && touched.organization)}
                aria-describedby={errors.organization && touched.organization ? 'org-error' : undefined}
              />
              {errors.organization && touched.organization && (
                <span id="org-error" className="error-text" role="alert">
                  <AlertCircle size={13} /> {errors.organization}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact_subject" className="field-label">
                Inquiry Subject <span className="req">*</span>
              </label>
              <input
                id="contact_subject"
                name="subject"
                type="text"
                className={`field-input ${errors.subject && touched.subject ? 'input-error' : ''}`}
                placeholder="e.g. Senior IT Support / Infrastructure Engineering Opportunity"
                value={formData.subject}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.subject && touched.subject)}
                aria-describedby={errors.subject && touched.subject ? 'subject-error' : undefined}
                required
              />
              {errors.subject && touched.subject && (
                <span id="subject-error" className="error-text" role="alert">
                  <AlertCircle size={13} /> {errors.subject}
                </span>
              )}
            </div>
          </div>

          <div className="form-field">
            <div className="field-label-row">
              <label htmlFor="contact_message" className="field-label">
                Detailed Message <span className="req">*</span>
              </label>
              <span className="char-count">{formData.message.length} characters</span>
            </div>
            <textarea
              id="contact_message"
              name="message"
              rows={5}
              className={`field-textarea ${errors.message && touched.message ? 'input-error' : ''}`}
              placeholder="Provide context regarding the role, technical scope, or collaboration inquiry..."
              value={formData.message}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(errors.message && touched.message)}
              aria-describedby={errors.message && touched.message ? 'message-error' : undefined}
              required
            />
            {errors.message && touched.message && (
              <span id="message-error" className="error-text" role="alert">
                <AlertCircle size={13} /> {errors.message}
              </span>
            )}
          </div>

          {status === 'error' && statusMessage && (
            <div className="form-error-banner" role="alert">
              <AlertCircle size={16} />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Secure D1 Recording Notice */}
          <div className="form-mailto-notice" role="note" style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--surface2)', border: '1px solid var(--line)', fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '1.25rem' }}>
            <Info size={16} className="text-cyan shrink-0" style={{ marginTop: '2px' }} />
            <span>
              Submissions are recorded securely in our Cloudflare D1 inquiry database and reviewed directly by Mohd Asif. Your information is never sold or shared with third parties.
            </span>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="button button-primary submit-btn"
              disabled={status === 'submitting'}
            >
              {status === 'submitting' ? (
                <span>Recording Inquiry...</span>
              ) : (
                <>
                  <span>Submit Inquiry</span>
                  <Send size={15} />
                </>
              )}
            </button>
            <button
              type="button"
              className="button button-ghost copy-email-btn"
              onClick={handleCopyEmail}
              data-testid="contact-form-copy-email-btn"
              aria-label="Copy direct email address from form"
            >
              {copiedEmail ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
              <span>{copiedEmail ? 'Copied to Clipboard!' : 'Copy Email Address'}</span>
            </button>
            <span className="form-privacy-note">
              No telemetry, tracking pixels, or third-party cookies used.
            </span>
          </div>
        </form>
      )}
    </div>
  )
}
