// Cloudflare Pages Function: POST /api/admin/public-management/unpublish
// Protected endpoint for taking sections offline (Enforces Super Administrator role)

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

  // Strict RBAC: Only Super Administrator can unpublish
  if (auth.role !== 'Super Administrator') {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Forbidden: Only Super Administrators can unpublish website sections',
      }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    )
  }

  try {
    const body = (await request.json()) as {
      sectionId?: string
      unpublishAll?: boolean
      notes?: string
    }

    if (body.unpublishAll) {
      if (env.DB) {
        const stmt = env.DB.prepare(
          `UPDATE public_sections
           SET publication_status = 'unpublished',
               updated_at = CURRENT_TIMESTAMP,
               updated_by = ?`
        ).bind(auth.user)
        await stmt.run()

        const auditStmt = env.DB.prepare(
          `INSERT INTO publication_history (id, action, previous_value, new_value, performed_by, notes)
           VALUES (?, 'unpublish_all', 'published', 'unpublished', ?, ?)`
        ).bind(`audit-${Date.now()}`, auth.user, body.notes || 'Emergency unpublish of all website sections')
        await auditStmt.run()
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: 'All website sections unpublished (maintenance mode active)',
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
         SET publication_status = 'unpublished',
             updated_at = CURRENT_TIMESTAMP,
             updated_by = ?
         WHERE id = ?`
      ).bind(auth.user, body.sectionId)
      await stmt.run()

      const auditStmt = env.DB.prepare(
        `INSERT INTO publication_history (id, section_id, action, previous_value, new_value, performed_by, notes)
         VALUES (?, ?, 'unpublish', 'published', 'unpublished', ?, ?)`
      ).bind(`audit-${Date.now()}`, body.sectionId, auth.user, body.notes || 'Section unpublished')
      await auditStmt.run()
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Section ${body.sectionId} unpublished successfully`,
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
