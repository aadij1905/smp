import indiaMap from '@svg-maps/india'

const india = indiaMap as unknown as { viewBox: string; locations: { id: string; name: string; path: string }[] }

// Every state and UT except J&K/Ladakh, Andaman & Nicobar and Lakshadweep gets a pin, with a pin position in the map's own coordinates
// (centre of each state's outline, nudged where the outline is irregular).
const SERVED: Record<string, [number, number]> = {
  pb: [151, 152], hp: [191, 133], rj: [119, 257], dl: [186, 210], hr: [160, 192], up: [265, 245],
  as: [500, 265], mn: [537, 301], sk: [425, 235], mz: [516, 337], nl: [546, 270], ar: [550, 224], tr: [493, 325],
  mh: [180, 435], ct: [296, 388], tn: [211, 609], ka: [171, 519], tg: [237, 457], or: [340, 405], jh: [366, 327],
  ut: [232, 175], br: [369, 275], wb: [412, 318], ml: [484, 283], gj: [66, 355], mp: [214, 319],
  ap: [222, 532], kl: [172, 628], ga: [122, 514], ch: [179, 160], py: [242, 588], dn: [102, 405], dd: [54, 391],
}

export function IndiaMap() {
  return (
    <figure className="india-map">
      <svg viewBox={india.viewBox} role="img" aria-label="Map of India showing the states served by Skill Matrix Partners">
        {india.locations.map((l) => (
          <path key={l.id} d={l.path} className={l.id in SERVED ? 'served' : undefined}>
            <title>{l.name}</title>
          </path>
        ))}
        {Object.entries(SERVED).map(([id, [x, y]]) => (
          <g key={id} transform={`translate(${x} ${y})`} className="pin" aria-hidden>
            <circle r="9" className="pin-pulse" />
            <path d="M0 2c-4.5-6-7-9.4-7-12.6a7 7 0 0 1 14 0C7-7.4 4.5-4 0 2Z" />
            <circle cy="-10.5" r="2.6" fill="#fff" />
          </g>
        ))}
      </svg>
      <figcaption>Map: svg-maps (CC BY 4.0). Highlighted states are covered by our associate network.</figcaption>
    </figure>
  )
}
