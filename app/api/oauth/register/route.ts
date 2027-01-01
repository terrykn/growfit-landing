import { NextRequest, NextResponse } from 'next/server'
import { OAUTH_CORS_HEADERS, randomHex, supabaseAdminRest } from '@/lib/mcp-oauth'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

function isValidRedirectUri(uri: string): boolean {
  try {
    const parsed = new URL(uri)
    if (parsed.protocol === 'https:') return true
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true
    }
    return false
  } catch {
    return false
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: OAUTH_CORS_HEADERS })
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as {
    client_name?: string
    redirect_uris?: unknown
  } | null

  const rawUris = Array.isArray(body?.redirect_uris) ? body!.redirect_uris : []
  const redirectUris = rawUris
    .filter((u): u is string => typeof u === 'string' && isValidRedirectUri(u))
    .slice(0, 10)

  if (redirectUris.length === 0) {
    return NextResponse.json(
      { error: 'invalid_redirect_uri', error_description: 'At least one valid HTTPS redirect_uri is required.' },
      { status: 400, headers: OAUTH_CORS_HEADERS },
    )
  }

  const clientName =
    typeof body?.client_name === 'string' && body.client_name.trim()
      ? body.client_name.trim().slice(0, 80)
      : 'AI Assistant'
  const clientId = `gf_client_${randomHex(12)}`

  const res = await supabaseAdminRest('mcp_oauth_clients', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      client_id: clientId,
      client_name: clientName,
      redirect_uris: redirectUris,
    }),
  })

  if (!res.ok) {
    return NextResponse.json(
      { error: 'server_error', error_description: 'Could not register OAuth client.' },
      { status: 500, headers: OAUTH_CORS_HEADERS },
    )
  }

  return NextResponse.json(
    {
      client_id: clientId,
      client_name: clientName,
      redirect_uris: redirectUris,
      grant_types: ['authorization_code'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
    },
    { status: 201, headers: OAUTH_CORS_HEADERS },
  )
}
