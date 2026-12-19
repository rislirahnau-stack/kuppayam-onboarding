import { useEffect, useState } from 'react'

/* Figma "✅ FINAL pages": Kuppayam · Desktop · 6 Setup · 18 → 6 → 19 → 20 (0% → 36% → 71% → 100%). */

const STEPS = ['Syncing your stock…', 'Loading today’s orders…', 'Checking payments…', 'All set. Your dashboard is ready']
// Arcs from the factory to each shop and the pin badge on each shop, in island coordinates (560 × 429).
const ARCS = [
  { at: 1, c: '#2b3d63', x: 280, y: 79.5, d: 'M0 35.13C36.34-2.02 44.68-9.7 25.01 12.07', b: [304.7, 41.8] },
  { at: 2, c: '#f2620f', x: 317.8, y: 108.1, d: 'M0 28.35C45.48-15.2 90.97-8.58 136.45 48.23', b: [476.9, 151] },
  { at: 2, c: '#4a70a6', x: 109.9, y: 108.1, d: 'M132.35 28.35C88.23-15.2 44.12-8.58 0 48.23', b: [132.5, 151] },
  { at: 3, c: '#2e7d57', x: 280, y: 158.3, d: 'M0 0C94.02 12.44 94.7 44.96 2.05 97.53', b: [304.7, 250.5] },
]
const TOTAL = 3000

export default function Loading({ name, onDone }: { name: string; onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const fit = () => setScale(Math.min(1, window.innerHeight / 880))
    fit(); window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  const first = name.trim().split(/\s+/)[0] || 'there'

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setPct(100); const id = window.setTimeout(onDone, 900); return () => clearTimeout(id) }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / TOTAL)
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
      setPct(Math.round(e * 100))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const done = window.setTimeout(onDone, TOTAL + 700)
    return () => { cancelAnimationFrame(raf); clearTimeout(done) }
  }, [onDone])

  const step = pct >= 100 ? 3 : pct >= 66 ? 2 : pct >= 33 ? 1 : 0
  const ready = step === 3

  return (
    <div className="loading" role="status" aria-live="polite" aria-label={`Opening your dashboard, ${pct}%`}>
      <div className="ld-stage" style={{ ['--ld-s' as string]: scale }}>
        <i className="ld-cloud c1" /><i className="ld-cloud c2" /><i className="ld-cloud c3" />
        <div className="ld-island">
          <img src="/load/island.webp" alt="" width={560} height={429} />
          <svg viewBox="0 0 560 429" aria-hidden="true">
            {ARCS.map((a) => (
              <g key={a.c} className={step >= a.at ? 'on' : ''}>
                <path d={a.d} transform={`translate(${a.x} ${a.y})`} stroke={a.c} pathLength={1} className="arc" />
                <g transform={`translate(${a.b[0]} ${a.b[1]})`}>
                  <g className="pop">
                    <path d="M6.6 14h7.47l-3.73 4.67z" fill="#fff" />
                    <circle cx="10.27" cy="10.27" r="10.27" fill="#fff" />
                    <circle cx="10.27" cy="10.27" r="7.47" fill={a.c} />
                    <path d="M6.9 10.43l2.43 2.43 4.48-4.86" fill="none" stroke="#fff" strokeWidth="2.05" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </g>
              </g>
            ))}
          </svg>
        </div>
        <span className="ld-track"><i className={ready ? 'g' : ''} style={{ width: `${Math.max(4, pct)}%` }} /></span>
        <img className={`ld-porter${ready ? ' stop' : ''}`} src="/load/porter.webp" alt="" width={167} height={133} style={{ transform: `translateX(${(pct / 100) * 232}px)` }} />
        <div className="ld-card">
          <div className="ld-head"><span>Hi {first} 👋</span><b>{pct}%</b></div>
          <h1>Opening your dashboard</h1>
          <div className={`ld-status${ready ? ' ok' : ''}`}>
            {ready
              ? <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#2e7d57" /><path d="M6 10.2l2.7 2.7L14 7.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              : <span className="ld-spin" aria-hidden="true" />}
            <span key={step} className="msg">{STEPS[step]}</span>
            <span className="dots" aria-hidden="true">{[1, 2, 3].map((i) => <i key={i} className={step >= i ? 'on' : ''} />)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
