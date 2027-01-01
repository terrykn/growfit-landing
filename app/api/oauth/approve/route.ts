import { NextRequest, NextResponse } from 'next/server'
import {
  isSupabaseUserPro,
  OAUTH_CORS_HEADERS,
  randomHex,
  sha256Hex,
  supabaseAdminRest,
  supabaseGetUser,
} from '@/lib/mcp-oauth'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: OAUTH_CORS_HEADERS })
}

/** Look up registered client info for the consent UI. */
export async function GET(req: NextRequest) {
  const clientId = req.nextUrl.searchParams.get('client_id')?.trim()
  if (!clientId) {
    return NextResponse.json({ error: 'Missing client_id' }, { status: 400 })
  }

  const res = await supabaseAdminRest(
    `mcp_oauth_clients?client_id=eq.${encodeURIComponent(clientId)}&select=client_id,client_name,redirect_uris&limit=1`,
  )
  const rows = (await res.json().catch(() => [])) as {
    client_id: string
    client_name: string
    redirect_uris: string[]
  }[]
  const client = rows[0]
  if (!client) {
    return NextResponse.json({ error: 'Unknown OAuth client' }, { status: 404 })
  }

  return NextResponse.json({
    client_id: client.client_id,
    client_name: client.client_name,
    redirect_uris: client.redirect_uris,
  })
}

/** Issue a short-lived PKCE authorization code after user consent. */
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || ''
  const jwt = authHeader.replace(/^Bearer\s+/i, '').trim()
  if (!jwt) {
    return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  }

  const user = await supabaseGetUser(jwt)
  if (!user) {
    return NextResponse.json({ error: 'Invalid or expired session. Please sign in again.' }, { status: 401 })
  }

  const isPro = await isSupabaseUserPro(user.id)
  if (!isPro) {
    return NextResponse.json(
      { error: 'GrowFit Pro is required to connect AI agents. Upgrade in the GrowFit app and sync first.' },
      { status: 403 },
    )
  }

  const body = (await req.json().catch(() => null)) as {
    client_id?: string
    redirect_uri?: string
    code_challenge?: string
    code_challenge_method?: string
    state?: string
    access_level?: 'read_only' | 'read_write'
  } | null

  const clientId = body?.client_id?.trim() || ''
  const redirectUri = body?.redirect_uri?.trim() || ''
  const codeChallenge = body?.code_challenge?.trim() || ''
  const challengeMethod = (body?.code_challenge_method || 'S256').toUpperCase()
  const accessLevel = body?.access_level === 'read_write' ? 'read_write' : 'read_only'

  if (!clientId || !redirectUri || !codeChallenge || challengeMethod !== 'S256') {
    return NextResponse.json({ error: 'Invalid OAuth request parameters (PKCE S256 required).' }, { status: 400 })
  }

  const clientRes = await supabaseAdminRest(
    `mcp_oauth_clients?client_id=eq.${encodeURIComponent(clientId)}&select=client_id,redirect_uris&limit=1`,
  )
  const clients = (await clientRes.json().catch(() => [])) as {
    client_id: string
    redirect_uris: string[]
  }[]
  const client = clients[0]
  if (!client || !Array.isArray(client.redirect_uris) || !client.redirect_uris.includes(redirectUri)) {
    return NextResponse.json({ error: 'Unregistered client_id or redirect_uri.' }, { status: 400 })
  }

  const rawCode = `gf_code_${randomHex(24)}`
  const codeHash = await sha256Hex(rawCode)
  const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString()

  const insertRes = await supabaseAdminRest('mcp_oauth_codes', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      code_hash: codeHash,
      client_id: clientId,
      user_id: user.id,
      redirect_uri: redirectUri,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      access_level: accessLevel,
      expires_at: expiresAt,
    }),
  })

  if (!insertRes.ok) {
    return NextResponse.json({ error: 'Could not issue authorization code.' }, { status: 500 })
  }

  const target = new URL(redirectUri)
  target.searchParams.set('code', rawCode)
  if (body?.state) target.searchParams.set('state', body.state)

  return NextResponse.json({ redirectUrl: target.toString() })
}
