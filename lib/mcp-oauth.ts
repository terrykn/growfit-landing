export const OAUTH_ORIGIN = 'https://getgrowfit.vercel.app'
export const MCP_RESOURCE_URL = `${OAUTH_ORIGIN}/mcp`

export const OAUTH_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept',
  'Access-Control-Max-Age': '86400',
}

export function randomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function sha256Base64Url(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  let binary = ''
  for (const b of new Uint8Array(digest)) {
    binary += String.fromCharCode(b)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !anonKey || !serviceKey) {
    throw new Error('Supabase OAuth environment variables are not configured')
  }
  return { url, anonKey, serviceKey }
}

export async function supabaseAdminRest(path: string, init: RequestInit = {}): Promise<Response> {
  const { url, serviceKey } = getSupabaseConfig()
  const headers = new Headers(init.headers)
  headers.set('apikey', serviceKey)
  headers.set('Authorization', `Bearer ${serviceKey}`)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return fetch(`${url}/rest/v1/${path}`, { ...init, headers })
}

export async function supabaseGetUser(
  accessToken: string,
): Promise<{ id: string; email: string | null } | null> {
  const { url, anonKey } = getSupabaseConfig()
  const res = await fetch(`${url}/auth/v1/user`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  })
  if (!res.ok) return null
  const data = (await res.json().catch(() => null)) as { id?: string; email?: string | null } | null
  if (!data?.id) return null
  return { id: data.id, email: data.email ?? null }
}

export async function isSupabaseUserPro(userId: string): Promise<boolean> {
  const res = await supabaseAdminRest('rpc/is_user_pro', {
    method: 'POST',
    body: JSON.stringify({ p_user_id: userId }),
  })
  if (!res.ok) return false
  const val = await res.json().catch(() => false)
  return val === true
}
