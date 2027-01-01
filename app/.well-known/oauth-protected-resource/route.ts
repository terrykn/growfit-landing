import { NextResponse } from 'next/server'
import { MCP_RESOURCE_URL, OAUTH_CORS_HEADERS, OAUTH_ORIGIN } from '@/lib/mcp-oauth'

export const runtime = 'edge'

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: OAUTH_CORS_HEADERS })
}

export async function GET() {
  return NextResponse.json(
    {
      resource: MCP_RESOURCE_URL,
      authorization_servers: [OAUTH_ORIGIN],
      bearer_methods_supported: ['header'],
      scopes_supported: ['read', 'write'],
    },
    { status: 200, headers: OAUTH_CORS_HEADERS },
  )
}
