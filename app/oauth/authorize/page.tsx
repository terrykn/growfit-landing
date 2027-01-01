'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

type OAuthRequestParams = {
  client_id: string
  redirect_uri: string
  code_challenge: string
  code_challenge_method: string
  state: string
  scope: string
}

const OAUTH_PARAMS_KEY = 'growfit_oauth_params'
const SUPABASE_TOKEN_KEY = 'growfit_oauth_sb_token'
const SUPABASE_EMAIL_KEY = 'growfit_oauth_sb_email'

function AuthorizeContent() {
  const sp = useSearchParams()
  const [params, setParams] = useState<OAuthRequestParams | null>(null)
  const [clientName, setClientName] = useState<string>('AI Assistant')
  const [sbToken, setSbToken] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [accessLevel, setAccessLevel] = useState<'read_only' | 'read_write'>('read_only')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [loadingClient, setLoadingClient] = useState(true)

  useEffect(() => {
    const fromQuery: OAuthRequestParams = {
      client_id: sp.get('client_id') || '',
      redirect_uri: sp.get('redirect_uri') || '',
      code_challenge: sp.get('code_challenge') || '',
      code_challenge_method: sp.get('code_challenge_method') || 'S256',
      state: sp.get('state') || '',
      scope: sp.get('scope') || 'read',
    }

    let resolved: OAuthRequestParams | null = null
    if (fromQuery.client_id && fromQuery.redirect_uri && fromQuery.code_challenge) {
      resolved = fromQuery
      sessionStorage.setItem(OAUTH_PARAMS_KEY, JSON.stringify(fromQuery))
    } else {
      const saved = sessionStorage.getItem(OAUTH_PARAMS_KEY)
      if (saved) {
        try {
          resolved = JSON.parse(saved) as OAuthRequestParams
        } catch {
          resolved = null
        }
      }
    }

    setParams(resolved)
    if (resolved?.scope?.includes('write')) {
      setAccessLevel('read_write')
    }

    const tok = sessionStorage.getItem(SUPABASE_TOKEN_KEY)
    const em = sessionStorage.getItem(SUPABASE_EMAIL_KEY)
    if (tok) setSbToken(tok)
    if (em) setEmail(em)

    if (!resolved) {
      setLoadingClient(false)
      return
    }

    fetch(`/api/oauth/approve?client_id=${encodeURIComponent(resolved.client_id)}`)
      .then((r) => r.json())
      .then((data: { client_name?: string; error?: string }) => {
        if (data.client_name) setClientName(data.client_name)
        if (data.error) setError(data.error)
      })
      .catch(() => setError('Could not load connector details.'))
      .finally(() => setLoadingClient(false))
  }, [sp])

  const handleGoogleSignIn = () => {
    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!supaUrl) {
      setError('Authentication is not configured.')
      return
    }
    const redirectTo = `${window.location.origin}/oauth/callback`
    const url = `${supaUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`
    window.location.href = url
  }

  const handleApprove = async () => {
    if (!params || !sbToken || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/oauth/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sbToken}`,
        },
        body: JSON.stringify({
          client_id: params.client_id,
          redirect_uri: params.redirect_uri,
          code_challenge: params.code_challenge,
          code_challenge_method: params.code_challenge_method,
          state: params.state,
          access_level: accessLevel,
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { redirectUrl?: string; error?: string }
      if (!res.ok || !data.redirectUrl) {
        if (res.status === 401) {
          sessionStorage.removeItem(SUPABASE_TOKEN_KEY)
          sessionStorage.removeItem(SUPABASE_EMAIL_KEY)
          setSbToken(null)
          setEmail(null)
        }
        setError(data.error || 'Could not authorize connector.')
        return
      }
      sessionStorage.removeItem(OAUTH_PARAMS_KEY)
      window.location.href = data.redirectUrl
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    if (!params?.redirect_uri) return
    sessionStorage.removeItem(OAUTH_PARAMS_KEY)
    const target = new URL(params.redirect_uri)
    target.searchParams.set('error', 'access_denied')
    if (params.state) target.searchParams.set('state', params.state)
    window.location.href = target.toString()
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-2xl bg-[#111111] border border-[#262626] p-6 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#00E5B0]">GrowFit</p>
          <h1 className="text-2xl font-bold tracking-tight">Connect {clientName}</h1>
          <p className="text-sm text-[#A3A3A3]">
            Allow {clientName} to connect to your synced GrowFit nutrition and training data.
          </p>
        </div>

        {error ? (
          <div className="rounded-xl bg-[#2A1215] border border-[#FF453A]/40 px-4 py-3 text-sm text-[#FF6961]">
            {error}
          </div>
        ) : null}

        {loadingClient ? (
          <p className="text-sm text-[#A3A3A3]">Loading connector…</p>
        ) : !params ? (
          <p className="text-sm text-[#A3A3A3]">
            Invalid or missing authorization request. Start the connection from ChatGPT, Claude, or
            your MCP client using{' '}
            <code className="text-white">https://getgrowfit.vercel.app/mcp</code>.
          </p>
        ) : !sbToken ? (
          <div className="space-y-3">
            <p className="text-sm text-[#A3A3A3]">
              Sign in with the same Google account you use in GrowFit Account &amp; Sync.
            </p>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full rounded-full bg-white text-black font-semibold py-3 px-4 text-sm hover:bg-neutral-200 transition cursor-pointer"
            >
              Continue with Google
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {email ? (
              <div className="flex items-center justify-between text-xs text-[#A3A3A3] border-b border-[#262626] pb-3">
                <span>Signed in as</span>
                <span className="text-white font-medium">{email}</span>
              </div>
            ) : null}

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#A3A3A3]">Permissions</p>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl border border-[#262626] bg-black">
                <button
                  type="button"
                  onClick={() => setAccessLevel('read_only')}
                  className={`rounded-lg py-2 text-sm font-semibold transition cursor-pointer ${
                    accessLevel === 'read_only'
                      ? 'bg-white text-black'
                      : 'text-[#A3A3A3] hover:text-white'
                  }`}
                >
                  Read only
                </button>
                <button
                  type="button"
                  onClick={() => setAccessLevel('read_write')}
                  className={`rounded-lg py-2 text-sm font-semibold transition cursor-pointer ${
                    accessLevel === 'read_write'
                      ? 'bg-[#00E5B0] text-black'
                      : 'text-[#A3A3A3] hover:text-white'
                  }`}
                >
                  Read &amp; write
                </button>
              </div>
              <p className="text-xs text-[#A3A3A3]">
                {accessLevel === 'read_write'
                  ? 'Can read your logs/targets AND log food, workouts, weight, routines, and update targets.'
                  : 'Can read today’s logs, history, and nutrition targets. Cannot modify or log data.'}
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={handleApprove}
                className="w-full rounded-full bg-white text-black font-semibold py-3 px-4 text-sm hover:bg-neutral-200 disabled:opacity-50 transition cursor-pointer"
              >
                {submitting ? 'Connecting…' : `Allow ${clientName}`}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleCancel}
                className="w-full rounded-full border border-[#262626] text-[#A3A3A3] font-semibold py-3 px-4 text-sm hover:text-white transition cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <p className="text-xs text-[#737373] text-center">
              You can change permissions or revoke access anytime in GrowFit → Settings → AI-Agent
              Connector.
            </p>
          </div>
        )}
      </div>
    </main>
  )
}

export default function OAuthAuthorizePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-black text-white flex items-center justify-center">
          <p className="text-sm text-[#A3A3A3]">Loading…</p>
        </main>
      }
    >
      <AuthorizeContent />
    </Suspense>
  )
}
