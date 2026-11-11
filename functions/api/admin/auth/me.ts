// Cloudflare Pages Function: GET /api/admin/auth/me
// Server-side session verification endpoint for Cloudflare Access Zero Trust

import { verifyCloudflareAccess, type AccessEnv } from '../_accessAuth'

export const onRequestGet: PagesFunction<AccessEnv> = async (context) => {
  const { request, env } = context
  const auth = await verifyCloudflareAccess(request, env)

  if (!auth.authorized) {
    return new Response(
      JSON.stringify({
        success: false,
        authenticated: false,
        error: auth.error || 'Unauthorized: Cloudflare Access authentication required',
      }),
      {
        status: auth.status || 401,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }

  return new Response(
    JSON.stringify({
      success: true,
      authenticated: true,
      user: {
        id: 'usr-admin-01',
        username: 'admin',
        email: auth.email,
        displayName: 'Mohd Asif (Administrator)',
        role: auth.role || 'Super Administrator',
        authProvider: 'Cloudflare Access Zero Trust',
      },
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  )
}
