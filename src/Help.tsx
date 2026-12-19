import { useState } from 'react'
import { Cart, Chat, Cube, Down, Link, Phone, Right, Tick, Wallet } from './icons'

/* Figma "✅ FINAL pages": 19 Help. */

type Go = 'orders' | 'new' | 'templates' | 'payments' | 'stock' | 'ai'
type Cat = 'Orders' | 'Payments' | 'Stock' | 'AI Design'
const FAQ: { q: string; a: string; cat: Cat; go: Go; btn: string }[] = [
  { q: 'How do shops order by themselves?', a: 'Open Messages › Templates and send the “Order link” message. The shop picks designs and sizes, then pays by UPI. The order comes into Orders as New, so you only check and pack.', cat: 'Orders', go: 'templates', btn: 'Go to templates' },
  { q: 'How do I add custom sizes to an order?', a: 'In New order, tap “Custom sizes” on a design and type the pieces for each size. The total and price update by themselves.', cat: 'Orders', go: 'new', btn: 'Start a new order' },
  { q: 'A shop paid by UPI but it still shows due. What do I do?', a: 'Open Payments, pick the shop and tap “Mark as received”. The balance clears and the shop gets a thank-you message.', cat: 'Payments', go: 'payments', btn: 'Go to Payments' },
  { q: 'How do I send a payment reminder?', a: 'In Payments tap “Remind” next to the shop, or “Remind all on WhatsApp”. The message has the amount and a UPI link.', cat: 'Payments', go: 'payments', btn: 'Go to Payments' },
  { q: 'Stock is low. How do I start production?', a: 'Open Stock, pick the design and tap “Make more”. It goes to cutting, and you can move it to stitching and packing as the work moves.', cat: 'Stock', go: 'stock', btn: 'Go to Stock' },
  { q: 'How does AI Design use credits?', a: 'Each new design idea uses one credit. The office tops up credits every month. AI Design is coming in the next update.', cat: 'AI Design', go: 'ai', btn: 'About AI Design' },
]
const START: { t: string; p: string; icon: typeof Cart; go: Go; hot?: boolean }[] = [
  { t: 'Take an order', p: 'Phone or WhatsApp order? Add it in New order.', icon: Cart, go: 'new', hot: true },
  { t: 'Send shop link', p: 'Shops pick designs and pay by themselves.', icon: Link, go: 'templates' },
  { t: 'Record a payment', p: 'Match a UPI or bank payment to an order.', icon: Wallet, go: 'payments' },
  { t: 'Update stock', p: 'Add new pieces or start production.', icon: Cube, go: 'stock' },
]
const Flag = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>

export default function Help({ q, go, say }: { q: string; go: (g: Go) => void; say: (t: string) => void }) {
  const [cat, setCat] = useState<'All' | Cat>('All')
  const [open, setOpen] = useState<number | null>(0)
  const [voted, setVoted] = useState<Record<number, 'y' | 'n'>>({})
  const [report, setReport] = useState<string | null>(null)
  const needle = q.trim().toLowerCase()
  const list = FAQ.map((f, i) => ({ ...f, i })).filter((f) => (cat === 'All' || f.cat === cat) && (!needle || `${f.q} ${f.a}`.toLowerCase().includes(needle)))

  return (
    <div className="pz">
      <div className="hsec"><h2>Start here</h2><p>Short guides for the work you do every day</p></div>
      <section className="starts">
        {START.map((s) => (
          <button key={s.t} className="dcard st4" onClick={() => go(s.go)}>
            <span className={`sic${s.hot ? ' hot' : ''}`}><s.icon size={20} /></span>
            <b>{s.t}</b><span className="mut">{s.p}</span>
            <span className="o sgo">Show me <Right size={14} /></span>
          </button>
        ))}
      </section>

      <div className="pg-split">
        <section className="dcard faq">
          <div className="ch"><div><h2>Common questions</h2><p>Tap a question to see the answer</p></div>
            <div className="fchips" role="tablist" aria-label="Topic">{(['All', 'Orders', 'Payments', 'Stock'] as const).map((c) => <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
          </div>
          <ul>
            {list.map((f) => {
              const on = open === f.i
              return (
                <li key={f.i} className={on ? 'on' : ''}>
                  <button className="fq" aria-expanded={on} onClick={() => setOpen(on ? null : f.i)}><span>{f.q}</span><span className="chip">{f.cat}</span><Down size={16} /></button>
                  {on && (
                    <div className="fa">
                      <p>{f.a}</p>
                      <div className="fab">
                        <button className="soft sm2" onClick={() => go(f.go)}>{f.btn} <Right size={14} /></button>
                        {voted[f.i] ? <span className="mut">{voted[f.i] === 'y' ? 'Thanks! Glad it helped.' : 'Thanks. The office will make this answer clearer.'}</span> : <>
                          <span className="mut">Was this helpful?</span>
                          <button className="vote" onClick={() => setVoted((v) => ({ ...v, [f.i]: 'y' }))}>Yes</button>
                          <button className="vote" onClick={() => setVoted((v) => ({ ...v, [f.i]: 'n' }))}>No</button>
                        </>}
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
            {list.length === 0 && <li className="none">No answers for “{q}”. Try another word or ask the office.</li>}
          </ul>
        </section>

        <div className="pg-col">
          <aside className="dcard more2">
            <h2>Need more help?</h2><p className="mut">Office team · Mon–Sat, 9:30 AM – 6:30 PM</p>
            <button className="hrow hot" onClick={() => say('Opening WhatsApp chat with the office…')}><span className="hi"><Chat size={18} /></span><span className="two"><b>WhatsApp the office</b><em>Usually replies in 10 min</em></span><Right size={16} /></button>
            <button className="hrow" onClick={() => say('Calling the office: +91 90480 22110 (sample)…')}><span className="hi"><Phone size={18} /></span><span className="two"><b>Call the office</b><em>For urgent orders</em></span><Right size={16} /></button>
            {report === null
              ? <button className="hrow" onClick={() => setReport('')}><span className="hi"><Flag /></span><span className="two"><b>Report a problem</b><em>Something not working?</em></span><Right size={16} /></button>
              : <div className="rep">
                  <label htmlFor="rep">What went wrong?</label>
                  <textarea id="rep" rows={3} value={report} onChange={(e) => setReport(e.target.value)} placeholder="Example: the UPI link did not open for Royal Gents" autoFocus />
                  <div className="eb"><button className="lnk2 mut2" onClick={() => setReport(null)}>Cancel</button><button className="db-dark auto" disabled={!report.trim()} onClick={() => { setReport(null); say('Thanks. The office got your report and will call you.') }}><Tick size={15} /> Send</button></div>
                </div>}
          </aside>
          <aside className="dcard keys">
            <h2>Keyboard shortcuts</h2>
            {[['Search', '/'], ['New order', 'N'], ['Hide side menu', 'Ctrl + B'], ['Open messages', 'M']].map(([l, k]) => <div key={l}><span>{l}</span><kbd>{k}</kbd></div>)}
          </aside>
        </div>
      </div>
    </div>
  )
}
