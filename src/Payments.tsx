import { useState } from 'react'
import { Alert, Chat, Close, Copy, Doc, Download, Link, Send, Tick } from './icons'
import { ORDERS, SHOPS, inr, type ShopId } from './data'

/* Figma "✅ FINAL pages": 12 Payments. */

// Shops on credit, oldest first, with the bills behind each balance.
const DUE_ORDER: ShopId[] = ['RG', 'FH', 'SP']
const BILLS: Partial<Record<ShopId, { id: string; date: string; amt: number; note: string }[]>> = {
  RG: [{ id: 'KP-1040', date: '28 Nov', amt: 27300, note: '₹6,300 paid of ₹33,600' }],
  FH: [{ id: 'KP-1043', date: '2 Dec', amt: 18400, note: '₹20,000 paid of ₹38,400' }],
  SP: [{ id: 'KP-1046', date: '16 Dec', amt: 18400, note: 'Full bill' }],
}
const WAS_DUE: Partial<Record<ShopId, string>> = { RG: 'was due 12 Dec', FH: 'today, 16 Dec', SP: 'on Fri, 18 Dec' }

export type Got = { shop: ShopId; amt: number; how: string; when: string }
export const RECEIVED_START: Got[] = [
  { shop: 'FH', amt: 20000, how: 'UPI · part of KP-1043', when: 'Yesterday' },
  { shop: 'RG', amt: 16800, how: 'UPI · KP-1044', when: '15 Dec' },
  { shop: 'SP', amt: 14400, how: 'UPI · KP-1041', when: '11 Dec' },
  { shop: 'TM', amt: 18400, how: 'UPI · KP-1036', when: '24 Nov' },
  { shop: 'FH', amt: 32000, how: 'UPI · KP-1031', when: '20 Nov' },
]
const MONTH_START = 221900

type Tab = 'due' | 'got' | 'gst'
type Props = { q: string; paid: Set<ShopId>; got: Got[]; markPaid: (s: ShopId) => void; say: (t: string) => void; open: (s: ShopId) => void }

export default function Payments({ q, paid, got, markPaid, say, open }: Props) {
  const [tab, setTab] = useState<Tab>('due')
  const due = DUE_ORDER.filter((id) => !paid.has(id))
  const [pick, setPick] = useState<ShopId | null>(due[0] ?? null)
  const [reminded, setReminded] = useState<Set<ShopId>>(new Set())
  const [linkSent, setLinkSent] = useState<Set<ShopId>>(new Set())
  const needle = q.trim().toLowerCase()
  const match = (id: ShopId, extra = '') => !needle || `${SHOPS[id].name} ${SHOPS[id].place} ${extra}`.toLowerCase().includes(needle)
  const toGet = due.reduce((a, id) => a + SHOPS[id].due!.amt, 0)
  const late = due.filter((id) => SHOPS[id].due!.tone === 'r')
  const monthGot = MONTH_START + got.filter((g) => g.when === 'Just now').reduce((a, g) => a + g.amt, 0)
  const cur = pick && !paid.has(pick) ? pick : null
  const remind = (id: ShopId) => { setReminded((s) => new Set(s).add(id)); say(`Reminder for ${inr(SHOPS[id].due!.amt)} sent to ${SHOPS[id].name} on WhatsApp.`) }
  const receive = (id: ShopId) => {
    markPaid(id)
    say(`${inr(SHOPS[id].due!.amt)} from ${SHOPS[id].name} marked as received. A thank-you went on WhatsApp.`)
    setPick(due.find((x) => x !== id) ?? null)
  }
  const bills = ORDERS.filter((o) => match(o.shop, o.id)).sort((a, b) => b.id.localeCompare(a.id))

  return (
    <div className="pz">
      <section className="kpis3">
        <div className="kpi"><span className="kh">To receive</span><b>{inr(toGet)}</b><em>{due.length ? `${due.length} shop${due.length > 1 ? 's' : ''} · on credit` : 'All collected'}</em></div>
        <div className="kpi"><span className="kh">Overdue</span><b className={late.length ? 'r' : ''}>{inr(late.reduce((a, id) => a + SHOPS[id].due!.amt, 0))}</b><em className={late.length ? 'r' : ''}>{late.length ? late.map((id) => `${SHOPS[id].name} · ${SHOPS[id].due!.text.replace(' overdue', ' late')}`).join(', ') : 'Nothing overdue'}</em></div>
        <div className="kpi"><span className="kh">Received this month</span><b>{inr(monthGot)}</b><em>1 – 16 December</em></div>
      </section>

      <div className="pg-bar">
        <div className="pg-tabs db-tabs" role="tablist" aria-label="Payments">
          {([['due', 'Due', due.length], ['got', 'Received', got.length], ['gst', 'GST bills', ORDERS.length]] as [Tab, string, number][]).map(([k, l, n]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}<span className="n">{n}</span></button>
          ))}
        </div>
        {tab === 'due' && <button className="soft" disabled={due.every((id) => reminded.has(id))} onClick={() => { setReminded(new Set(due)); say(`Reminders sent to ${due.map((id) => SHOPS[id].name).join(', ')} on WhatsApp.`) }}><Chat size={16} /> {due.length && due.every((id) => reminded.has(id)) ? 'All reminders sent' : 'Remind all on WhatsApp'}</button>}
      </div>

      {tab === 'due' && (
        <div className={`pg-split${cur ? '' : ' wide'}`}>
          <div className="pg-col">
            <section className="dcard tbl">
              <div className="ch"><div><h2>Payments due</h2><p>Shops on credit · oldest first</p></div></div>
              {due.length ? (
                <table>
                  <thead><tr><th>Shop</th><th>Orders</th><th>Amount</th><th>Credit used</th><th /></tr></thead>
                  <tbody>
                    {due.filter((id) => match(id)).map((id) => {
                      const s = SHOPS[id]; const d = s.due!; const pct = Math.round((d.amt / s.limit) * 100)
                      return (
                        <tr key={id} className={cur === id ? 'on' : ''} onClick={() => setPick(id)}>
                          <td><span className="ini lg">{id}</span><span className="two"><button className="rowbtn" onClick={(e) => { e.stopPropagation(); setPick(id) }}><b>{s.name}</b></button><em className={d.tone === 'n' ? '' : 'r'}>{d.text[0].toUpperCase() + d.text.slice(1)}</em></span></td>
                          <td className="mut">{(BILLS[id] ?? []).map((b) => b.id).join(' · ')}</td>
                          <td><b>{inr(d.amt)}</b></td>
                          <td><span className="cbar sm"><i style={{ width: `${pct}%` }} /></span><em className="sub2">{d.used.replace(' of ', ' of ')} · {pct}%</em></td>
                          <td className="act">
                            <button className={`pill2${reminded.has(id) ? ' done' : ''}`} disabled={reminded.has(id)} onClick={(e) => { e.stopPropagation(); remind(id) }}>{reminded.has(id) ? <><Tick size={14} /> Sent</> : <><Chat size={14} /> Remind</>}</button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              ) : <div className="empty2"><Tick size={22} /><p>Every shop has paid. Nothing to collect today.</p></div>}
            </section>
            <Recent got={got.slice(0, 3)} more={() => setTab('got')} />
          </div>

          {cur && (() => {
            const s = SHOPS[cur]; const d = s.due!
            const link = `kuppayam.in/pay/${cur}-${d.amt}`
            const ids = (BILLS[cur] ?? []).map((b) => b.id).join(' and ')
            const msg = `Hi ${s.name}, ${inr(d.amt)} is pending for bill ${ids}. You can pay by UPI here: ${link}. Thank you!`
            return (
              <aside className="dcard pdet" aria-label={`${s.name} payment`}>
                <div className="pdh"><button className="lnk2 nm" onClick={() => open(cur)}>{s.name}</button><button className="x" aria-label="Close" onClick={() => setPick(null)}><Close size={16} /></button></div>
                <b className="big">{inr(d.amt)}</b>
                <em className={d.tone === 'n' ? 'mut' : 'r'}>{d.tone !== 'n' && <Alert size={14} />} {d.text[0].toUpperCase() + d.text.slice(1)} · {WAS_DUE[cur]}</em>
                <h3>Bills (GST)</h3>
                <ul className="bills">
                  {(BILLS[cur] ?? []).map((b) => (
                    <li key={b.id}><Doc size={16} /><span className="two"><b>{b.id} · {b.date}</b><em>{b.note}</em></span><b>{inr(b.amt)}</b>
                      <button aria-label={`Download bill ${b.id}`} onClick={() => say(`Bill ${b.id} saved as PDF. (Demo, no file is made.)`)}><Download size={16} /></button></li>
                  ))}
                </ul>
                <h3>UPI payment link</h3>
                <div className="upi"><Link size={16} /><span>{link}</span><button aria-label="Copy link" onClick={() => { navigator.clipboard?.writeText(`https://${link}`).catch(() => {}); say('UPI link copied.') }}><Copy size={16} /></button></div>
                <div className="wamsg"><span>WhatsApp message</span><p>{msg}</p></div>
                <button className="db-dark" disabled={linkSent.has(cur)} onClick={() => { setLinkSent((x) => new Set(x).add(cur)); say(`UPI link sent to ${s.name} on WhatsApp.`) }}>{linkSent.has(cur) ? <><Tick size={16} /> Link sent</> : <><Send size={16} /> Send UPI link on WhatsApp</>}</button>
                <button className="ghost full" onClick={() => receive(cur)}><Tick size={16} /> Mark as received</button>
              </aside>
            )
          })()}
        </div>
      )}

      {tab === 'got' && (
        <div className="pg-split wide"><Recent got={got.filter((g) => match(g.shop, g.how))} all /></div>
      )}

      {tab === 'gst' && (
        <section className="dcard tbl">
          <div className="ch"><div><h2>GST bills</h2><p>One bill for every order · newest first</p></div>
            <button className="ghost sm" onClick={() => say('All December bills saved as one PDF. (Demo, no file is made.)')}><Download size={15} /> Download December</button></div>
          <table>
            <thead><tr><th>Bill</th><th>Shop</th><th>Items</th><th>Amount</th><th>Payment</th><th /></tr></thead>
            <tbody>
              {bills.map((o) => (
                <tr key={o.id} className="nohover">
                  <td><b>#{o.id}</b></td>
                  <td><span className="two"><b>{SHOPS[o.shop].name}</b><em>{SHOPS[o.shop].place}</em></span></td>
                  <td><span className="two"><b>{o.item}</b><em>{o.pcs} pcs</em></span></td>
                  <td><b>{inr(o.amt)}</b></td>
                  <td className={o.payTone === 'r' && !paid.has(o.shop) ? 'r' : o.pay.startsWith('Paid') || paid.has(o.shop) ? 'g' : 'mut'}>{paid.has(o.shop) && o.due ? 'Paid · UPI · today' : o.pay}</td>
                  <td className="act"><button className="ghost sm" onClick={() => say(`Bill ${o.id} saved as PDF. (Demo, no file is made.)`)}><Download size={15} /> PDF</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}

function Recent({ got, more, all }: { got: Got[]; more?: () => void; all?: boolean }) {
  return (
    <section className="dcard recv">
      <div className="ch"><div><h2>{all ? 'Received' : 'Recently received'}</h2>{all && <p>Last 30 days · newest first</p>}</div>{more && <button className="lnk" onClick={more}>View all</button>}</div>
      <ul>
        {got.map((g, i) => (
          <li key={`${g.shop}${g.when}${i}`}><span className="tk"><Tick size={14} /></span><span className="two"><b>{SHOPS[g.shop].name}</b><em>{g.how}</em></span><span className="mut">{g.when}</span><b className="g">+ {inr(g.amt)}</b></li>
        ))}
        {got.length === 0 && <li className="none">No payments match.</li>}
      </ul>
    </section>
  )
}
