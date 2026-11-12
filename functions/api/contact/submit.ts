// Cloudflare Pages Function: /api/contact/submit
// Public endpoint for submitting recruiter and professional inquiries into D1

interface Env {
  DB?: D1Database
}

interface ContactPayload {
  fullName?: string
  email?: string
  organization?: string
  subject?: string
  message?: string
  website_trap?: string // Honeypot field
}

const SUCCESS_MESSAGE =
  'Your message has been submitted successfully. Thank you for contacting Mohd Asif. Your inquiry has been recorded and will be reviewed.'

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context

  try {
    const contentType = request.headers.get('Content-Type') || ''
    if (!contentType.includes('application/json')) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Content-Type must be application/json',
        }),
        { status: 415, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const body: ContactPayload = await request.json().catch(() => ({}))

    // 1. Anti-spam honeypot verification
    // Bots typically populate all hidden form fields
    if (body.website_trap && body.website_trap.trim().length > 0) {
      // Silently succeed to trick automated spam bots
      return new Response(
        JSON.stringify({
          success: true,
          message: SUCCESS_MESSAGE,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 2. Validate input fields
    const fullName = (body.fullName || '').trim()
    const email = (body.email || '').trim()
    const organization = (body.organization || '').trim()
    const subject = (body.subject || '').trim()
    const message = (body.message || '').trim()

    if (!fullName || fullName.length < 2) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Full Name is required (minimum 2 characters).',
          field: 'fullName',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (fullName.length > 100) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Full Name cannot exceed 100 characters.',
          field: 'fullName',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email || !emailRegex.test(email) || email.length > 150) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Please provide a valid email address.',
          field: 'email',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (organization.length > 150) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Company/Organization cannot exceed 150 characters.',
          field: 'organization',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!subject || subject.length < 3) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Subject is required (minimum 3 characters).',
          field: 'subject',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (subject.length > 200) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Subject cannot exceed 200 characters.',
          field: 'subject',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!message || message.length < 15) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Professional Message is required (minimum 15 characters).',
          field: 'message',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (message.length > 5000) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Message exceeds the maximum limit of 5,000 characters.',
          field: 'message',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 3. XSS Sanitization - strip raw executable script/HTML tags
    const sanitize = (text: string) => text.replace(/<[^>]*>?/gm, '').trim()
    const cleanFullName = sanitize(fullName)
    const cleanEmail = sanitize(email)
    const cleanOrganization = organization ? sanitize(organization) : undefined
    const cleanSubject = sanitize(subject)
    const cleanMessage = sanitize(message)

    const messageId = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
    const nowIso = new Date().toISOString()

    // 4. Save into Cloudflare D1 if binding exists
    if (env.DB) {
      // 4a. Global request rate limiting protection against automated flood / DoS (max 30 / min)
      const globalRateCheck = await env.DB.prepare(
        `SELECT COUNT(*) as recent_global FROM recruiter_messages 
         WHERE created_at > datetime('now', '-1 minute')`
      ).first<{ recent_global: number }>()

      if (globalRateCheck && (globalRateCheck.recent_global || 0) >= 30) {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'High submission volume detected. Please wait a moment before sending your inquiry.',
          }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Retry-After': '60',
            },
          }
        )
      }

      // 4b. Per-sender rate limiting protection (maximum 5 submissions per email within 15 minutes)
      const senderRateCheck = await env.DB.prepare(
        `SELECT COUNT(*) as sender_count FROM recruiter_messages 
         WHERE email = ? AND created_at > datetime('now', '-15 minutes')`
      )
        .bind(cleanEmail)
        .first<{ sender_count: number }>()

      if (senderRateCheck && (senderRateCheck.sender_count || 0) >= 5) {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'Submission rate limit exceeded. Please wait a few minutes before submitting another inquiry.',
          }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Retry-After': '900',
            },
          }
        )
      }

      // 4c. Rapid duplicate submission debounce (same email & message within 60s)
      const duplicateCheck = await env.DB.prepare(
        `SELECT id FROM recruiter_messages 
         WHERE email = ? AND message = ? AND created_at > datetime('now', '-60 seconds')
         LIMIT 1`
      )
        .bind(cleanEmail, cleanMessage)
        .first()

      if (duplicateCheck) {
        return new Response(
          JSON.stringify({
            success: true,
            message: SUCCESS_MESSAGE,
            id: duplicateCheck.id,
            duplicateIgnored: true,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }

      await env.DB.prepare(
        `INSERT INTO recruiter_messages 
         (id, full_name, email, organization, subject, message, status, is_read, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'New', 0, datetime('now'), datetime('now'))`
      )
        .bind(
          messageId,
          cleanFullName,
          cleanEmail,
          cleanOrganization || null,
          cleanSubject,
          cleanMessage
        )
        .run()
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: SUCCESS_MESSAGE,
        id: messageId,
        receivedAt: nowIso,
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error'
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Failed to record inquiry. Please try again.',
        details: errorMsg,
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
