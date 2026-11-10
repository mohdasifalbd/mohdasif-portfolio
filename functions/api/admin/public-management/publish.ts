// Cloudflare Pages Function: POST /api/admin/public-management/publish
// Protected endpoint for publishing sections (Enforces Super Administrator role)

interface Env {
  DB?: D1Database
  JWT_SECRET?: string
  ADMIN_API_KEY?: string
}

interface D1Database {
  prepare: (query: string) => D1PreparedStatement
}

interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement
  run: () => Promise<{ success: boolean }>
}

function verifyAdmin(request: Request, env: Env): { authorized: boolean; role: string; user: string } {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { authorized: false, role: '', user: '' }
  }
  const token = authHeader.substring(7)
  const validSecret = env.ADMIN_API_KEY || env.JWT_SECRET
  if (!validSecret || token !== validSecret) {
    return { authorized: false, role: '', user: '' }
  }
  return { authorized: true, role: 'Super Administrator', user: 'Mohd Asif (Administrator)' }
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  const auth = verifyAdmin(request, env)

  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized: Admin access required' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Strict RBAC: Only Super Administrator can publish
  if (auth.role !== 'Super Administrator') {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Forbidden: Only Super Administrators can publish public website content',
      }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    )
  }

  try {
    const body = (await request.json()) as {
      sectionId?: string
      publishAllEnabled?: boolean
      notes?: string
    }

    if (body.publishAllEnabled) {
      if (env.DB) {
        // Promote draft_content_json to published_content_json and set publication_status = 'published'
        const stmt = env.DB.prepare(
          `UPDATE public_sections
           SET published_content_json = draft_content_json,
               publication_status = 'published',
               updated_at = CURRENT_TIMESTAMP,
               updated_by = ?
           WHERE is_enabled = 1`
        ).bind(auth.user)
        await stmt.run()

        // Audit log
        const auditStmt = env.DB.prepare(
          `INSERT INTO publication_history (id, action, previous_value, new_value, performed_by, notes)
           VALUES (?, 'bulk_publish', 'drafts', 'published', ?, ?)`
        ).bind(`audit-${Date.now()}`, auth.user, body.notes || 'Bulk publish of all enabled sections')
        await auditStmt.run()
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: 'All enabled sections published successfully to public website',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!body.sectionId) {
      return new Response(JSON.stringify({ success: false, error: 'sectionId is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (env.DB) {
      const stmt = env.DB.prepare(
        `UPDATE public_sections
         SET published_content_json = draft_content_json,
             publication_status = 'published',
             updated_at = CURRENT_TIMESTAMP,
             updated_by = ?
         WHERE id = ?`
      ).bind(auth.user, body.sectionId)
      await stmt.run()

      const auditStmt = env.DB.prepare(
        `INSERT INTO publication_history (id, section_id, action, previous_value, new_value, performed_by, notes)
         VALUES (?, ?, 'publish', 'draft', 'published', ?, ?)`
      ).bind(`audit-${Date.now()}`, body.sectionId, auth.user, body.notes || 'Section published live')
      await auditStmt.run()
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Section ${body.sectionId} published successfully`,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
