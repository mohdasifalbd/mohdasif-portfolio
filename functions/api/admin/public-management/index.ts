// Cloudflare Pages Function: /api/admin/public-management
// Protected endpoint for Public Website Management verified via Cloudflare Access Zero Trust

import { verifyCloudflareAccess, type AccessEnv } from '../_accessAuth'

interface Env extends AccessEnv {
  DB?: D1Database
}

// GET: Retrieve all sections with drafts and publication history for admin UI
export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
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
  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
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
          isEnabled: false,
          publicationStatus: 'draft',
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

// PUT: Update section draft, toggle visibility, or reorder
export const onRequestPut: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const body = (await request.json()) as {
      action: 'update_draft' | 'toggle_enabled' | 'reorder' | 'discard_draft'
      sectionId?: string
      updates?: {
        title?: string
        description?: string
        content?: Record<string, unknown>
      }
      isEnabled?: boolean
      orderedIds?: string[]
      notes?: string
    }

    if (!env.DB) {
      return new Response(JSON.stringify({ success: true, message: 'D1 not bound' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (body.action === 'update_draft' && body.sectionId && body.updates) {
      const updates = body.updates
      const stmt = env.DB.prepare(
        `UPDATE public_sections
         SET draft_content_json = ?,
             title = COALESCE(?, title),
             description = COALESCE(?, description),
             publication_status = 'draft',
             updated_at = CURRENT_TIMESTAMP,
             updated_by = ?
         WHERE id = ?`
      ).bind(
        JSON.stringify(updates.content || {}),
        updates.title || null,
        updates.description || null,
        auth.user,
        body.sectionId
      )
      await stmt.run()

      return new Response(JSON.stringify({ success: true, message: 'Draft updated in D1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (body.action === 'toggle_enabled' && body.sectionId !== undefined) {
      const newStatus = body.isEnabled ? 'published' : 'disabled'
      const stmt = env.DB.prepare(
        `UPDATE public_sections
         SET is_enabled = ?,
             publication_status = ?,
             updated_at = CURRENT_TIMESTAMP,
             updated_by = ?
         WHERE id = ?`
      ).bind(body.isEnabled ? 1 : 0, newStatus, auth.user, body.sectionId)
      await stmt.run()

      const auditStmt = env.DB.prepare(
        `INSERT INTO publication_history (id, section_id, action, previous_value, new_value, performed_by, notes)
         VALUES (?, ?, 'toggle_enabled', ?, ?, ?, ?)`
      ).bind(
        `audit-${Date.now()}`,
        body.sectionId,
        body.isEnabled ? 'Disabled' : 'Enabled',
        body.isEnabled ? 'Enabled' : 'Disabled',
        auth.user,
        body.notes || `Section visibility toggled to ${body.isEnabled ? 'Enabled' : 'Disabled'}`
      )
      await auditStmt.run()

      return new Response(JSON.stringify({ success: true, message: 'Visibility updated in D1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (body.action === 'reorder' && Array.isArray(body.orderedIds)) {
      for (let i = 0; i < body.orderedIds.length; i++) {
        await env.DB.prepare(
          `UPDATE public_sections SET display_order = ? WHERE id = ?`
        ).bind(i + 1, body.orderedIds[i]).run()
      }

      return new Response(JSON.stringify({ success: true, message: 'Sections reordered in D1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (body.action === 'discard_draft' && body.sectionId) {
      const stmt = env.DB.prepare(
        `UPDATE public_sections
         SET draft_content_json = published_content_json,
             publication_status = CASE WHEN is_enabled = 1 THEN 'published' ELSE 'disabled' END,
             updated_at = CURRENT_TIMESTAMP,
             updated_by = ?
         WHERE id = ?`
      ).bind(auth.user, body.sectionId)
      await stmt.run()

      return new Response(JSON.stringify({ success: true, message: 'Draft discarded in D1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ success: false, error: 'Invalid action or parameters' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// DELETE: Delete custom section
export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const url = new URL(request.url)
    const sectionId = url.searchParams.get('id')

    if (!sectionId) {
      return new Response(JSON.stringify({ success: false, error: 'id query param is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Protect core baseline sections from deletion
    const protectedKeys = ['about', 'services', 'team', 'contact', 'announcements', 'documents', 'news']
    if (env.DB) {
      const checkStmt = env.DB.prepare(
        `SELECT section_key, category FROM public_sections WHERE id = ?`
      ).bind(sectionId)
      const { results } = await checkStmt.all<{ section_key: string; category: string }>()
      const target = results?.[0]
      if (target && (protectedKeys.includes(target.section_key) || target.category !== 'Custom')) {
        return new Response(
          JSON.stringify({ success: false, error: 'Forbidden: Core website sections cannot be deleted' }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        )
      }

      await env.DB.prepare(`DELETE FROM public_sections WHERE id = ?`).bind(sectionId).run()
    }

    return new Response(JSON.stringify({ success: true, message: 'Custom section deleted from D1' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
