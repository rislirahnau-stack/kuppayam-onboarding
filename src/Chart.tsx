import { useMemo, useState } from 'react'
import { Down } from './icons'

// Sales and target in lakh (₹1L = ₹1,00,000).
const SERIES = {
  Monthly: { max: 5, step: 1, unit: 'L', labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], full: ['July', 'August', 'September', 'October', 'November', 'December (so far)'], sales: [2.0, 2.45, 2.15, 3.05, 3.6, 2.86], target: [3.0, 3.0, 3.1, 3.3, 3.5, 3.5] },
  Weekly: { max: 1.25, step: 0.25, unit: 'L', labels: ['W46', 'W47', 'W48', 'W49', 'W50', 'W51'], full: ['9 – 15 Nov', '16 – 22 Nov', '23 – 29 Nov', '30 Nov – 6 Dec', '7 – 13 Dec', '14 – 16 Dec'], sales: [0.82, 0.9, 0.78, 0.96, 0.92, 0.74], target: [0.82, 0.82, 0.85, 0.85, 0.87, 0.87] },
}
type Mode = keyof typeof SERIES

export default function SalesChart() {
  const [mode, setMode] = useState<Mode>('Monthly')
  const [open, setOpen] = useState(false)
  const s = SERIES[mode]
  const [hover, setHover] = useState(4)
  const W = 440, H = 216, L = 4, R = 436
  const x = (i: number) => L + (i * (R - L)) / 5
  const y = (v: number) => H - (v / s.max) * H
  const path = useMemo(() => {
    const pts = s.sales.map((v, i) => [x(i), y(v)])
    let d = `M${pts[0][0]},${pts[0][1]}`
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`
    }
    return d
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps
  const tgt = s.target.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
  const ticks = Array.from({ length: 6 }, (_, i) => s.max - i * s.step)
  const fmt = (v: number) => (mode === 'Monthly' ? `₹${v.toFixed(1).replace('.0', '')}L` : `₹${(v * 100).toFixed(0)}k`)
  const tickLbl = (v: number) => (v === 0 ? '₹0' : mode === 'Monthly' ? `₹${v}L` : `₹${Math.round(v * 100)}k`)

  return (
    <div className="dcard chart">
      <div className="ch">
        <div><h2>Sales vs target</h2><p>{mode === 'Monthly' ? 'Last 6 months' : 'Last 6 weeks'}</p></div>
        <div className="dd">
          <button className="sel" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open}>{mode} <Down size={15} /></button>
          {open && (
            <ul role="listbox">
              {(Object.keys(SERIES) as Mode[]).map((m) => (
                <li key={m} role="option" aria-selected={m === mode}><button onClick={() => { setMode(m); setOpen(false); setHover(4) }}>{m}</button></li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="plot">
        <div className="yax">{ticks.map((t) => <span key={t}>{tickLbl(t)}</span>)}</div>
        <div className="area" onMouseLeave={() => setHover(4)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Sales against target, ${mode.toLowerCase()}`}>
            <defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f2620f" stopOpacity=".28" /><stop offset="1" stopColor="#f2620f" stopOpacity="0" /></linearGradient></defs>
            {ticks.map((t) => <line key={t} x1="0" x2={W} y1={y(t)} y2={y(t)} className="gl" />)}
            <path d={`${path} L${x(5)},${H} L${x(0)},${H} Z`} fill="url(#sg)" />
            <path d={tgt} className="tg" />
            <path d={path} className="sl" key={mode} />
            <line x1={x(hover)} x2={x(hover)} y1={y(s.sales[hover])} y2={H} className="hl" />
          </svg>
          {s.sales.map((v, i) => (
            <span key={i} className={`pt${i === hover ? ' on' : ''}`} style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(v) / H) * 100}%` }} />
          ))}
          {s.sales.map((_, i) => (
            <button key={i} className="hit" style={{ left: `${(i / 6) * 100}%`, width: `${100 / 6}%` }} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}
              aria-label={`${s.full[i]}: sales ${fmt(s.sales[i])}, target ${fmt(s.target[i])}`} />
          ))}
          <div className={`tip${hover > 3 ? ' flip' : ''}`} style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(Math.max(s.sales[hover], s.target[hover])) / H) * 100}%` }}>
            <span className="tt">{s.full[hover]}</span>
            <span><i className="o" />Sales<b>{fmt(s.sales[hover])}</b></span>
            <span><i />Target<b>{fmt(s.target[hover])}</b></span>
          </div>
        </div>
        <div className="xax">{s.labels.map((l, i) => <span key={l} className={i === hover ? 'on' : ''}>{l}</span>)}</div>
      </div>
    </div>
  )
}
