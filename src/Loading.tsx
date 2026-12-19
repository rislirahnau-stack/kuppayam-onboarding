import { useEffect, useState } from 'react'
import wordmark from './assets/wordmark.svg'

/* Figma "0 Loading · Desktop (final)": button logo turns once, the line fills, then the dashboard opens. */
export default function Loading({ onDone }: { onDone: () => void }) {
  const [fill, setFill] = useState(false)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const a = requestAnimationFrame(() => setFill(true))
    const done = window.setTimeout(onDone, 1900)
    const late = window.setTimeout(() => setSlow(true), 8000)
    return () => { cancelAnimationFrame(a); clearTimeout(done); clearTimeout(late) }
  }, [onDone])

  return (
    <div className="loading" role="status" aria-live="polite">
      <div className="ld-mid">
        <div className="ld-brand">
          <svg className="ld-btn" width="82" height="82" viewBox="0 0 82 82" aria-hidden="true">
            <circle cx="41" cy="41" r="41" fill="#F2620F" />
            <circle cx="41" cy="41" r="31" fill="none" stroke="#231912" strokeWidth="2.4" strokeDasharray="7 5" />
            <circle cx="31.5" cy="31.5" r="5.6" fill="#231912" />
            <circle cx="50.5" cy="31.5" r="5.6" fill="#231912" />
            <circle cx="31.5" cy="50.5" r="5.6" fill="#231912" />
            <circle cx="50.5" cy="50.5" r="5.6" fill="#231912" />
          </svg>
          <img src={wordmark} width={302} height={56} alt="Kuppayam" />
        </div>
        <div className="ld-track"><i className={fill ? 'go' : ''} /></div>
        <p>{slow ? 'Taking a bit longer…' : 'Loading fresh stock…'}</p>
      </div>
      <span className="ld-foot">WHOLESALE · KERALA</span>
    </div>
  )
}
