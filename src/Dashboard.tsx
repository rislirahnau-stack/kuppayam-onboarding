import { useEffect, useMemo, useRef, useState } from 'react'
import { Grid, Cube, Bubble, Cart, Wallet, Hanger, Store, Chart, Spark, Gear, Help, Search, Bell, Plus, Down, Right, Trend, Shirt, Send, Chat, Link, Bars, Tick, Dots, Collapse, Expand, External } from './icons'
import { type ReactNode } from 'react'
import Orders, { type Tab } from './Orders'
import NewOrder, { type Draft, type Line, type Placed } from './NewOrder'
import Messages from './Messages'
import { DESIGNS, ORDERS, SHOPS, inr, nowTime, sizeRange, statusOf, type Order, type ShopId } from './data'
import './dashboard.css'
import './pages.css'

/* Figma "✅ FINAL pages": 01 Dashboard (side nav open), 02 (side nav closed), 03 (notifications open). */


const NAV = [
  { id: 'home', label: 'Home', icon: Grid },
  { id: 'orders', label: 'Orders', icon: Cube, badge: 5 },
  { id: 'messages', label: 'Messages', icon: Bubble, badge: 3 },
  { id: 'shops', label: 'Shops', icon: Cart },
  { id: 'payments', label: 'Payments', icon: Wallet, badge: 1 },
  { id: 'catalogue', label: 'Catalogue', icon: Hanger },
  { id: 'stock', label: 'Stock', icon: Store },
  { id: 'sales', label: 'My sales', icon: Chart },
  { id: 'ai', label: 'AI Design', icon: Spark, isNew: true },
]

type Range = 'today' | 'week' | 'month'
const KPI: Record<Range, { label: string; sales: number; target: number; pcs: number; pcsSub: string }> = {
  today: { label: 'Wednesday, 16 December', sales: 26000, target: 14000, pcs: 100, pcsSub: '≈ 8 dozen · from 1 design' },
  week: { label: '14 – 16 December', sales: 74200, target: 87500, pcs: 320, pcsSub: '≈ 27 dozen · from 4 designs' },
  month: { label: '1 – 16 December', sales: 286000, target: 350000, pcs: 1240, pcsSub: '≈ 103 dozen · from 6 designs' },
}

// Sales and target in lakh (₹1L = ₹1,00,000).
const SERIES = {
  Monthly: { max: 5, step: 1, unit: 'L', labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], full: ['July', 'August', 'September', 'October', 'November', 'December (so far)'], sales: [2.0, 2.45, 2.15, 3.05, 3.6, 2.86], target: [3.0, 3.0, 3.1, 3.3, 3.5, 3.5] },
  Weekly: { max: 1.25, step: 0.25, unit: 'L', labels: ['W46', 'W47', 'W48', 'W49', 'W50', 'W51'], full: ['9 – 15 Nov', '16 – 22 Nov', '23 – 29 Nov', '30 Nov – 6 Dec', '7 – 13 Dec', '14 – 16 Dec'], sales: [0.82, 0.9, 0.78, 0.96, 0.92, 0.74], target: [0.82, 0.82, 0.85, 0.85, 0.87, 0.87] },
}
type Mode = keyof typeof SERIES

const DISPATCH = [
  { shop: 'Style Point', place: 'Feroke', meta: 'KP-1041 · 60 pcs · DTDC courier', when: 'Sent 10:30 AM', status: 'Sent' },
  { shop: 'Royal Gents', place: 'Mukkam', meta: 'KP-1044 · 60 pcs · Bus parcel', when: 'Ready by 4:00 PM', status: 'Packing' },
  { shop: 'Trend Mens', place: 'Vadakara', meta: 'KP-1047 · 100 pcs · Lorry', when: 'Ready by 6:00 PM', status: 'New' },
]
const TOP = [
  { name: 'Navy polo', sub: '320 sold · XL low', stock: '24 left', low: true, img: 'navy' },
  { name: 'Kasavu border tee', sub: '280 sold · all sizes', stock: 'In stock', low: false, img: 'white' },
  { name: 'Olive crew tee', sub: '190 sold · L low', stock: '18 left', low: true, img: 'olive' },
]
const DUES = [
  { shop: 'Royal Gents', note: '4 days overdue', late: true, amt: '₹27,300', used: '₹27.3k of ₹50k credit', pct: 55 },
  { shop: 'Fashion Hub', note: 'Due today', late: true, amt: '₹18,400', used: '₹18.4k of ₹40k credit', pct: 46 },
  { shop: 'Style Point', note: 'Due Fri, 18 Dec', late: false, amt: '₹18,400', used: '₹18.4k of ₹30k credit', pct: 61 },
]
const NOTES = [
  { icon: Link, title: 'New order from shop', body: 'Trend Mens ordered 100 pcs Kasavu border tees through the shop link.', when: 'Just now', unread: true, tone: 'o' },
  { icon: Spark, title: 'AI update', body: 'Fashion Hub liked Navy polo. Share the shop order link.', when: '10 min ago', unread: true, tone: 'o' },
  { icon: Bars, title: 'Payment overdue', body: 'Royal Gents · ₹27,300 is 4 days late.', when: '1 hr ago', unread: true, tone: 'o' },
  { icon: Tick, title: 'Order delivered', body: '#KP-1046 reached Style Point · 80 pcs.', when: '9:40 AM', unread: true, tone: 'g' },
  { icon: Wallet, title: 'Payment received', body: 'Fashion Hub paid ₹20,000 by UPI.', when: 'Yesterday', unread: false, tone: 'g' },
]

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }

type Page = 'home' | 'orders' | 'new' | 'messages' | 'templates'
const HASH: Record<Page, string> = { home: '#/dashboard', orders: '#/orders', new: '#/orders/new', messages: '#/messages', templates: '#/messages/templates' }
const pageFromHash = (): Page => {
  const h = location.hash
  if (h.startsWith('#/orders/new')) return 'new'
  if (h.startsWith('#/orders')) return 'orders'
  if (h.startsWith('#/messages/templates')) return 'templates'
  if (h.startsWith('#/messages')) return 'messages'
  return 'home'
}
const DEFAULT_DRAFT: Draft = { shop: 'RG', lines: [{ d: 'navy', sets: 10 }, { d: 'kasavu', sets: 15 }] }

export default function Dashboard({ name, phone, prototypeUrl, onRestart }: { name: string; phone: string; prototypeUrl: string; onRestart: () => void }) {
  const first = name.trim().split(/\s+/)[0] || 'Ahnas'
  const ini = name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'AK'
  const [page, setPage] = useState<Page>(pageFromHash)
  const [navOpen, setNavOpen] = useState(true)
  const [range, setRange] = useState<Range>('month')
  const [bell, setBell] = useState(false)
  const [menu, setMenu] = useState(false)
  const [notes, setNotes] = useState(NOTES)
  const [q, setQ] = useState('')
  const [reminded, setReminded] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<{ text: string; link?: boolean } | null>(null)
  const [orders, setOrders] = useState<Order[]>(ORDERS)
  const [tab, setTab] = useState<Tab>('open')
  const [pick, setPick] = useState<string | null>('KP-1044')
  const [draft, setDraft] = useState<{ key: number; d: Draft }>({ key: 0, d: DEFAULT_DRAFT })
  const [unreadChats, setUnreadChats] = useState<Set<ShopId>>(new Set(['FH', 'TM', 'RG']))
  const searchRef = useRef<HTMLInputElement>(null)
  const unread = notes.filter((n) => n.unread).length
  const open = orders.filter((o) => o.stage < 5)

  const say = (text: string, link = false) => setToast({ text, link })
  const later = (what: string) => say(`${what} is the next screen we build. You can see it in the Figma prototype now.`, true)
  const go = (p: Page) => {
    if (p !== page) history.pushState(null, '', HASH[p])
    setPage(p); setQ(''); setBell(false); setMenu(false)
    window.scrollTo({ top: 0 })
  }
  const newOrder = (shop: ShopId = 'RG', lines?: Line[]) => {
    setDraft((d) => ({ key: d.key + 1, d: shop === 'RG' && !lines ? DEFAULT_DRAFT : { shop, lines: lines ?? [] } }))
    go('new')
  }

  useEffect(() => {
    const onPop = () => setPage(pageFromHash())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 4200)
    return () => clearTimeout(id)
  }, [toast])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setBell(false); setMenu(false) }
      const tag = (e.target as HTMLElement).tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); searchRef.current?.focus() }
    }
    const click = (e: MouseEvent) => {
      const el = e.target as HTMLElement
      if (!el.closest('.db-pop, .db-bell')) setBell(false)
      if (!el.closest('.db-menu, .db-user')) setMenu(false)
    }
    window.addEventListener('keydown', key)
    window.addEventListener('mousedown', click)
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('mousedown', click) }
  }, [])

  const advance = (id: string) => {
    const o = orders.find((x) => x.id === id)!
    const shop = SHOPS[o.shop].name
    const t = `Today, ${nowTime()}`
    const via = o.via.replace(' courier', '')
    setOrders((os) => os.map((x) => {
      if (x.id !== id) return x
      const times = [...x.times]
      if (x.stage <= 2) { times[1] ||= 'From stock'; times[2] ||= 'From stock'; times[3] = t; return { ...x, stage: 3, times, prog: 'Packing · started now' } }
      if (x.stage === 3) { times[3] ||= t; times[4] = `${t} · ${x.via}`; return { ...x, stage: 4, times, prog: `Sent today · ${via}` } }
      times[5] = `${t} · received by shop`
      const paid = x.pay.startsWith('Paid')
      return { ...x, stage: 5, times, prog: `Delivered today · ${paid ? 'Paid' : 'Due later'}`, payTone: paid ? 'g' : undefined }
    }))
    say(o.stage <= 2 ? `${id} is now packing.` : o.stage === 3 ? `${id} packed and sent. ${shop} got the ${o.via.toLowerCase()} details on WhatsApp.` : `${id} delivered. A thank-you message went to ${shop}.`)
  }

  const placeOrder = (p: Placed) => {
    const num = Math.max(...orders.map((o) => Number(o.id.slice(3)))) + 1
    const id = `KP-${num}`
    const l0 = p.lines[0]
    const d0 = DESIGNS[l0.d]
    const day = p.date.split(', ')[1]
    const o: Order = {
      id, shop: p.shop, design: l0.d, item: p.lines.length > 1 ? `${d0.name.replace(' · Sky', '')} + ${p.lines.length - 1} more` : d0.name.replace(' · Sky', ''),
      pcs: p.pcs, amt: p.amt, via: p.via, placed: 'Just now', stage: 0,
      times: [`16 Dec, ${nowTime()}`], next: ['', 'In queue', '', `Dispatch ${day}`, `${p.via} · ${day}`, 'Expected after dispatch'],
      prog: `New · dispatch ${day}`, pay: p.pay === 'UPI link' ? 'UPI link sent · not paid yet' : p.pay === 'Bank transfer' ? 'Bank details sent · not paid yet' : 'Credit · due in 30 days',
    }
    setOrders((os) => [o, ...os])
    setTab('open'); setPick(id)
    go('orders')
    say(`${id} confirmed. ${SHOPS[p.shop].name} got the order${p.pay === 'UPI link' ? ' and a UPI link' : ''} on WhatsApp.`)
  }

  const k = KPI[range]
  const pct = Math.round((k.sales / k.target) * 100)
  const recent = [...orders].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 4)
  const rows = recent.filter((o) => `${o.id} ${SHOPS[o.shop].name} ${o.item} ${statusOf(o.stage)}`.toLowerCase().includes(q.trim().toLowerCase()))
  const cnt = (f: (s: number) => boolean) => open.filter((o) => f(o.stage)).length
  const navPage = page === 'new' ? 'orders' : page === 'templates' ? 'messages' : page

  const HEAD: Record<Page, { h: ReactNode; p: ReactNode; ph: string }> = {
    home: { h: `${greet()}, ${first}`, p: <>Today: <b>2 orders</b> to dispatch · <b className="o">₹45,700</b> to receive</>, ph: 'Search shops, orders…' },
    orders: { h: 'Orders', p: `${open.length} open orders · ${cnt((s) => s === 3)} to dispatch today`, ph: 'Search orders, shops…' },
    new: { h: 'New order', p: <span className="crumb"><button onClick={() => go('orders')}>Orders</button> › New order</span>, ph: 'Search orders, shops…' },
    messages: { h: 'Messages', p: `${unreadChats.size} unread · all shop chats in one place`, ph: 'Search chats, shops…' },
    templates: { h: 'Message templates', p: 'Ready messages for shops · tap once to send', ph: 'Search templates…' },
  }
  const head = HEAD[page]

  return (
    <div className={`db${navOpen ? '' : ' closed'}`}>
      <aside className="db-nav" aria-label="Main menu">
        <div className="db-brand">
          <span className="db-logo" aria-hidden="true"><svg width="40" height="40" viewBox="0 0 82 82"><circle cx="41" cy="41" r="41" fill="#F2620F" /><circle cx="41" cy="41" r="31" fill="none" stroke="#231912" strokeWidth="3" strokeDasharray="7 5" /><circle cx="31.5" cy="31.5" r="5.6" fill="#231912" /><circle cx="50.5" cy="31.5" r="5.6" fill="#231912" /><circle cx="31.5" cy="50.5" r="5.6" fill="#231912" /><circle cx="50.5" cy="50.5" r="5.6" fill="#231912" /></svg></span>
          <span className="db-name"><b>Kuppayam</b><em>Wholesale</em></span>
          <button className="db-fold" onClick={() => setNavOpen((v) => !v)} aria-label={navOpen ? 'Close side menu' : 'Open side menu'} aria-expanded={navOpen}>
            {navOpen ? <Collapse size={16} /> : <Expand size={16} />}
          </button>
        </div>
        <span className="db-sec">MENU</span>
        <nav>
          {NAV.map((n) => {
            const badge = n.id === 'orders' ? open.length : n.id === 'messages' ? unreadChats.size : n.badge
            const here = n.id === navPage
            return (
              <button key={n.id} className={`db-item${here ? ' on' : ''}${n.isNew ? ' ai' : ''}`} title={navOpen ? undefined : n.label}
                aria-current={here ? 'page' : undefined} onClick={() => (n.id === 'home' || n.id === 'orders' || n.id === 'messages' ? go(n.id as Page) : later(n.label))}>
                <n.icon size={19} />
                <span className="lbl">{n.label}</span>
                {!!badge && <span className="cnt">{badge}</span>}
                {n.isNew && <span className="new">New</span>}
              </button>
            )
          })}
        </nav>
        <div className="db-navfoot">
          <button className="db-item" title={navOpen ? undefined : 'Settings'} onClick={() => later('Settings')}><Gear size={19} /><span className="lbl">Settings</span></button>
          <button className="db-item" title={navOpen ? undefined : 'Help'} onClick={() => later('Help')}><Help size={19} /><span className="lbl">Help</span></button>
        </div>
      </aside>

      <main className="db-main" key={page}>
        <header className="db-top">
          <div className="db-hi">
            <h1>{head.h}</h1>
            <p>{head.p}</p>
          </div>
          <label className="db-search">
            <Search size={18} />
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={head.ph} aria-label={head.ph.replace('…', '')} />
            <kbd>/</kbd>
          </label>
          <div className="db-actions">
            <button className={`db-bell${bell ? ' on' : ''}`} onClick={() => { setBell((v) => !v); setMenu(false) }} aria-label={`Notifications, ${unread} new`} aria-expanded={bell}>
              <Bell size={19} />{unread > 0 && <i />}
            </button>
            {bell && (
              <div className={`db-pop${page === 'new' ? ' nonew' : ''}`} role="dialog" aria-label="Notifications">
                <div className="db-pophead">
                  <b>Notifications</b>{unread > 0 && <span className="pill">{unread} new</span>}
                  <button onClick={() => setNotes((ns) => ns.map((n) => ({ ...n, unread: false })))} disabled={unread === 0}>Mark all read</button>
                </div>
                <ul>
                  {notes.map((n, i) => (
                    <li key={n.title} className={n.unread ? 'unread' : ''}>
                      <button onClick={() => setNotes((ns) => ns.map((x, j) => (j === i ? { ...x, unread: false } : x)))}>
                        <span className={`ic ${n.tone}`}><n.icon size={16} /></span>
                        <span className="tx"><b>{n.title}</b><em>{n.body}</em></span>
                        <span className="wh">{n.when}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <button className="db-popall" onClick={() => { setBell(false); later('All notifications') }}>See all notifications</button>
              </div>
            )}
            {page !== 'new' && <button className="db-new" onClick={() => newOrder()}><Plus size={17} /> New order</button>}
            <button className="db-user" onClick={() => { setMenu((v) => !v); setBell(false) }} aria-expanded={menu} aria-haspopup="menu">
              <span className="av">{ini}</span>
              <span className="who"><b>{name.trim() || 'Ahnas K'}</b><em>Sales staff</em></span>
              <Down size={16} />
            </button>
            {menu && (
              <div className="db-menu" role="menu">
                <button role="menuitem" onClick={() => { setMenu(false); later('Settings') }}><Gear size={16} /> Settings</button>
                <button role="menuitem" onClick={onRestart}><Expand size={16} /> Start onboarding again</button>
              </div>
            )}
          </div>
        </header>

        {page === 'orders' && <Orders orders={orders} q={q} tab={tab} setTab={(t) => { setTab(t); if (t === 'delivered' && pick && orders.find((o) => o.id === pick)?.stage !== 5) setPick('KP-1043'); if (t === 'open' && pick && orders.find((o) => o.id === pick)?.stage === 5) setPick('KP-1044') }} pick={pick} setPick={setPick} advance={advance} say={say} />}
        {page === 'new' && <NewOrder key={draft.key} draft={draft.d} onConfirm={placeOrder} say={say} />}
        {(page === 'messages' || page === 'templates') && (
          <>
            <div className="pg-bar">
              <div className="pg-tabs db-tabs" role="tablist" aria-label="Messages">
                <button role="tab" aria-selected={page === 'messages'} className={page === 'messages' ? 'on' : ''} onClick={() => go('messages')}>Chats<span className="n">{unreadChats.size}</span></button>
                <button role="tab" aria-selected={page === 'templates'} className={page === 'templates' ? 'on' : ''} onClick={() => go('templates')}>Templates<span className="n">5</span></button>
              </div>
              {page === 'templates' && <button className="db-dark auto" onClick={() => say('Pick a ready template and change the words, or ask the office to add a new one.')}><Plus size={17} /> New template</button>}
            </div>
            <Messages q={q} setQ={setQ} tab={page === 'messages' ? 'chats' : 'templates'} unread={unreadChats} phone={phone}
              markRead={(id) => setUnreadChats((s) => { const n = new Set(s); n.delete(id); return n })} newOrder={newOrder} say={say} />
          </>
        )}
        {page === 'home' && <>

        <div className="db-range">
          <span>{k.label}</span>
          <div className="db-tabs" role="tablist" aria-label="Time range">
            {(['today', 'week', 'month'] as Range[]).map((r) => (
              <button key={r} role="tab" aria-selected={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>
                {r === 'today' ? 'Today' : r === 'week' ? 'This week' : 'This month'}
              </button>
            ))}
          </div>
        </div>

        <section className="db-kpis" key={range}>
          <div className="kpi hero">
            <span className="kh">Sales <Trend size={18} /></span>
            <b>{inr(k.sales)}</b>
            <em><span className="o">{pct}%</span> of {inr(k.target)} target</em>
            <span className="bar"><i style={{ width: `${Math.min(pct, 100)}%` }} /></span>
          </div>
          <div className="kpi"><span className="kh">Pcs sold <Shirt size={18} /></span><b>{k.pcs.toLocaleString('en-IN')} pcs</b><em>{k.pcsSub}</em></div>
          <div className="kpi"><span className="kh">Open orders <Cube size={18} /></span><b>{open.length}</b><em>{cnt((x) => x === 4)} on the way · {cnt((x) => x === 3)} packing · {cnt((x) => x <= 2)} new</em></div>
          <div className="kpi"><span className="kh">Payments due <Wallet size={18} /></span><b>₹64,100</b><em><span className="r">₹27.3k overdue</span> · 3 shops</em></div>
        </section>

        <section className="db-row2">
          <SalesChart />
          <div className="dcard disp">
            <div className="ch"><div><h2>Today's dispatch</h2><p>3 orders · 1 sent</p></div><button className="lnk" onClick={() => { setTab('open'); go('orders') }}>All <Right size={14} /></button></div>
            <ol>
              {DISPATCH.map((d) => (
                <li key={d.shop} className={d.status.toLowerCase()}>
                  <span className="dot" />
                  <div><b>{d.shop}</b> <span className="pl">{d.place}</span><em>{d.meta}</em><strong>{d.when}</strong></div>
                  <span className={`st ${d.status.toLowerCase()}`}>{d.status}</span>
                </li>
              ))}
            </ol>
            <button className="db-dark" onClick={() => say('Tracking links for Style Point, Royal Gents and Trend Mens are ready to send on WhatsApp.')}><Send size={16} /> Share tracking on WhatsApp</button>
          </div>
          <div className="dcard designs">
            <div className="ch"><div><h2>Top designs</h2><p>This month · pcs sold &amp; stock</p></div><button className="lnk" onClick={() => later('Catalogue')}>Catalogue <Right size={14} /></button></div>
            <ul>
              {TOP.map((d) => (
                <li key={d.name}>
                  <img src={`/dash/${d.img}.webp`} alt="" width={48} height={48} />
                  <div><b>{d.name}</b><em>{d.sub}</em></div>
                  <div className="rt">
                    <span className={d.low ? 'low' : ''}>{d.stock}</span>
                    <button aria-label={`Share ${d.name} with shops`} onClick={() => say(`${d.name} is ready to share with your 4 shops on WhatsApp.`)}><Send size={14} /></button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="db-row3">
          <div className="dcard orders">
            <div className="ch"><div><h2>Recent orders</h2><p>Latest orders from your shops</p></div><button className="lnk" onClick={() => go('orders')}>View all <Right size={14} /></button></div>
            <table>
              <thead><tr><th>Order</th><th>Shop</th><th>Items</th><th>Quantity</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id} className="click" onClick={() => { setTab(o.stage === 5 ? 'delivered' : 'open'); setPick(o.id); go('orders') }}>
                    <td><b>#{o.id}</b><em>{o.placed}</em></td>
                    <td><span className="ini">{o.shop}</span>{SHOPS[o.shop].name}</td>
                    <td><img src={`/dash/${DESIGNS[o.design].img}.webp`} alt="" width={32} height={32} />{o.item}</td>
                    <td><b>{o.pcs} pcs</b> <span className="set">{sizeRange(o.design)} set</span></td>
                    <td><b>{inr(o.amt)}</b></td>
                    <td><span className={`st ${statusOf(o.stage).toLowerCase().replace(/ /g, '-')}`}>{statusOf(o.stage)}</span></td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={6} className="none">No orders match “{q}”.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="dcard dues">
            <div className="ch"><div><h2>Payments due</h2><p>₹64,100 from 3 shops · credit</p></div><button className="more" aria-label="More options" onClick={() => later('Payments')}><Dots size={18} /></button></div>
            <ul>
              {DUES.map((d) => (
                <li key={d.shop}>
                  <span className="ic"><Store size={16} /></span>
                  <div className="who"><b>{d.shop}</b><em className={d.late ? 'r' : ''}>{d.note}</em></div>
                  <div className="amt"><b>{d.amt}</b>
                    <button className={reminded.has(d.shop) ? 'done' : ''} disabled={reminded.has(d.shop)} onClick={() => setReminded((s) => new Set(s).add(d.shop))}>
                      {reminded.has(d.shop) ? <><Tick size={13} /> Sent</> : <><Chat size={13} /> Remind</>}
                    </button>
                  </div>
                  <span className="bar"><i style={{ width: `${d.pct}%` }} /></span>
                  <span className="use">{d.used}<b className={d.pct > 50 ? 'r' : ''}>{d.pct}% used</b></span>
                </li>
              ))}
            </ul>
            <button className="db-dark" disabled={reminded.size === DUES.length} onClick={() => { setReminded(new Set(DUES.map((d) => d.shop))); say('Reminders sent to Royal Gents, Fashion Hub and Style Point on WhatsApp.') }}>
              {reminded.size === DUES.length ? 'All reminders sent' : 'Remind all on WhatsApp'}
            </button>
          </div>
        </section>
        </>}
      </main>

      {toast && (
        <div className="db-toast" role="status">
          <span>{toast.text}</span>
          {toast.link && <a href={prototypeUrl} target="_blank" rel="noreferrer">Open prototype <External size={13} /></a>}
          <button aria-label="Close" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  )
}

function SalesChart() {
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
