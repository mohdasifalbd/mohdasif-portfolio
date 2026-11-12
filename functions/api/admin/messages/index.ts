// Cloudflare Pages Function: /api/admin/messages
// Protected Admin API endpoint for listing and filtering recruiter inquiries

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

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context

  // 1. Enforce Cloudflare Access Zero Trust authentication
  const auth = await verifyCloudflareAccess(request, env)
  if (!auth.authorized) {
    return new Response(JSON.stringify({ success: false, error: auth.error }), {
      status: auth.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const url = new URL(request.url)
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10))
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '10', 10)))
    const offset = (page - 1) * limit
    const statusFilter = url.searchParams.get('status') || 'All'
    const query = (url.searchParams.get('q') || '').trim()
    const sortOrder = url.searchParams.get('sort')?.toLowerCase() === 'asc' ? 'ASC' : 'DESC'

    if (env.DB) {
      // 2. Fetch metrics
      const metricsRow = await env.DB.prepare(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_count,
          SUM(CASE WHEN status = 'Read' THEN 1 ELSE 0 END) as read_count,
          SUM(CASE WHEN status = 'Archived' THEN 1 ELSE 0 END) as archived_count
        FROM recruiter_messages`
      ).first<{
        total: number
        new_count: number | null
        read_count: number | null
        archived_count: number | null
      }>()

      const metrics = {
        total: metricsRow?.total || 0,
        new: metricsRow?.new_count || 0,
        read: metricsRow?.read_count || 0,
        archived: metricsRow?.archived_count || 0,
      }

      // 3. Build dynamic query for filtered list
      let whereClauses: string[] = []
      let params: (string | number)[] = []

      if (statusFilter !== 'All') {
        whereClauses.push('status = ?')
        params.push(statusFilter)
      }

      if (query) {
        whereClauses.push(
          '(full_name LIKE ? OR email LIKE ? OR organization LIKE ? OR subject LIKE ? OR message LIKE ?)'
        )
        const wildcard = `%${query}%`
        params.push(wildcard, wildcard, wildcard, wildcard, wildcard)
      }

      const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : ''

      // Total matching records for pagination
      const countStmt = env.DB.prepare(`SELECT COUNT(*) as filteredTotal FROM recruiter_messages ${whereSql}`)
      const countRes = await (params.length > 0 ? countStmt.bind(...params) : countStmt).first<{
        filteredTotal: number
      }>()
      const filteredTotal = countRes?.filteredTotal || 0

      // Fetch paginated messages
      const listSql = `
        SELECT id, full_name, email, organization, subject, message, status, is_read, created_at, updated_at
        FROM recruiter_messages
        ${whereSql}
        ORDER BY created_at ${sortOrder}
        LIMIT ? OFFSET ?
      `
      const listParams = [...params, limit, offset]
      const { results } = await env.DB.prepare(listSql).bind(...listParams).all<MessageRow>()

      const messages = (results || []).map((row) => ({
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
      }))

      return new Response(
        JSON.stringify({
          success: true,
          data: {
            messages,
            metrics,
            pagination: {
              page,
              limit,
              total: filteredTotal,
              totalPages: Math.ceil(filteredTotal / limit) || 1,
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // In-memory response when D1 is not bound (development fallback)
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          messages: [],
          metrics: { total: 0, new: 0, read: 0, archived: 0 },
          pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
          notice: 'D1 database binding not present in local worker context',
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error'
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to retrieve messages.', details: errorMsg }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
