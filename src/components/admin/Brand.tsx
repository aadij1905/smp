// Admin panel branding: login-screen logo and the small nav icon.
export function Logo() {
  return (
    <div className="smp-logo">
      <img src="/logo.svg" alt="" width={64} height={64} />
      <div>
        <strong>Skill Matrix Partners</strong>
        <span>Website admin</span>
      </div>
    </div>
  )
}

export function Icon() {
  return <img src="/logo.svg" alt="Skill Matrix Partners" width={28} height={28} style={{ borderRadius: 6 }} />
}


