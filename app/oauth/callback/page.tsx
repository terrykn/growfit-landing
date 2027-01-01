'use client'

import { useEffect, useState } from 'react'

const SUPABASE_TOKEN_KEY = 'growfit_oauth_sb_token'
const SUPABASE_EMAIL_KEY = 'growfit_oauth_sb_email'

export default function OAuthCallbackPage() {
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '')
    const hashParams = new URLSearchParams(hash)
    const searchParams = new URLSearchParams(window.location.search)

    const errDesc =
      hashParams.get('error_description') ||
      searchParams.get('error_description') ||
      hashParams.get('error') ||
      searchParams.get('error')

    if (errDesc) {
      setError(errDesc)
      return
    }

    const accessToken = hashParams.get('access_token')
    if (!accessToken) {
      setError('Missing sign-in session. Please go back and try signing in again.')
      return
    }

    sessionStorage.setItem(SUPABASE_TOKEN_KEY, accessToken)

    // Best-effort fetch user email for display on the consent screen.
    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (supaUrl && anonKey) {
      fetch(`${supaUrl}/auth/v1/user`, {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${accessToken}`,
        },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((u: { email?: string } | null) => {
          if (u?.email) sessionStorage.setItem(SUPABASE_EMAIL_KEY, u.email)
        })
        .catch(() => {})
        .finally(() => {
          window.location.replace('/oauth/authorize')
        })
    } else {
      window.location.replace('/oauth/authorize')
    }
  }, [])

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-5">
      <div className="w-full max-w-md rounded-2xl bg-[#111111] border border-[#262626] p-6 space-y-3 text-center">
        {error ? (
          <>
            <p className="text-sm font-semibold text-[#FF6961]">Sign-in failed</p>
            <p className="text-sm text-[#A3A3A3]">{error}</p>
            <a
              href="/oauth/authorize"
              className="inline-block mt-2 rounded-full bg-white text-black font-semibold px-5 py-2.5 text-sm"
            >
              Try again
            </a>
          </>
        ) : (
          <p className="text-sm text-[#A3A3A3]">Completing sign-in…</p>
        )}
      </div>
    </main>
  )
}
