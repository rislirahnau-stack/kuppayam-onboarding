import { useState } from 'react'
import { Bell, Chat, Clock, Heart, Link, Phone, Plus, Right, Send, Tick, Truck, Wallet, Shirt, Store, Brush } from './icons'
import { DESIGNS, MONTH_SALES, ORDERS, SHOPS, SHOP_IDS, inr, monthOf, sizeRange, statusOf, type Order, type ShopId } from './data'

/* Figma "✅ FINAL pages": 09 Shops, 10 Shop detail. */

const NOTES: Partial<Record<ShopId, { note: string; like?: string }>> = {
  FH: { note: 'Likes navy and dark colours. Asks for more XL in polo.', like: 'Liked Navy polo idea · wants 10 sets' },
  TM: { note: 'Orders big lots by lorry. Wants S–XL sets.', like: 'Asked for more Kasavu border tees' },
  RG: { note: 'Bus parcel to Mukkam stand. Calls before 11 AM.' },
  SP: { note: 'Asks for new prints every month.', like: 'Liked Printed tee · wants new colours' },
  GP: { note: 'Bought polo tees till November. Ask about the new Navy polo.' },
  FC: { note: 'Small shop near the college. Crew tees sell best.' },
  SZ: { note: 'Formal shirts for offices. Ask before Christmas.' },
}
const RECEIVED: Partial<Record<ShopId, { amt: number; when: string }[]>> = {
  FH: [{ amt: 20000, when: '15 Dec · UPI · KP-1043' }, { amt: 32000, when: '20 Nov · UPI · KP-1031' }],
  TM: [{ amt: 18400, when: '24 Nov · UPI · KP-1036' }],
  RG: [{ amt: 16800, when: '15 Dec · UPI · KP-1044' }, { amt: 6300, when: '5 Dec · UPI · KP-1040' }],
  SP: [{ amt: 14400, when: '11 Dec · UPI · KP-1041' }],
}

type Tab = 'all' | 'follow' | 'credit'
export default function Shops({ orders, q, open, say, addShop, paid, start = 'all' }: { orders: Order[]; q: string; open: (id: ShopId) => void; say: (t: string) => void; addShop: () => void; paid: Set<ShopId>; start?: Tab }) {
  const [tab, setTab] = useState<Tab>(start)
  const [sent, setSent] = useState<Set<ShopId>>(new Set())
  const due = (id: ShopId) => (paid.has(id) ? undefined : SHOPS[id].due)
  const follow = SHOP_IDS.filter((id) => SHOPS[id].idle)
  const credit = SHOP_IDS.filter((id) => due(id))
  const month = (id: ShopId) => (MONTH_SALES[id] ?? 0) + orders.filter((o) => o.shop === id && o.placed === 'Just now').reduce((a, o) => a + o.amt, 0)
  const rank = (id: ShopId) => (SHOPS[id].isNew ? -1 : SHOPS[id].last === 'today' ? 0 : SHOPS[id].idle ?? 1)
  const needle = q.trim().toLowerCase()
  const ids = (tab === 'follow' ? follow : tab === 'credit' ? credit : SHOP_IDS).filter((id) => !needle || `${SHOPS[id].name} ${SHOPS[id].place}`.toLowerCase().includes(needle))
    .sort((a, b) => rank(a) - rank(b))
  const owed = credit.reduce((a, id) => a + (due(id)?.amt ?? 0), 0)
  const limit = credit.reduce((a, id) => a + SHOPS[id].limit, 0)

  return (
    <div className="pz">
      <section className="kpis3">
        <div className="kpi"><span className="kh">Active shops</span><b>{SHOP_IDS.length - follow.length}</b><em>Ordered in the last 30 days</em></div>
        <div className="kpi"><span className="kh">Need follow up</span><b className="o">{follow.length}</b><em>No order for 30+ days</em></div>
        <div className="kpi"><span className="kh">On credit</span><b>{inr(owed)}</b><em>{credit.length} shops · {inr(limit).replace(',000', 'k').replace('₹1,20k', '₹1.2L')} total limit</em></div>
      </section>
      <div className="pg-bar">
        <div className="pg-tabs db-tabs" role="tablist" aria-label="Shops">
          {([['all', 'All', SHOP_IDS.length], ['follow', 'Follow up', follow.length], ['credit', 'On credit', credit.length]] as [Tab, string, number][]).map(([k, l, n]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}<span className="n">{n}</span></button>
          ))}
        </div>
        <button className="soft" onClick={() => addShop()}><Plus size={17} /> Add shop</button>
      </div>
      <div className="pg-split">
        <section className="dcard tbl">
          <div className="ch"><div><h2>{tab === 'follow' ? 'Follow up' : tab === 'credit' ? 'On credit' : 'All shops'}</h2><p>Latest order first</p></div></div>
          <table>
            <thead><tr><th>Shop</th><th>Last order</th><th>Usually</th><th>This month</th><th>Payment</th><th /></tr></thead>
            <tbody>
              {ids.map((id) => {
                const s = SHOPS[id]; const d = due(id)
                return (
                  <tr key={id} onClick={() => open(id)}>
                    <td><span className="ini lg">{id}</span><span className="two"><button className="rowbtn" onClick={(e) => { e.stopPropagation(); open(id) }}><b>{s.name}</b></button><em>{s.place}</em></span></td>
                    <td>{s.idle ? <span className="o">{s.idle} days ago</span> : s.last === 'today' ? 'Today' : s.last === '15 Dec' ? 'Yesterday' : s.last}</td>
                    <td className="mut">{s.via === 'Courier' ? 'DTDC' : s.via}</td>
                    <td><b>{inr(month(id))}</b></td>
                    <td>{d ? <span className={d.tone === 'n' ? '' : 'r'}>{inr(d.amt)} {d.text.replace('4 days ', '')}</span> : <span className="g">No dues</span>}</td>
                    <td className="chev"><Right size={16} /></td>
                  </tr>
                )
              })}
              {ids.length === 0 && <tr><td colSpan={6} className="none">No shops match “{q}”.</td></tr>}
            </tbody>
          </table>
        </section>

        <aside className="dcard fu">
          <div className="fuh"><span className="fic"><Clock size={18} /></span><div><h2>Follow up</h2><p>No order for 30+ days</p></div></div>
          {follow.map((id) => (
            <div className="fuc" key={id}>
              <div className="fur"><span className="ini">{id}</span><div className="two"><b>{SHOPS[id].name}</b><em>{SHOPS[id].place} · {SHOPS[id].usual}</em></div><span className="days">{SHOPS[id].idle} days</span></div>
              <div className="fub">
                <button className="db-dark" disabled={sent.has(id)} onClick={() => { setSent((x) => new Set(x).add(id)); say(`New designs sent to ${SHOPS[id].name} on WhatsApp.`) }}>{sent.has(id) ? <><Tick size={15} /> Sent</> : <><Send size={15} /> Send new designs</>}</button>
                <button className="ic" aria-label={`Call ${SHOPS[id].name}`} onClick={() => say(`Calling ${SHOPS[id].name}…`)}><Phone size={16} /></button>
              </div>
            </div>
          ))}
          <button className="soft wide" disabled={follow.every((id) => sent.has(id))} onClick={() => { setSent(new Set(follow)); say(`New designs sent to ${follow.map((id) => SHOPS[id].name).join(', ')}.`) }}><Chat size={16} /> {follow.every((id) => sent.has(id)) ? 'Sent to all' : `Send new designs to all ${follow.length}`}</button>
        </aside>
      </div>
    </div>
  )
}

export function ShopDetail({ id, orders, say, newOrder, message, paid, markPaid }: { id: ShopId; orders: Order[]; say: (t: string) => void; newOrder: (s: ShopId) => void; message: (s: ShopId) => void; paid: Set<ShopId>; markPaid: (s: ShopId) => void }) {
  const s = SHOPS[id]
  const d = paid.has(id) ? undefined : s.due
  const mine = orders.filter((o) => o.shop === id).sort((a, b) => b.id.localeCompare(a.id))
  const month = mine.filter(monthOf)
  const all = ORDERS.filter((o) => o.shop === id).length + (mine.length - ORDERS.filter((o) => o.shop === id).length)
  const usedPct = d ? Math.round((d.amt / s.limit) * 100) : 0
  const [reminded, setReminded] = useState(false)
  const info = NOTES[id]
  const got = RECEIVED[id] ?? []
  const dueOrder = mine.find((o) => o.due)

  return (
    <div className="pz">
      <section className="dcard shd">
        <span className="ini big">{id}</span>
        <div className="shn">
          <div className="t"><h2>{s.name}</h2><span className={`badge ${s.idle ? 'o' : 'g'}`}>{s.idle ? `No order · ${s.idle} days` : s.isNew ? 'New shop' : 'Active'}</span></div>
          <div className="chips2">
            <span><Store size={14} /> {s.place}</span>
            <span><Shirt size={14} /> Usually {s.usual}</span>
            <span><Truck size={14} /> {s.via === 'Courier' ? 'DTDC courier' : s.via}</span>
            <span><Wallet size={14} /> Pays by {s.pays}</span>
          </div>
        </div>
        <div className="shb">
          <button className="ghost" onClick={() => message(id)}><Chat size={16} /> Message</button>
          <button className="ghost" onClick={() => { navigator.clipboard?.writeText(`https://kuppayam.in/order/${id}`).catch(() => {}); say(`Order link for ${s.name} copied: kuppayam.in/order/${id}`) }}><Link size={16} /> Send order link</button>
          <button className="db-dark auto" onClick={() => newOrder(id)}><Plus size={16} /> New order</button>
        </div>
      </section>

      <section className="db-kpis k4">
        <div className="kpi"><span className="kh">This month</span><b>{inr((MONTH_SALES[id] ?? 0) + mine.filter((o) => o.placed === 'Just now').reduce((a, o) => a + o.amt, 0))}</b><em>{month.length ? `${month.length} order${month.length > 1 ? 's' : ''} · ${month.map((o) => o.id).join(', ')}` : 'No orders yet this month'}</em></div>
        <div className="kpi"><span className="kh">Due</span><b className={d && d.tone !== 'n' ? 'r' : ''}>{inr(d?.amt ?? 0)}</b><em className={d && d.tone !== 'n' ? 'r' : ''}>{d ? `${d.text[0].toUpperCase()}${d.text.slice(1)}${dueOrder ? ` · ${dueOrder.id}` : ''}` : 'Nothing to collect'}</em></div>
        <div className="kpi"><span className="kh">Credit used</span><b>{d ? `${inr(d.amt / 1000).replace('₹', '₹')}k` : '₹0'} of {inr(s.limit / 1000)}k</b><span className="cbar"><i style={{ width: `${usedPct}%` }} /></span><em>{usedPct}% used · {inr(s.limit - (d?.amt ?? 0))} left</em></div>
        <div className="kpi"><span className="kh">All orders</span><b>{all || '–'}</b><em>Since {s.since}{s.idle ? ` · last on ${s.last}` : ''}</em></div>
      </section>

      <div className="pg-split">
        <section className="dcard tbl so">
          <div className="ch"><div><h2>Orders</h2><p>Latest first · {mine.length ? `showing ${mine.length}` : 'none in this demo'}</p></div></div>
          {mine.length ? (
            <table>
              <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {mine.map((o) => {
                  const st = statusOf(o.stage)
                  return (
                    <tr key={o.id} className="nohover">
                      <td><b>#{o.id}</b></td>
                      <td><span className="two"><b>{o.placed.split(/[,·]/)[0].replace('Sat', '12 Dec').replace('Fri', '11 Dec').replace('Thu', '26 Nov').replace('Tue', '24 Nov').replace('Wed', '18 Nov').replace('Sun', '8 Nov').trim()}</b><em>{o.stage === 5 ? `Delivered ${o.times[5]?.split(',')[0] ?? ''}` : o.placed.includes(',') ? o.placed.split(', ')[1] : ''}</em></span></td>
                      <td><span className="two"><b>{o.item}</b><em>{o.pcs} pcs · {sizeRange(o.design)} set</em></span></td>
                      <td><span className="two"><b>{inr(o.amt)}</b><em>{inr(DESIGNS[o.design].price)}/pc</em></span></td>
                      <td><span className={`st ${st.toLowerCase().replace(/ /g, '-')}`}>{st}</span><em className={`sub2 ${o.payTone === 'r' && !paid.has(id) ? 'r' : ''}`}>{o.stage === 5 ? (paid.has(id) && o.due ? 'Paid · UPI' : o.pay) : o.next[o.stage + 1] || o.prog}</em></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : <div className="empty2"><Brush size={22} /><p>No orders in {s.idle} days. Send the new designs or the order link to start again.</p></div>}
        </section>

        <div className="pg-col">
          <aside className="dcard pays">
            <h2>Payments</h2>
            {d ? (
              <div className={`duebox ${d.tone}`}>
                <b>{inr(d.amt)} {d.text}</b>
                <em>{dueOrder ? `Balance of ${dueOrder.id}` : 'On credit'}</em>
                <div className="dbb">
                  <button className="db-dark" disabled={reminded} onClick={() => { setReminded(true); say(`Reminder for ${inr(d.amt)} sent to ${s.name} on WhatsApp.`) }}>{reminded ? <><Tick size={15} /> Reminder sent</> : <><Bell size={15} /> Send reminder on WhatsApp</>}</button>
                  <button className="lnk2" onClick={() => { markPaid(id); say(`${inr(d.amt)} from ${s.name} marked as received.`) }}>Mark as received</button>
                </div>
              </div>
            ) : <div className="duebox ok"><b>No dues</b><em>Everything is paid.</em></div>}
            <ul className="got">
              {paid.has(id) && s.due && <li><span><Tick size={14} /></span><div><b>{inr(s.due.amt)} received</b><em>Today · UPI</em></div></li>}
              {got.map((g) => <li key={g.when}><span><Tick size={14} /></span><div><b>{inr(g.amt)} received</b><em>{g.when}</em></div></li>)}
              {got.length === 0 && !paid.has(id) && <li className="none">No payments in the last 30 days.</li>}
            </ul>
          </aside>
          <aside className="dcard snote">
            <h2><Brush size={16} /> Notes</h2>
            <p>{info?.note}</p>
            {info?.like && <span className="like"><Heart size={15} /> {info.like}</span>}
          </aside>
        </div>
      </div>
    </div>
  )
}
