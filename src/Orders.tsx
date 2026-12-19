import { useEffect, useState } from 'react'
import { Close, Copy, Download, Link, Phone, Send, Tick, Bell } from './icons'
import { DESIGNS, SHOPS, STAGES, inr, sizeRange, statusOf, type Order } from './data'

/* Figma "✅ FINAL pages": 04 Orders list, 06 Orders · Delivered. */

export type Tab = 'open' | 'new' | 'packing' | 'way' | 'delivered'
const TABS: { id: Tab; label: string; test: (s: number) => boolean }[] = [
  { id: 'open', label: 'Open', test: (s) => s < 5 },
  { id: 'new', label: 'New', test: (s) => s <= 2 },
  { id: 'packing', label: 'Packing', test: (s) => s === 3 },
  { id: 'way', label: 'On the way', test: (s) => s === 4 },
  { id: 'delivered', label: 'Delivered', test: (s) => s === 5 },
]

type Props = {
  orders: Order[]; q: string; tab: Tab; setTab: (t: Tab) => void; pick: string | null; setPick: (id: string | null) => void
  advance: (id: string) => void; say: (t: string) => void
}

export default function Orders({ orders, q, tab, setTab, pick, setPick, advance, say }: Props) {
  const T = TABS.find((t) => t.id === tab)!
  const needle = q.trim().toLowerCase()
  const rows = orders.filter((o) => T.test(o.stage)).filter((o) => !needle || `${o.id} ${SHOPS[o.shop].name} ${SHOPS[o.shop].place} ${o.item}`.toLowerCase().includes(needle))
  const sel = orders.find((o) => o.id === pick) ?? null

  useEffect(() => {
    // Keep a row open: the one picked if it is still in this tab, else the first row.
    if (pick === null) return
    if (!rows.some((r) => r.id === pick) && rows[0]) setPick(rows[0].id)
  }, [tab]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="pg-tabs db-tabs" role="tablist" aria-label="Order status">
        {TABS.map((t) => {
          const n = orders.filter((o) => t.test(o.stage)).length
          return (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              {t.label}{t.id !== 'delivered' && <span className="n">{n}</span>}
            </button>
          )
        })}
      </div>

      <div className={`pg-split${sel ? '' : ' wide'}`}>
        <div className="pg-col">
          <section className="dcard ol">
            <div className="ch">
              <div><h2>{tab === 'delivered' ? 'Delivered orders' : tab === 'open' ? 'Open orders' : `${T.label} orders`}</h2><p>{tab === 'delivered' ? 'Latest delivered first' : 'Production progress of each order'}</p></div>
              <span className="flow">Received → Cutting → Stitching → Packing → Sent → Delivered</span>
            </div>
            <table>
              <thead><tr><th>Order</th><th>Shop</th><th>Items</th><th>Amount</th><th>Progress</th></tr></thead>
              <tbody>
                {rows.map((o) => {
                  const s = SHOPS[o.shop]
                  const tone = o.stage === 5 ? (o.payTone === 'r' ? 'r' : o.due ? 'a' : 'g') : o.stage === 3 ? 'o' : ''
                  return (
                    <tr key={o.id} className={o.id === pick ? 'on' : ''} onClick={() => setPick(o.id)}>
                      <td><button className="rowbtn" onClick={(e) => { e.stopPropagation(); setPick(o.id) }} aria-label={`Open order ${o.id}`}><b>#{o.id}</b></button><em>{o.placed}</em></td>
                      <td><span className="ini">{o.shop}</span><span className="two"><b>{s.name}</b><em>{s.place}</em></span></td>
                      <td><img src={`/dash/${DESIGNS[o.design].img}.webp`} alt="" width={32} height={32} /><span className="two"><b>{o.item}</b><em>{o.pcs} pcs · {sizeRange(o.design)}</em></span></td>
                      <td><b>{inr(o.amt)}</b></td>
                      <td>
                        <span className={`pr ${tone}`}>{o.prog}</span>
                        <span className={`segs ${tone || 'k'}`} aria-label={`${o.stage + 1} of 6 steps done`}>{STAGES.map((_, i) => <i key={i} className={i <= o.stage ? 'f' : ''} />)}</span>
                      </td>
                    </tr>
                  )
                })}
                {rows.length === 0 && <tr><td colSpan={5} className="none">{needle ? `No orders match “${q}”.` : 'No orders here right now.'}</td></tr>}
              </tbody>
            </table>
          </section>

          <section className="dcard self">
            <span className="lk"><Link size={20} /></span>
            <div>
              <h2>Shops can order by themselves</h2>
              <p>Send this link once. Shops pick designs and sizes, then pay by UPI. The order comes here.</p>
              <span className="url"><b>kuppayam.in/order</b> · 6 orders this month came from the link</span>
            </div>
            <button className="ghost" onClick={() => { navigator.clipboard?.writeText('https://kuppayam.in/order').catch(() => {}); say('Shop order link copied.') }}><Copy size={16} /> Copy</button>
            <button className="db-dark auto" onClick={() => say('Order link is ready to send to your 4 shops on WhatsApp.')}><Send size={16} /> Share on WhatsApp</button>
          </section>
        </div>

        {sel && <Detail o={sel} onClose={() => setPick(null)} advance={advance} say={say} />}
      </div>
    </>
  )
}

function Detail({ o, onClose, advance, say }: { o: Order; onClose: () => void; advance: (id: string) => void; say: (t: string) => void }) {
  const s = SHOPS[o.shop]
  const d = DESIGNS[o.design]
  const status = statusOf(o.stage)
  const [sent, setSent] = useState(false)
  useEffect(() => setSent(false), [o.id])
  const primary = o.stage <= 2 ? 'Start packing' : o.stage === 3 ? 'Mark packed' : o.stage === 4 ? 'Mark delivered' : o.due ? 'Send reminder' : 'Share bill'

  const bill = () => {
    const txt = `Kuppayam Wholesale\nBill for ${o.id}\n\nShop: ${s.name}, ${s.place}\nItem: ${d.name}\nQuantity: ${o.pcs} pcs (${sizeRange(o.design)})\nRate: ${inr(d.price)}/pc\nTotal: ${inr(o.amt)}\nPayment: ${o.pay}\n\n(Demo bill)`
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' }))
    a.download = `${o.id}-bill.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <aside className="dcard od" aria-label={`Order ${o.id} details`} key={o.id}>
      <div className="odh"><span>Order details</span><button onClick={onClose} aria-label="Close order details"><Close size={18} /></button></div>
      <div className="odt"><h2>#{o.id}</h2><span className={`st ${status.toLowerCase().replace(/ /g, '-')}`}>{status}</span></div>
      <div className="odshop">
        <span className="ini">{o.shop}</span>
        <div><b>{s.name}</b><em>{s.place} · {o.via}</em></div>
        <button aria-label={`Call ${s.name}`} onClick={() => say(`Calling ${s.name}…`)}><Phone size={16} /></button>
      </div>
      <div className="oditem">
        <img src={`/dash/${d.img}.webp`} alt="" width={48} height={48} />
        <div><b>{d.name}</b><em>{o.pcs} pcs · {Math.round(o.pcs / d.sizes.length)} sets ({sizeRange(o.design)})</em></div>
        <div className="r"><b>{inr(o.amt)}</b><em>{inr(d.price)}/pc</em></div>
      </div>
      <h3>{o.stage === 5 ? 'Order journey' : 'Production progress'}</h3>
      <ol className="tl">
        {STAGES.map((st, i) => {
          const state = i < o.stage || (i === o.stage && o.stage === 5) ? 'done' : i === o.stage ? 'now' : 'todo'
          const sub = i <= o.stage ? (i === o.stage && o.stage < 5 ? o.next[i] || o.times[i] : o.times[i]) : o.next[i]
          return (
            <li key={st} className={`${state}${i === 5 && o.stage === 5 ? ' g' : ''}`}>
              <span className="dot">{state === 'done' && <Tick size={11} strokeWidth={3} />}</span>
              <div><b>{st}</b>{sub && <em>{sub}</em>}</div>
            </li>
          )
        })}
      </ol>
      <div className={`odpay${o.payTone === 'r' ? ' r' : ''}`}><span>Payment</span><b>{o.pay}</b></div>
      <div className="odbtns">
        {o.stage === 5
          ? <button className="ghost" onClick={bill}><Download size={16} /> Download bill</button>
          : <button className="ghost" disabled={sent} onClick={() => { setSent(true); say(`${s.name} got an update on WhatsApp: ${o.prog}.`) }}>{sent ? <><Tick size={16} /> Update sent</> : <><Send size={16} /> Send update</>}</button>}
        <button className="db-dark" disabled={o.stage === 5 && sent} onClick={() => {
          if (o.stage < 5) advance(o.id)
          else { setSent(true); say(o.due ? `Reminder for ${inr(o.due)} sent to ${s.name} with a UPI link.` : `Bill for ${o.id} sent to ${s.name} on WhatsApp.`) }
        }}>
          {o.stage === 5 && sent ? <><Tick size={16} /> Sent</> : <>{o.stage === 5 && o.due ? <Bell size={16} /> : <Tick size={16} />} {primary}</>}
        </button>
      </div>
    </aside>
  )
}
