// Cloudflare Pages Function: /api/admin/content
// Protected endpoint for CMS full content editing, revision publishing, and rollback

import { verifyCloudflareAccess, type AccessEnv } from './_accessAuth'

interface Env extends AccessEnv {
  DB?: D1Database
}

interface RevisionRow {
  id: string
  version: number
  published_at: string
  published_by: string
  change_summary: string
  content_snapshot: string
}

// GET: Retrieve latest published content or revisions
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
        `SELECT id, version, published_at, published_by, change_summary, content_snapshot
         FROM cms_revisions
         ORDER BY version DESC LIMIT 20`
      )
      const { results } = await stmt.all<RevisionRow>()
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            revisions: (results || []).map((r) => ({
              id: r.id,
              version: r.version,
              publishedAt: r.published_at,
              publishedBy: r.published_by,
              changeSummary: r.change_summary,
              snapshot: JSON.parse(r.content_snapshot || '{}'),
            })),
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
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

// POST: Publish a new revision or rollback to a revision
export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Enforce Super Administrator role
  if (auth.role !== 'Super Administrator') {
    return new Response(
      JSON.stringify({ success: false, error: 'Forbidden: Super Administrator required' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    )
  }

  try {
    const body = (await request.json()) as {
      action: 'publish' | 'rollback'
      changeSummary?: string
      snapshot?: Record<string, unknown>
      targetRevisionId?: string
    }

    if (body.action === 'publish' && body.snapshot) {
      const id = `rev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
      if (env.DB) {
        const countStmt = env.DB.prepare(`SELECT MAX(version) as max_v FROM cms_revisions`)
        const { results } = await countStmt.all<{ max_v: number | null }>()
        const nextVersion = ((results?.[0]?.max_v) || 0) + 1

        const insertStmt = env.DB.prepare(
          `INSERT INTO cms_revisions (id, version, published_at, published_by, change_summary, content_snapshot)
           VALUES (?, ?, CURRENT_TIMESTAMP, ?, ?, ?)`
        ).bind(
          id,
          nextVersion,
          auth.user,
          body.changeSummary || `Revision v${nextVersion} published`,
          JSON.stringify(body.snapshot)
        )
        await insertStmt.run()

        return new Response(
          JSON.stringify({
            success: true,
            data: { id, version: nextVersion, changeSummary: body.changeSummary },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        )
      }

      return new Response(JSON.stringify({ success: true, message: 'Published' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (body.action === 'rollback' && body.targetRevisionId) {
      if (env.DB) {
        const findStmt = env.DB.prepare(
          `SELECT content_snapshot, version FROM cms_revisions WHERE id = ?`
        ).bind(body.targetRevisionId)
        const { results } = await findStmt.all<{ content_snapshot: string; version: number }>()
        const target = results?.[0]
        if (!target) {
          return new Response(JSON.stringify({ success: false, error: 'Target revision not found' }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          })
        }

        const id = `rev-rollback-${Date.now()}`
        const countStmt = env.DB.prepare(`SELECT MAX(version) as max_v FROM cms_revisions`)
        const countRes = await countStmt.all<{ max_v: number | null }>()
        const nextVersion = ((countRes.results?.[0]?.max_v) || 0) + 1

        await env.DB.prepare(
          `INSERT INTO cms_revisions (id, version, published_at, published_by, change_summary, content_snapshot)
           VALUES (?, ?, CURRENT_TIMESTAMP, ?, ?, ?)`
        ).bind(
          id,
          nextVersion,
          auth.user,
          `Rollback to Revision v${target.version}`,
          target.content_snapshot
        ).run()

        return new Response(
          JSON.stringify({
            success: true,
            message: `Rolled back to v${target.version}`,
            data: { version: nextVersion, snapshot: JSON.parse(target.content_snapshot) },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }

      return new Response(JSON.stringify({ success: true, message: 'Rollback complete' }), {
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
