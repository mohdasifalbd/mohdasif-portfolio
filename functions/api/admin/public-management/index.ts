// Cloudflare Pages Function: /api/admin/public-management
// Protected endpoint for Public Website Management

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
  all: <T = unknown>() => Promise<{ results?: T[] }>
  run: () => Promise<{ success: boolean }>
}

function verifyAdmin(request: Request, env: Env): { authorized: boolean; role: string; user: string } {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { authorized: false, role: '', user: '' }
  }
  const token = authHeader.substring(7)
  const validSecret = env.ADMIN_API_KEY || env.JWT_SECRET
  // Strict server-side verification: reject if no secret configured or token mismatch
  if (!validSecret || token !== validSecret) {
    return { authorized: false, role: '', user: '' }
  }
  return { authorized: true, role: 'Super Administrator', user: 'Mohd Asif (Administrator)' }
}

// GET: Retrieve all sections with drafts and publication history for admin UI
export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  const auth = verifyAdmin(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized: Admin access required' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    if (env.DB) {
      const secStmt = env.DB.prepare(
        `SELECT * FROM public_sections ORDER BY display_order ASC`
      )
      const histStmt = env.DB.prepare(
        `SELECT * FROM publication_history ORDER BY performed_at DESC LIMIT 100`
      )

      const [{ results: sections }, { results: history }] = await Promise.all([
        secStmt.all(),
        histStmt.all(),
      ])

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            sections: sections || [],
            history: history || [],
          },
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Admin Public Website Management active (Memory/D1 Ready)',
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

// POST: Create custom section
export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  const auth = verifyAdmin(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized: Admin access required' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const body = (await request.json()) as {
      title: string
      sectionKey?: string
      category?: string
      description?: string
      content?: Record<string, unknown>
    }

    if (!body.title) {
      return new Response(JSON.stringify({ success: false, error: 'Title is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const id = `sec-custom-${Date.now()}`
    const key = (body.sectionKey || body.title).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-')
    const content = body.content || { headline: body.title, bodyMarkdown: body.description || '' }

    if (env.DB) {
      const stmt = env.DB.prepare(
        `INSERT INTO public_sections (
          id, section_key, title, description, category, display_order, is_enabled,
          publication_status, content_json, draft_content_json, published_content_json,
          created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, (SELECT COUNT(*) + 1 FROM public_sections), 0, 'draft', ?, ?, '{}', ?, ?)`
      ).bind(
        id,
        key,
        body.title,
        body.description || '',
        body.category || 'Custom',
        JSON.stringify(content),
        JSON.stringify(content),
        auth.user,
        auth.user
      )

      await stmt.run()
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          id,
          sectionKey: key,
          title: body.title,
          category: body.category || 'Custom',
          isEnabled: false, // Default hidden per requirements
          publicationStatus: 'draft', // Default draft per requirements
        },
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
