// Cloudflare Pages Function Helper: Cloudflare Access Zero Trust Server-Side JWT Verification
// Validates RS256 signature against Cloudflare Access JWKS, issuer, audience, expiry, and email identity.

export interface AccessAuthResult {
  authorized: boolean
  status: number
  error?: string
  email?: string
  name?: string
  role?: string
  user?: string
  jwtPayload?: Record<string, unknown>
}

export interface AccessEnv {
  DB?: D1Database
  CF_ACCESS_TEAM_DOMAIN?: string
  CF_ACCESS_AUD?: string
  ADMIN_ALLOWED_EMAILS?: string
  // Test key support for automated verification suites
  TEST_ACCESS_PUBLIC_JWK?: string
}

interface JWKKey {
  kty: string
  kid: string
  alg: string
  use?: string
  n: string
  e: string
}

interface JWKSet {
  keys: JWKKey[]
}

// In-memory key cache to prevent fetching JWKS on every request
const keyCache = new Map<string, { key: CryptoKey; cachedAt: number }>()
const KEY_CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  while (base64.length % 4) {
    base64 += '='
  }
  return atob(base64)
}

function base64UrlToUint8Array(str: string): Uint8Array {
  const binary = base64UrlDecode(str)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

// Extract token from Header (Cf-Access-Jwt-Assertion), Cookie (CF_Authorization), or Authorization Bearer
export function extractAccessToken(request: Request): string | null {
  // 1. Primary Cloudflare Access Header
  const headerToken = request.headers.get('Cf-Access-Jwt-Assertion')
  if (headerToken && headerToken.trim()) {
    return headerToken.trim()
  }

  // 2. Cloudflare Access Cookie
  const cookieHeader = request.headers.get('Cookie') || ''
  const cookies = cookieHeader.split(';').map((c) => c.trim())
  for (const cookie of cookies) {
    if (cookie.startsWith('CF_Authorization=')) {
      const val = cookie.substring('CF_Authorization='.length).trim()
      if (val) return val
    }
  }

  // 3. Fallback Authorization Bearer header
  const authHeader = request.headers.get('Authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const val = authHeader.substring(7).trim()
    if (val && val.split('.').length === 3) {
      return val
    }
  }

  return null
}

// Fetch and import the public key for a given kid from Cloudflare Access JWKS
async function getPublicKey(teamDomain: string, kid: string, testJwkJson?: string): Promise<CryptoKey | null> {
  const cacheKey = `${teamDomain}:${kid}`
  const cached = keyCache.get(cacheKey)
  if (cached && Date.now() - cached.cachedAt < KEY_CACHE_TTL_MS) {
    return cached.key
  }

  // If a test JWK is provided (for local Vitest automated suites)
  if (testJwkJson) {
    try {
      const testJwk = JSON.parse(testJwkJson) as JWKKey
      if (testJwk.kid === kid || !kid) {
        const cryptoKey = await crypto.subtle.importKey(
          'jwk',
          testJwk,
          { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
          false,
          ['verify']
        )
        keyCache.set(cacheKey, { key: cryptoKey, cachedAt: Date.now() })
        return cryptoKey
      }
    } catch {
      // Ignore test key parsing failure
    }
  }

  const cleanDomain = teamDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const certsUrl = `https://${cleanDomain}.cloudflareaccess.com/cdn-cgi/access/certs`

  try {
    const res = await fetch(certsUrl)
    if (!res.ok) {
      return null
    }
    const jwks = (await res.json()) as JWKSet
    const targetKey = jwks.keys.find((k) => k.kid === kid)
    if (!targetKey) {
      return null
    }

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      targetKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    )

    keyCache.set(cacheKey, { key: cryptoKey, cachedAt: Date.now() })
    return cryptoKey
  } catch {
    return null
  }
}

/**
 * Server-side verification of Cloudflare Access JWT.
 * Enforces cryptographic RS256 signature, expiry, audience, issuer, and approved email whitelist.
 */
export async function verifyCloudflareAccess(
  request: Request,
  env: AccessEnv
): Promise<AccessAuthResult> {
  const token = extractAccessToken(request)
  if (!token) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Cloudflare Access JWT assertion missing',
    }
  }

  const parts = token.split('.')
  if (parts.length !== 3) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Malformed JWT assertion',
    }
  }

  const [headerB64, payloadB64, sigB64] = parts

  // 1. Decode Header
  let header: { alg?: string; kid?: string; typ?: string }
  try {
    header = JSON.parse(base64UrlDecode(headerB64))
  } catch {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Invalid JWT header encoding',
    }
  }

  if (header.alg !== 'RS256') {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Unsupported signature algorithm; RS256 required',
    }
  }

  // 2. Decode Payload
  let payload: {
    iss?: string
    sub?: string
    aud?: string | string[]
    exp?: number
    nbf?: number
    iat?: number
    email?: string
    identity?: { email?: string }
    name?: string
    type?: string
  }
  try {
    payload = JSON.parse(base64UrlDecode(payloadB64))
  } catch {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Invalid JWT payload encoding',
    }
  }

  // 3. Verify Expiration, Not-Before, and Issued-At
  const now = Math.floor(Date.now() / 1000)
  if (typeof payload.exp !== 'number' || payload.exp <= now) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Cloudflare Access assertion has expired',
    }
  }

  if (typeof payload.nbf === 'number' && payload.nbf > now) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Cloudflare Access assertion not yet valid',
    }
  }

  if (typeof payload.iat === 'number' && payload.iat > now + 60) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Cloudflare Access assertion issued in the future',
    }
  }

  // 4. Verify Issuer against configured team domain
  const cleanTeamDomain = (env.CF_ACCESS_TEAM_DOMAIN || 'long-violet-b58c')
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')
  const expectedIssuer = cleanTeamDomain.includes('.')
    ? `https://${cleanTeamDomain}`
    : `https://${cleanTeamDomain}.cloudflareaccess.com`

  if (!payload.iss || (payload.iss !== expectedIssuer && payload.iss !== `${expectedIssuer}/`)) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Invalid assertion issuer',
    }
  }

  // 5. Verify Audience (supports single or comma-separated AUDs, matching Production or Staging)
  const PRODUCTION_AUD = 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969'
  const STAGING_AUD = '6fc1069352a1e76e722d6b256d1a1dc4cf25830ff7abbe4017155e3f99ed976c'
  const configuredAud = env.CF_ACCESS_AUD || `${PRODUCTION_AUD}, ${STAGING_AUD}`
  if (configuredAud) {
    const allowedAuds = configuredAud.split(',').map((a) => a.trim()).filter(Boolean)
    const tokenAuds = Array.isArray(payload.aud) ? payload.aud : (payload.aud ? [payload.aud] : [])
    const hasAudienceMatch = tokenAuds.some((a) => allowedAuds.includes(a as string))
    if (!hasAudienceMatch) {
      return {
        authorized: false,
        status: 401,
        error: 'Unauthorized: Access audience (AUD) mismatch',
      }
    }
  }

  // 6. Verify RS256 Cryptographic Signature
  if (!header.kid) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Missing key ID (kid) in assertion header',
    }
  }

  const publicKey = await getPublicKey(cleanTeamDomain, header.kid, env.TEST_ACCESS_PUBLIC_JWK)
  if (!publicKey) {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Unable to retrieve Cloudflare Access signing public key',
    }
  }

  try {
    const signedData = new TextEncoder().encode(`${headerB64}.${payloadB64}`)
    const signature = base64UrlToUint8Array(sigB64)
    const isValidSignature = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      publicKey,
      signature,
      signedData
    )

    if (!isValidSignature) {
      return {
        authorized: false,
        status: 401,
        error: 'Unauthorized: Cloudflare Access signature verification failed',
      }
    }
  } catch {
    return {
      authorized: false,
      status: 401,
      error: 'Unauthorized: Error verifying assertion signature',
    }
  }

  // 7. Identity Authorization Check: Approved Administrator Email
  const identityEmail = (payload.email || payload.identity?.email || '').trim().toLowerCase()
  const allowedEmailsList = (env.ADMIN_ALLOWED_EMAILS || 'mohdasifalbd@gmail.com')
    .toLowerCase()
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean)

  if (!identityEmail || !allowedEmailsList.includes(identityEmail)) {
    return {
      authorized: false,
      status: 403,
      error: `Forbidden: Identity '${identityEmail || 'anonymous'}' is not authorized for administration`,
      email: identityEmail,
    }
  }

  // Successfully Authenticated & Authorized Super Administrator
  return {
    authorized: true,
    status: 200,
    email: identityEmail,
    name: payload.name || 'Mohd Asif',
    role: 'Super Administrator',
    user: 'Mohd Asif (Administrator)',
    jwtPayload: payload,
  }
}
