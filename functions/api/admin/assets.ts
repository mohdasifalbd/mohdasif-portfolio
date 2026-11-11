// Cloudflare Pages Function: /api/admin/assets
// Protected endpoint for Asset Management verified via Cloudflare Access

import { verifyCloudflareAccess, type AccessEnv } from './_accessAuth'

interface Env extends AccessEnv {
  DB?: D1Database
}

interface AssetRow {
  id: string
  file_name: string
  file_size: number
  mime_type: string
  r2_url: string
  uploaded_at: string
  uploaded_by: string
}

// GET: Retrieve all assets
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
        `SELECT id, file_name, file_size, mime_type, r2_url, uploaded_at, uploaded_by
         FROM cms_assets
         ORDER BY uploaded_at DESC`
      )
      const { results } = await stmt.all<AssetRow>()
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            assets: (results || []).map((r) => ({
              id: r.id,
              fileName: r.file_name,
              fileSize: r.file_size,
              mimeType: r.mime_type,
              url: r.r2_url,
              uploadedAt: r.uploaded_at,
              uploadedBy: r.uploaded_by,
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

// POST: Save asset metadata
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
      fileName: string
      fileSize: number
      mimeType: string
      url: string
    }

    if (!body.fileName || !body.url) {
      return new Response(JSON.stringify({ success: false, error: 'fileName and url are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const id = `asset-${Date.now()}`
    if (env.DB) {
      await env.DB.prepare(
        `INSERT INTO cms_assets (id, file_name, file_size, mime_type, r2_url, uploaded_at, uploaded_by)
         VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?)`
      ).bind(
        id,
        body.fileName,
        body.fileSize || 0,
        body.mimeType || 'application/octet-stream',
        body.url,
        auth.user
      ).run()
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          id,
          fileName: body.fileName,
          url: body.url,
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
