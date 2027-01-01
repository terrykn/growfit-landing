import { NextRequest, NextResponse } from 'next/server'
import {
  OAUTH_CORS_HEADERS,
  randomHex,
  sha256Base64Url,
  sha256Hex,
  supabaseAdminRest,
} from '@/lib/mcp-oauth'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

function oauthError(error: string, description: string, status = 400) {
  return NextResponse.json(
    { error, error_description: description },
    { status, headers: { ...OAUTH_CORS_HEADERS, 'Cache-Control': 'no-store' } },
  )
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: OAUTH_CORS_HEADERS })
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get('content-type') || ''
  let params: Record<string, string> = {}

  if (contentType.includes('application/x-www-form-urlencoded')) {
    const form = new URLSearchParams(await req.text())
    form.forEach((v, k) => {
      params[k] = v
    })
  } else {
    const json = (await req.json().catch(() => null)) as Record<string, unknown> | null
    if (json && typeof json === 'object') {
      for (const [k, v] of Object.entries(json)) {
        if (typeof v === 'string') params[k] = v
      }
    }
  }

  if (params.grant_type !== 'authorization_code') {
    return oauthError('unsupported_grant_type', 'Only authorization_code grant_type is supported.')
  }

  const code = params.code?.trim()
  const redirectUri = params.redirect_uri?.trim()
  const clientId = params.client_id?.trim()
  const codeVerifier = params.code_verifier?.trim()

  if (!code || !redirectUri || !clientId || !codeVerifier) {
    return oauthError('invalid_request', 'Missing code, redirect_uri, client_id, or code_verifier.')
  }

  const codeHash = await sha256Hex(code)
  const codeRes = await supabaseAdminRest(
    `mcp_oauth_codes?code_hash=eq.${encodeURIComponent(codeHash)}&select=*&limit=1`,
  )
  const codeRows = (await codeRes.json().catch(() => [])) as {
    code_hash: string
    client_id: string
    user_id: string
    redirect_uri: string
    code_challenge: string
    access_level: 'read_only' | 'read_write'
    expires_at: string
    used_at: string | null
  }[]
  const row = codeRows[0]

  if (!row || row.used_at) {
    return oauthError('invalid_grant', 'Authorization code is invalid or already used.')
  }
  if (Date.parse(row.expires_at) < Date.now()) {
    return oauthError('invalid_grant', 'Authorization code has expired.')
  }
  if (row.client_id !== clientId || row.redirect_uri !== redirectUri) {
    return oauthError('invalid_grant', 'Client or redirect_uri mismatch.')
  }

  const computedChallenge = await sha256Base64Url(codeVerifier)
  if (computedChallenge !== row.code_challenge) {
    return oauthError('invalid_grant', 'Invalid PKCE code_verifier.')
  }

  // Mark code as consumed (single-use).
  await supabaseAdminRest(`mcp_oauth_codes?code_hash=eq.${encodeURIComponent(codeHash)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ used_at: new Date().toISOString() }),
  })

  // Fetch client display name so the token appears cleanly in GrowFit Settings -> AI-Agent Connector.
  const clientRes = await supabaseAdminRest(
    `mcp_oauth_clients?client_id=eq.${encodeURIComponent(clientId)}&select=client_name&limit=1`,
  )
  const clients = (await clientRes.json().catch(() => [])) as { client_name?: string }[]
  const clientName = clients[0]?.client_name?.trim() || 'AI Assistant'

  const rawToken = `gf_mcp_${randomHex(24)}`
  const tokenHash = await sha256Hex(rawToken)
  const tokenPrefix = `${rawToken.slice(0, 12)}…`

  const tokenRes = await supabaseAdminRest('mcp_tokens', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      user_id: row.user_id,
      label: clientName,
      token_prefix: tokenPrefix,
      token_hash: tokenHash,
      access_level: row.access_level,
    }),
  })

  if (!tokenRes.ok) {
    return oauthError('server_error', 'Could not mint MCP access token.', 500)
  }

  return NextResponse.json(
    {
      access_token: rawToken,
      token_type: 'Bearer',
      scope: row.access_level === 'read_write' ? 'read write' : 'read',
    },
    {
      status: 200,
      headers: {
        ...OAUTH_CORS_HEADERS,
        'Cache-Control': 'no-store',
        Pragma: 'no-cache',
      },
    },
  )
}
