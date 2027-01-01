import { NextResponse } from 'next/server'
import { OAUTH_CORS_HEADERS, OAUTH_ORIGIN } from '@/lib/mcp-oauth'

export const runtime = 'edge'

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: OAUTH_CORS_HEADERS })
}

export async function GET() {
  return NextResponse.json(
    {
      issuer: OAUTH_ORIGIN,
      authorization_endpoint: `${OAUTH_ORIGIN}/oauth/authorize`,
      token_endpoint: `${OAUTH_ORIGIN}/api/oauth/token`,
      registration_endpoint: `${OAUTH_ORIGIN}/api/oauth/register`,
      response_types_supported: ['code'],
      response_modes_supported: ['query'],
      grant_types_supported: ['authorization_code'],
      token_endpoint_auth_methods_supported: ['none'],
      code_challenge_methods_supported: ['S256'],
      scopes_supported: ['read', 'write'],
    },
    { status: 200, headers: OAUTH_CORS_HEADERS },
  )
}
