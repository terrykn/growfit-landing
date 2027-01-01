import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

const DEFAULT_UPSTREAM_URL = 'https://bqzqnslzlmqzyxqslwuo.supabase.co/functions/v1/mcp'

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, Mcp-Session-Id, x-mcp-client-id',
  'Access-Control-Max-Age': '86400',
}

function getUpstreamUrl(): string {
  return process.env.GROWFIT_MCP_UPSTREAM_URL?.trim() || DEFAULT_UPSTREAM_URL
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET() {
  return NextResponse.json(
    {
      name: 'growfit-mcp',
      version: '0.1.0',
      status: 'ok',
      transport: 'streamable-http',
      protocolVersion: '2025-03-26',
      endpoint: 'https://getgrowfit.vercel.app/api/mcp',
    },
    { status: 200, headers: CORS_HEADERS },
  )
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text()

  let parsed: { id?: unknown; method?: string } | null = null
  try {
    parsed = JSON.parse(rawBody) as { id?: unknown; method?: string }
  } catch {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error: invalid JSON' } },
      { status: 400, headers: CORS_HEADERS },
    )
  }

  // Standard MCP Streamable HTTP notifications (e.g. notifications/initialized) expect 202 Accepted.
  if (typeof parsed?.method === 'string' && parsed.method.startsWith('notifications/')) {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS })
  }

  if (parsed?.method === 'ping') {
    return NextResponse.json(
      { jsonrpc: '2.0', id: parsed.id ?? null, result: {} },
      { status: 200, headers: CORS_HEADERS },
    )
  }

  const forwardHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  const auth = req.headers.get('authorization')
  if (auth) forwardHeaders['Authorization'] = auth
  const clientId = req.headers.get('x-mcp-client-id')
  if (clientId) forwardHeaders['x-mcp-client-id'] = clientId

  try {
    const upstream = await fetch(getUpstreamUrl(), {
      method: 'POST',
      headers: forwardHeaders,
      body: rawBody,
    })

    const text = await upstream.text()
    const responseHeaders: Record<string, string> = {
      ...CORS_HEADERS,
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
    }
    if (upstream.status === 401) {
      responseHeaders['WWW-Authenticate'] =
        'Bearer resource_metadata="https://getgrowfit.vercel.app/.well-known/oauth-protected-resource"'
    }
    return new NextResponse(text, {
      status: upstream.status,
      headers: responseHeaders,
    })
  } catch {
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id: parsed?.id ?? null,
        error: { code: -32000, message: 'Upstream GrowFit MCP service unavailable' },
      },
      { status: 502, headers: CORS_HEADERS },
    )
  }
}
