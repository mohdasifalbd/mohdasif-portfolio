// Cloudflare Pages Function: /api/admin/navigation
// Protected endpoint for Public Navigation Visibility Management verified via Cloudflare Access

import { verifyCloudflareAccess, type AccessEnv } from './_accessAuth'

interface Env extends AccessEnv {
  DB?: D1Database
}

interface NavRow {
  id: string
  nav_key: string
  label: string
  path: string
  description: string
  display_order: number
  is_enabled: number
  publication_status: string
  updated_at: string
}

// GET: Retrieve all navigation items for administration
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
      const stmt = env.DB.prepare(
        `SELECT id, nav_key, label, path, description, display_order, is_enabled, publication_status, updated_at
         FROM public_nav_items
         ORDER BY display_order ASC`
      )
      const { results } = await stmt.all<NavRow>()
      const items = (results || []).map((r) => ({
        id: r.id,
        key: r.nav_key,
        label: r.label,
        path: r.path,
        description: r.description,
        displayOrder: r.display_order,
        isEnabled: r.is_enabled === 1,
        publicationStatus: r.publication_status,
        updatedAt: r.updated_at,
      }))

      return new Response(JSON.stringify({ success: true, data: { items } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ success: true, message: 'D1 not bound' }), {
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

// PUT: Toggle visibility or reorder navigation items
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
      action: 'toggle' | 'reorder'
      navKey?: string
      isEnabled?: boolean
      orderedIds?: string[]
    }

    if (body.action === 'toggle' && body.navKey !== undefined) {
      // Invariant: Home navigation tab cannot be disabled
      if (body.navKey === 'home' && !body.isEnabled) {
        return new Response(
          JSON.stringify({ success: false, error: 'Home navigation tab cannot be disabled' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        )
      }

      if (env.DB) {
        await env.DB.prepare(
          `UPDATE public_nav_items
           SET is_enabled = ?,
               publication_status = ?,
               updated_at = CURRENT_TIMESTAMP
           WHERE nav_key = ?`
        ).bind(body.isEnabled ? 1 : 0, body.isEnabled ? 'published' : 'unpublished', body.navKey).run()
      }

      return new Response(JSON.stringify({ success: true, message: `Navigation ${body.navKey} updated` }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (body.action === 'reorder' && Array.isArray(body.orderedIds)) {
      if (env.DB) {
        for (let i = 0; i < body.orderedIds.length; i++) {
          await env.DB.prepare(
            `UPDATE public_nav_items SET display_order = ? WHERE id = ? OR nav_key = ?`
          ).bind(i + 1, body.orderedIds[i], body.orderedIds[i]).run()
        }
      }

      return new Response(JSON.stringify({ success: true, message: 'Navigation reordered' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ success: false, error: 'Invalid parameters' }), {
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
