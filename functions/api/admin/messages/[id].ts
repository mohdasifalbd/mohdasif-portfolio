// Cloudflare Pages Function: /api/admin/messages/[id]
// Protected Admin API endpoint for individual message details, status updates, and deletion

import { verifyCloudflareAccess, type AccessEnv } from '../_accessAuth'

interface Env extends AccessEnv {
  DB?: D1Database
}

interface MessageRow {
  id: string
  full_name: string
  email: string
  organization: string | null
  subject: string
  message: string
  status: string
  is_read: number
  created_at: string
  updated_at: string
}

// GET: Retrieve single message details
export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context

  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const messageId = params.id as string
  if (!messageId) {
    return new Response(JSON.stringify({ success: false, error: 'Message ID is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    if (env.DB) {
      const row = await env.DB.prepare(
        `SELECT id, full_name, email, organization, subject, message, status, is_read, created_at, updated_at
         FROM recruiter_messages WHERE id = ? LIMIT 1`
      )
        .bind(messageId)
        .first<MessageRow>()

      if (!row) {
        return new Response(JSON.stringify({ success: false, error: 'Message not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      // Read-only retrieval: do NOT mutate message status or is_read during GET
      const message = {
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        organization: row.organization || undefined,
        subject: row.subject,
        message: row.message,
        status: row.status as 'New' | 'Read' | 'Archived',
        isRead: Boolean(row.is_read),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }

      return new Response(JSON.stringify({ success: true, data: message }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(
      JSON.stringify({ success: false, error: 'D1 database binding not present' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error'
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to retrieve message.', details: errorMsg }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// PATCH: Update message status ('New' | 'Read' | 'Archived') or is_read
export const onRequestPatch: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context

  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const messageId = params.id as string
  if (!messageId) {
    return new Response(JSON.stringify({ success: false, error: 'Message ID is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const body: { status?: 'New' | 'Read' | 'Archived'; isRead?: boolean } = await request.json().catch(() => ({}))

    const validStatuses = ['New', 'Read', 'Archived']
    if (body.status && !validStatuses.includes(body.status)) {
      return new Response(
        JSON.stringify({ success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (env.DB) {
      // Verify existence
      const existing = await env.DB.prepare('SELECT id FROM recruiter_messages WHERE id = ? LIMIT 1')
        .bind(messageId)
        .first()

      if (!existing) {
        return new Response(JSON.stringify({ success: false, error: 'Message not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      let updates: string[] = ["updated_at = datetime('now')"]
      let queryParams: (string | number)[] = []

      if (body.status) {
        updates.push('status = ?')
        queryParams.push(body.status)
        if (body.status === 'Read' || body.status === 'Archived') {
          updates.push('is_read = 1')
        } else if (body.status === 'New') {
          updates.push('is_read = 0')
        }
      }

      if (typeof body.isRead === 'boolean' && !body.status) {
        updates.push('is_read = ?')
        queryParams.push(body.isRead ? 1 : 0)
        if (body.isRead) {
          updates.push("status = CASE WHEN status = 'New' THEN 'Read' ELSE status END")
        } else {
          updates.push("status = 'New'")
        }
      }

      queryParams.push(messageId)
      await env.DB.prepare(`UPDATE recruiter_messages SET ${updates.join(', ')} WHERE id = ?`)
        .bind(...queryParams)
        .run()

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Message status updated successfully',
          id: messageId,
          status: body.status,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Updated locally (no D1 bound)' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error'
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to update message.', details: errorMsg }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// DELETE: Delete a message permanently
export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context

  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const messageId = params.id as string
  if (!messageId) {
    return new Response(JSON.stringify({ success: false, error: 'Message ID is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    if (env.DB) {
      const res = await env.DB.prepare('DELETE FROM recruiter_messages WHERE id = ?')
        .bind(messageId)
        .run()

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Message deleted successfully',
          id: messageId,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Deleted locally (no D1 bound)' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error'
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to delete message.', details: errorMsg }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
