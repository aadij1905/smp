'use client'
import { useEffect, useState } from 'react'

export function HeroSlides({ images }: { images: string[] }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (images.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI((n) => (n + 1) % images.length), 6000)
    return () => clearInterval(t)
  }, [images.length])
  return (
    <div className="hero-slides" aria-hidden>
      {images.map((src, n) => (
        <img key={src + n} src={src} alt="" className={n === i ? 'on' : undefined} loading={n ? 'lazy' : 'eager'} />
      ))}
    </div>
  )
}
