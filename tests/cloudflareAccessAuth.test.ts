import { describe, it, expect, beforeAll } from 'vitest'
import {
  verifyCloudflareAccess,
  extractAccessToken,
  type AccessEnv,
} from '../functions/api/admin/_accessAuth'
import { onRequestGet as handleMeGet } from '../functions/api/admin/auth/me'
import { onRequestGet as handlePublicMgmtGet, onRequestPost as handlePublicMgmtPost } from '../functions/api/admin/public-management/index'
import { onRequestPost as handlePublishPost } from '../functions/api/admin/public-management/publish'
import { onRequestPost as handleUnpublishPost } from '../functions/api/admin/public-management/unpublish'
import { onRequestGet as handleNavGet } from '../functions/api/admin/navigation'
import { onRequestGet as handleContentGet } from '../functions/api/admin/content'
import { onRequestGet as handleAssetsGet } from '../functions/api/admin/assets'
import { onRequestGet as handleMessagesGet } from '../functions/api/admin/messages/index'
import {
  onRequestGet as handleMessageDetailGet,
  onRequestPatch as handleMessageDetailPatch,
  onRequestDelete as handleMessageDetailDelete,
} from '../functions/api/admin/messages/[id]'

// Helper functions to generate RS256 test keypair and signed JWTs
let testPublicJwk: any
let testPrivateKey: CryptoKey
const TEST_KID = 'test-cf-access-key-01'

function base64UrlEncode(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function base64UrlEncodeUint8(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function signTestJwt(payload: Record<string, unknown>, key: CryptoKey, kid: string): Promise<string> {
  const header = { alg: 'RS256', kid, typ: 'JWT' }
  const headerB64 = base64UrlEncode(JSON.stringify(header))
  const payloadB64 = base64UrlEncode(JSON.stringify(payload))
  const data = new TextEncoder().encode(`${headerB64}.${payloadB64}`)
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, data)
  const sigB64 = base64UrlEncodeUint8(new Uint8Array(signature))
  return `${headerB64}.${payloadB64}.${sigB64}`
}

describe('Cloudflare Access Zero Trust Server-Side Authentication Suite', () => {
  let testEnv: AccessEnv

  beforeAll(async () => {
    // Generate RSA 2048 keypair using WebCrypto for test verification
    const keyPair = await crypto.subtle.generateKey(
      {
        name: 'RSASSA-PKCS1-v1_5',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['sign', 'verify']
    )

    testPrivateKey = keyPair.privateKey
    testPublicJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey)
    testPublicJwk.kid = TEST_KID
    testPublicJwk.alg = 'RS256'

    testEnv = {
      CF_ACCESS_TEAM_DOMAIN: 'long-violet-b58c',
      CF_ACCESS_AUD: 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969',
      ADMIN_ALLOWED_EMAILS: 'mohdasifalbd@gmail.com',
      TEST_ACCESS_PUBLIC_JWK: JSON.stringify(testPublicJwk),
    }
  })

  // 1. Token Extraction Tests
  it('extracts Cloudflare Access token from Cf-Access-Jwt-Assertion header', () => {
    const req = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': 'test.header.token' },
    })
    expect(extractAccessToken(req)).toBe('test.header.token')
  })

  it('extracts Cloudflare Access token from CF_Authorization cookie', () => {
    const req = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { Cookie: 'some_cookie=1; CF_Authorization=test.cookie.token; other=2' },
    })
    expect(extractAccessToken(req)).toBe('test.cookie.token')
  })

  it('extracts Cloudflare Access token from Authorization Bearer header', () => {
    const req = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { Authorization: 'Bearer test.bearer.token' },
    })
    expect(extractAccessToken(req)).toBe('test.bearer.token')
  })

  it('returns null when no Cloudflare Access token is present', () => {
    const req = new Request('https://mohdasif.co.in/api/admin/auth/me')
    expect(extractAccessToken(req)).toBeNull()
  })

  // 2. Cryptographic Verification & Approved Identity
  it('authorizes approved administrator identity with valid RS256 signature', async () => {
    const now = Math.floor(Date.now() / 1000)
    const validJwt = await signTestJwt(
      {
        iss: 'https://long-violet-b58c.cloudflareaccess.com',
        aud: 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969',
        sub: 'usr-admin-01',
        email: 'Mohdasifalbd@gmail.com',
        name: 'Mohd Asif (Administrator)',
        exp: now + 3600,
        iat: now,
      },
      testPrivateKey,
      TEST_KID
    )

    const req = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': validJwt },
    })

    const result = await verifyCloudflareAccess(req, testEnv)
    expect(result.authorized).toBe(true)
    expect(result.status).toBe(200)
    expect(result.email).toBe('mohdasifalbd@gmail.com')
    expect(result.role).toBe('Super Administrator')
  })

  // 3. Unauthorized Identity Rejection
  it('strictly rejects unapproved identity (403 Forbidden) even with valid signature', async () => {
    const now = Math.floor(Date.now() / 1000)
    const unauthorizedJwt = await signTestJwt(
      {
        iss: 'https://long-violet-b58c.cloudflareaccess.com',
        aud: 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969',
        sub: 'usr-unauthorized-02',
        email: 'attacker@unauthorized-domain.com',
        name: 'Unauthorized User',
        exp: now + 3600,
        iat: now,
      },
      testPrivateKey,
      TEST_KID
    )

    const req = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': unauthorizedJwt },
    })

    const result = await verifyCloudflareAccess(req, testEnv)
    expect(result.authorized).toBe(false)
    expect(result.status).toBe(403)
    expect(result.error).toContain('is not authorized for administration')
  })

  // 4. Expired Token Rejection
  it('strictly rejects expired Cloudflare Access assertions (401 Unauthorized)', async () => {
    const now = Math.floor(Date.now() / 1000)
    const expiredJwt = await signTestJwt(
      {
        iss: 'https://long-violet-b58c.cloudflareaccess.com',
        aud: 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969',
        sub: 'usr-admin-01',
        email: 'Mohdasifalbd@gmail.com',
        exp: now - 60, // Expired 1 minute ago
        iat: now - 3600,
      },
      testPrivateKey,
      TEST_KID
    )

    const req = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': expiredJwt },
    })

    const result = await verifyCloudflareAccess(req, testEnv)
    expect(result.authorized).toBe(false)
    expect(result.status).toBe(401)
    expect(result.error).toContain('assertion has expired')
  })

  // 5. Tampered Signature Rejection
  it('strictly rejects tampered JWT assertions (401 Unauthorized)', async () => {
    const now = Math.floor(Date.now() / 1000)
    const validJwt = await signTestJwt(
      {
        iss: 'https://long-violet-b58c.cloudflareaccess.com',
        aud: 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969',
        email: 'Mohdasifalbd@gmail.com',
        exp: now + 3600,
      },
      testPrivateKey,
      TEST_KID
    )

    // Tamper with payload
    const parts = validJwt.split('.')
    const tamperedPayload = base64UrlEncode(
      JSON.stringify({
        iss: 'https://long-violet-b58c.cloudflareaccess.com',
        aud: 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969',
        email: 'hacked@domain.com',
        exp: now + 3600,
        iat: now,
      })
    )
    const tamperedJwt = `${parts[0]}.${tamperedPayload}.${parts[2]}`

    const req = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': tamperedJwt },
    })

    const result = await verifyCloudflareAccess(req, testEnv)
    expect(result.authorized).toBe(false)
    expect(result.status).toBe(401)
    expect(result.error).toContain('signature verification failed')
  })

  // 6. Issuer & Audience Strict Validation
  it('strictly rejects tokens with untrusted or mismatched issuer (401 Unauthorized)', async () => {
    const now = Math.floor(Date.now() / 1000)
    const attackerIssuerJwt = await signTestJwt(
      {
        iss: 'https://attacker-team.cloudflareaccess.com',
        email: 'Mohdasifalbd@gmail.com',
        exp: now + 3600,
        iat: now,
      },
      testPrivateKey,
      TEST_KID
    )

    const req = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': attackerIssuerJwt },
    })

    const result = await verifyCloudflareAccess(req, testEnv)
    expect(result.authorized).toBe(false)
    expect(result.status).toBe(401)
    expect(result.error).toContain('Invalid assertion issuer')
  })

  it('strictly enforces environment-specific audience (AUD) isolation between staging and production', async () => {
    const now = Math.floor(Date.now() / 1000)
    const PROD_AUD = 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969'
    const STAGING_AUD = '6fc1069352a1e76e722d6b256d1a1dc4cf25830ff7abbe4017155e3f99ed976c'

    const prodEnv: AccessEnv = { ...testEnv, CF_ACCESS_AUD: PROD_AUD }
    const stagingEnv: AccessEnv = { ...testEnv, CF_ACCESS_AUD: STAGING_AUD }
    const missingAudEnv: AccessEnv = { ...testEnv, CF_ACCESS_AUD: undefined }

    // Generate Production JWT
    const prodJwt = await signTestJwt(
      {
        iss: 'https://long-violet-b58c.cloudflareaccess.com',
        aud: PROD_AUD,
        email: 'Mohdasifalbd@gmail.com',
        exp: now + 3600,
        iat: now,
      },
      testPrivateKey,
      TEST_KID
    )

    // Generate Staging JWT
    const stagingJwt = await signTestJwt(
      {
        iss: 'https://long-violet-b58c.cloudflareaccess.com',
        aud: STAGING_AUD,
        email: 'Mohdasifalbd@gmail.com',
        exp: now + 3600,
        iat: now,
      },
      testPrivateKey,
      TEST_KID
    )

    // 1. Prod JWT on Production Environment -> SUCCEEDS (200 OK)
    const req1 = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': prodJwt },
    })
    const res1 = await verifyCloudflareAccess(req1, prodEnv)
    expect(res1.authorized).toBe(true)
    expect(res1.status).toBe(200)

    // 2. Cross-Environment Check: Staging JWT on Production Environment -> FAILS CLOSED (401)
    const req2 = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': stagingJwt },
    })
    const res2 = await verifyCloudflareAccess(req2, prodEnv)
    expect(res2.authorized).toBe(false)
    expect(res2.status).toBe(401)
    expect(res2.error).toContain('Access audience (AUD) mismatch')

    // 3. Staging JWT on Staging Environment -> SUCCEEDS (200 OK)
    const req3 = new Request('https://staging.mohdasif-portfolio.pages.dev/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': stagingJwt },
    })
    const res3 = await verifyCloudflareAccess(req3, stagingEnv)
    expect(res3.authorized).toBe(true)
    expect(res3.status).toBe(200)

    // 4. Cross-Environment Check: Prod JWT on Staging Environment -> FAILS CLOSED (401)
    const req4 = new Request('https://staging.mohdasif-portfolio.pages.dev/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': prodJwt },
    })
    const res4 = await verifyCloudflareAccess(req4, stagingEnv)
    expect(res4.authorized).toBe(false)
    expect(res4.status).toBe(401)
    expect(res4.error).toContain('Access audience (AUD) mismatch')

    // 5. Missing CF_ACCESS_AUD configuration -> FAILS CLOSED (401)
    const req5 = new Request('https://mohdasif.co.in/api/admin/auth/me', {
      headers: { 'Cf-Access-Jwt-Assertion': prodJwt },
    })
    const res5 = await verifyCloudflareAccess(req5, missingAudEnv)
    expect(res5.authorized).toBe(false)
    expect(res5.status).toBe(401)
    expect(res5.error).toContain('CF_ACCESS_AUD')
  })

  // 7. Direct Endpoint Authorization Checks (Every Protected Admin Endpoint)
  it('blocks unauthenticated requests to /api/admin/auth/me with HTTP 401', async () => {
    const req = new Request('https://mohdasif.co.in/api/admin/auth/me')
    const res = await handleMeGet({ request: req, env: testEnv } as any)
    expect(res.status).toBe(401)
    const json = (await res.json()) as any
    expect(json.success).toBe(false)
    expect(json.authenticated).toBe(false)
  })

  it('blocks unauthenticated requests to /api/admin/public-management with HTTP 401', async () => {
    const req = new Request('https://mohdasif.co.in/api/admin/public-management')
    const res = await handlePublicMgmtGet({ request: req, env: testEnv } as any)
    expect(res.status).toBe(401)
  })

  it('blocks unauthenticated requests to /api/admin/public-management/publish with HTTP 401', async () => {
    const req = new Request('https://mohdasif.co.in/api/admin/public-management/publish', {
      method: 'POST',
      body: JSON.stringify({ sectionId: 'sec-about' }),
    })
    const res = await handlePublishPost({ request: req, env: testEnv } as any)
    expect(res.status).toBe(401)
  })

  it('blocks unauthenticated requests to /api/admin/public-management/unpublish with HTTP 401', async () => {
    const req = new Request('https://mohdasif.co.in/api/admin/public-management/unpublish', {
      method: 'POST',
      body: JSON.stringify({ sectionId: 'sec-about' }),
    })
    const res = await handleUnpublishPost({ request: req, env: testEnv } as any)
    expect(res.status).toBe(401)
  })

  it('blocks unauthenticated requests to /api/admin/navigation with HTTP 401', async () => {
    const req = new Request('https://mohdasif.co.in/api/admin/navigation')
    const res = await handleNavGet({ request: req, env: testEnv } as any)
    expect(res.status).toBe(401)
  })

  it('blocks unauthenticated requests to /api/admin/content with HTTP 401', async () => {
    const req = new Request('https://mohdasif.co.in/api/admin/content')
    const res = await handleContentGet({ request: req, env: testEnv } as any)
    expect(res.status).toBe(401)
  })

  it('blocks unauthenticated requests to /api/admin/assets with HTTP 401', async () => {
    const req = new Request('https://mohdasif.co.in/api/admin/assets')
    const res = await handleAssetsGet({ request: req, env: testEnv } as any)
    expect(res.status).toBe(401)
  })

  it('blocks unauthenticated requests to /api/admin/messages with HTTP 401', async () => {
    const req = new Request('https://mohdasif.co.in/api/admin/messages')
    const res = await handleMessagesGet({ request: req, env: testEnv } as any)
    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.success).toBe(false)
  })

  it('blocks unauthenticated requests to /api/admin/messages/:id (GET, PATCH, DELETE) with HTTP 401', async () => {
    const reqGet = new Request('https://mohdasif.co.in/api/admin/messages/msg-test-123')
    const resGet = await handleMessageDetailGet({ request: reqGet, env: testEnv, params: { id: 'msg-test-123' } } as any)
    expect(resGet.status).toBe(401)

    const reqPatch = new Request('https://mohdasif.co.in/api/admin/messages/msg-test-123', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Read' }),
    })
    const resPatch = await handleMessageDetailPatch({ request: reqPatch, env: testEnv, params: { id: 'msg-test-123' } } as any)
    expect(resPatch.status).toBe(401)

    const reqDelete = new Request('https://mohdasif.co.in/api/admin/messages/msg-test-123', { method: 'DELETE' })
    const resDelete = await handleMessageDetailDelete({ request: reqDelete, env: testEnv, params: { id: 'msg-test-123' } } as any)
    expect(resDelete.status).toBe(401)
  })

  it('authorizes authenticated administrator to access /api/admin/messages with valid assertion', async () => {
    const now = Math.floor(Date.now() / 1000)
    const validJwt = await signTestJwt(
      {
        iss: 'https://long-violet-b58c.cloudflareaccess.com',
        aud: 'd43148b17f56f44e8515a53314eb888a59a178ceb8f59bee7b9573b60b8ac969',
        sub: 'usr-admin-01',
        email: 'Mohdasifalbd@gmail.com',
        name: 'Mohd Asif',
        exp: now + 3600,
        iat: now,
      },
      testPrivateKey,
      TEST_KID
    )

    const req = new Request('https://mohdasif.co.in/api/admin/messages', {
      headers: {
        'Cf-Access-Jwt-Assertion': validJwt,
      },
    })
    const res = await handleMessagesGet({ request: req, env: testEnv } as any)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.success).toBe(true)
  })
})
