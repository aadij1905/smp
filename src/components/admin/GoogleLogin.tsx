import { googleEnabled } from '@/lib/googleAuth'

// The only sign-in on /admin/login once GOOGLE_CLIENT_ID/SECRET are set; renders nothing without them (local dev keeps password login).
export function GoogleLogin({ searchParams }: { searchParams?: Record<string, string | string[]> }) {
  if (!googleEnabled()) return null
  const error = searchParams?.error
  return (
    <div style={{ marginTop: 16, display: 'grid', gap: 8 }}>
      {/* Password login is blocked server-side (googleOnly hook); hide its form too. */}
      <style>{'.login__form{display:none}'}</style>
      {error && <p style={{ color: 'var(--theme-error-500)', margin: 0 }}>{String(error)}</p>}
      <a className="btn btn--style-secondary btn--size-large" style={{ margin: 0, width: '100%' }} href="/api/users/google">
        <span className="btn__content">Sign in with Google</span>
      </a>
    </div>
  )
}
