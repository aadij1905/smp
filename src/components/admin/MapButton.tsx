'use client'

import { useState } from 'react'

export function MapButton({ client, vendor, services, disabled }: { client: number | string; vendor: number | string; services: string[]; disabled?: string }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({})
  if (disabled) return <span className="smp-muted" title={disabled}>🔒 {disabled}</span>

  const map = async () => {
    setState({ busy: true })
    const res = await fetch('/api/engagements', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client, vendor, services: services.map(Number) }),
    })
    if (res.ok) return window.location.reload() // also refreshes the 'Mapped' join table
    const body = await res.json().catch(() => ({}))
    setState({ error: body?.errors?.[0]?.message || 'Could not map' })
  }

  return (
    <span>
      <button type="button" className="smp-map" onClick={map} disabled={state.busy}>{state.busy ? 'Mapping…' : 'Map ＋'}</button>
      {state.error && <small className="smp-error">{state.error}</small>}
    </span>
  )
}
