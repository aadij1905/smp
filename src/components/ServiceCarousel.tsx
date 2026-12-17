'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ServiceArea } from '@/lib/data'
import { Icon } from './Icon'


// A native horizontal scroller, so trackpads, touch and scroll-snap all work and motion stays smooth.
// The card nearest the centre is highlighted; the others scale down and lighten, as on the reference site.
export function ServiceCarousel({ areas }: { areas: ServiceArea[] }) {
  const N = areas.length
  // The cards are rendered three times so the row can loop: we keep the visitor in the middle copy and, whenever
  // scrolling settles in the first or last copy, jump by one copy's width to the identical card in the middle.
  const CARDS = [0, 1, 2].flatMap((copy) => areas.map((a, i) => ({ ...a, i, copy })))
  const START = N + Math.floor((N - 1) / 2) // a middle card of the middle copy
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(START) // index into CARDS
  const activeRef = useRef(START)
  activeRef.current = active
  const interacted = useRef(false) // autoplay stops for good once the visitor scrolls, drags or clicks
  const hovering = useRef(false)

  const goTo = useCallback((idx: number, behavior: ScrollBehavior = 'smooth') => {
    const el = track.current
    const card = el?.children[idx] as HTMLElement | undefined
    if (!el || !card) return
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior })
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    let frame = 0
    let settle = 0

    const nearest = () => {
      const mid = el.scrollLeft + el.clientWidth / 2
      let best = 0
      let bestDist = Infinity
      Array.from(el.children).forEach((c, i) => {
        const card = c as HTMLElement
        const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - mid)
        if (d < bestDist) { bestDist = d; best = i }
      })
      return best
    }

    // Once scrolling stops outside the middle copy, jump to the same card in the middle copy without animating.
    const recentre = () => {
      const idx = nearest()
      if (idx >= N && idx < 2 * N) return
      const stride = (el.children[N] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft
      el.classList.add('jumping')
      el.scrollLeft += idx < N ? stride : -stride
      setActive(idx < N ? idx + N : idx - N)
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('jumping')))
    }

    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setActive(nearest()))
      clearTimeout(settle)
      settle = window.setTimeout(recentre, 160)
    }

    goTo(START, 'instant')
    el.addEventListener('scroll', onScroll, { passive: true })
    const onResize = () => goTo(activeRef.current, 'instant')
    window.addEventListener('resize', onResize)
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(frame)
      clearTimeout(settle)
    }
  }, [goTo])

  // Advance every 6 seconds until the visitor takes over.
  useEffect(() => {
    const t = setInterval(() => {
      if (!interacted.current && !hovering.current) goTo(activeRef.current + 1)
    }, 6000)
    return () => clearInterval(t)
  }, [goTo])

  // Mouse drag to scroll (touch and trackpads scroll natively).
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const endDrag = () => {
    const d = drag.current
    if (d?.moved && track.current) {
      track.current.classList.remove('dragging')
      goTo(activeRef.current) // settle on the nearest card
    }
    setTimeout(() => { drag.current = null }, 0)
  }

  const user = (fn: () => void) => () => { interacted.current = true; fn() }
  // Closest copy of service i to the current position, so dots never scroll the long way round.
  const closest = (i: number) => [i, i + N, i + 2 * N].reduce((a, b) => (Math.abs(b - active) < Math.abs(a - active) ? b : a))
  const current = active % N

  return (
    <div className="svc-carousel" onMouseEnter={() => { hovering.current = true }} onMouseLeave={() => { hovering.current = false }}>
      <div
        ref={track}
        className="svc-track"
        tabIndex={0}
        aria-label="Our services. Scroll, swipe or use the arrow keys to browse."
        onWheel={() => { interacted.current = true }}
        onTouchStart={() => { interacted.current = true }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
          e.preventDefault()
          interacted.current = true
          goTo(active + (e.key === 'ArrowRight' ? 1 : -1))
        }}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && track.current) drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          const el = track.current
          if (!d || !el) return
          const dx = e.clientX - d.x
          if (!d.moved && Math.abs(dx) > 5) { d.moved = true; el.classList.add('dragging'); interacted.current = true }
          if (d.moved) el.scrollLeft = d.left - dx
        }}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={(e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation() } }}
      >
        {CARDS.map((a, idx) => (
          <article
            key={`${a.copy}-${a.id}`}
            className={`svc-card svc-${Math.min(Math.abs(idx - active), 2)}`}
            aria-hidden={a.copy !== 1 || undefined}
            onClick={() => { if (idx !== active) { interacted.current = true; goTo(idx) } }}
          >
            <span className="svc-icon"><Icon name={a.icon} size={34} /></span>
            <h3>{a.title}</h3>
            <p>{a.short}</p>
            <Link href={`/services#${a.id}`} className="svc-btn" draggable={false} tabIndex={a.copy === 1 ? undefined : -1}>Explore more</Link>
          </article>
        ))}
      </div>
      <div className="svc-nav">
        <button type="button" aria-label="Previous service" onClick={user(() => goTo(active - 1))}>‹</button>
        {areas.map((a, i) => (
          <button key={a.id} type="button" className={`dot${i === current ? ' on' : ''}`} aria-label={a.title} onClick={user(() => goTo(closest(i)))} />
        ))}
        <button type="button" aria-label="Next service" onClick={user(() => goTo(active + 1))}>›</button>
      </div>
    </div>
  )
}
