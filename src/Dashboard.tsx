import { useEffect, useMemo, useRef, useState, type ReactNode, type SVGProps } from 'react'
import './dashboard.css'

/* Figma "✅ FINAL pages": 01 Dashboard (side nav open), 02 (side nav closed), 03 (notifications open). */

type P = SVGProps<SVGSVGElement> & { size?: number }
function I({ size = 18, children, ...rest }: P & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>
  )
}
const Grid = (p: P) => <I {...p}><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></I>
const Cube = (p: P) => <I {...p}><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></I>
const Bubble = (p: P) => <I {...p}><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z" /><path d="M9 11h6M9 14h4" /></I>
const Cart = (p: P) => <I {...p}><path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H7" /><circle cx="9.5" cy="19" r="1.3" /><circle cx="17" cy="19" r="1.3" /></I>
const Wallet = (p: P) => <I {...p}><rect x="3.5" y="6" width="17" height="13" rx="2.5" /><path d="M3.5 9.5h17M16 14h1.5" /><path d="M6 6l9-2.5 1 2.5" /></I>
const Hanger = (p: P) => <I {...p}><path d="M12 8.5a2 2 0 1 1 2-2" /><path d="M12 8.5v1L3.5 16a1.2 1.2 0 0 0 .7 2.2h15.6a1.2 1.2 0 0 0 .7-2.2L12 9.5" /></I>
const Store = (p: P) => <I {...p}><path d="M3 20h18M5 20V10h14v10M3.5 10l2-5h13l2 5" /><path d="M9 20v-5h6v5M8 13h.01M16 13h.01" /></I>
const Chart = (p: P) => <I {...p}><path d="M4 4v16h16" /><path d="M7 15l4-4 3 3 5-6" /></I>
const Spark = (p: P) => <I {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" /></I>
const Gear = (p: P) => <I {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" /></I>
const Help = (p: P) => <I {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.3M12 17h.01" /></I>
const Search = (p: P) => <I {...p}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></I>
const Bell = (p: P) => <I {...p}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></I>
const Plus = (p: P) => <I {...p}><path d="M12 5v14M5 12h14" /></I>
const Down = (p: P) => <I {...p}><path d="M6 9l6 6 6-6" /></I>
const Right = (p: P) => <I {...p}><path d="M5 12h14M13 6l6 6-6 6" /></I>
const Trend = (p: P) => <I {...p}><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></I>
const Shirt = (p: P) => <I {...p}><path d="M8 3.5L3.5 6.5l2 4 2-1V20h9V9.5l2 1 2-4L16 3.5c-.5 1.5-2 2.5-4 2.5s-3.5-1-4-2.5z" /></I>
const Send = (p: P) => <I {...p}><path d="M21 3L10 14M21 3l-6.5 18-4.5-7-7-4.5z" /></I>
const Chat = (p: P) => <I {...p}><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z" /></I>
const Link = (p: P) => <I {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></I>
const Bars = (p: P) => <I {...p}><path d="M7 17v-4M12 17V8M17 17v-7" /></I>
const Tick = (p: P) => <I {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></I>
const Dots = (p: P) => <I {...p}><circle cx="6" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="18" cy="12" r="1" fill="currentColor" /></I>
const Collapse = (p: P) => <I {...p}><path d="M13 7l-5 5 5 5M18 7l-5 5 5 5" /></I>
const Expand = (p: P) => <I {...p}><path d="M6 7l5 5-5 5M11 7l5 5-5 5" /></I>
const External = (p: P) => <I {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></I>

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
const DESIGNS = [
  { name: 'Navy polo', sub: '320 sold · XL low', stock: '24 left', low: true, img: 'navy' },
  { name: 'Kasavu border tee', sub: '280 sold · all sizes', stock: 'In stock', low: false, img: 'white' },
  { name: 'Olive crew tee', sub: '190 sold · L low', stock: '18 left', low: true, img: 'olive' },
]
const ORDERS = [
  { id: '#KP-1047', when: 'Today · Shop link', shop: 'Trend Mens', ini: 'TM', item: 'Kasavu tees', img: 'white', qty: '100 pcs', set: 'S–XL set', amt: '₹26,000', status: 'New' },
  { id: '#KP-1046', when: 'Yesterday · Shop link', shop: 'Style Point', ini: 'SP', item: 'Printed tees', img: 'printed', qty: '80 pcs', set: 'S–XL set', amt: '₹18,400', status: 'Delivered' },
  { id: '#KP-1045', when: 'Yesterday, 4:15 PM', shop: 'Fashion Hub', ini: 'FH', item: 'Polo tees', img: 'navy', qty: '120 pcs', set: 'S–XXL set', amt: '₹38,400', status: 'On the way' },
  { id: '#KP-1044', when: 'Yesterday, 11:02 AM', shop: 'Royal Gents', ini: 'RG', item: 'Formal shirts', img: 'formal', qty: '60 pcs', set: 'M–XL set', amt: '₹16,800', status: 'Packing' },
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

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }

export default function Dashboard({ name, prototypeUrl, onRestart }: { name: string; prototypeUrl: string; onRestart: () => void }) {
  const first = name.trim().split(/\s+/)[0] || 'Ahnas'
  const ini = name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'AK'
  const [navOpen, setNavOpen] = useState(true)
  const [range, setRange] = useState<Range>('month')
  const [bell, setBell] = useState(false)
  const [menu, setMenu] = useState(false)
  const [notes, setNotes] = useState(NOTES)
  const [q, setQ] = useState('')
  const [reminded, setReminded] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<{ text: string; link?: boolean } | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const unread = notes.filter((n) => n.unread).length

  const say = (text: string, link = false) => setToast({ text, link })
  const later = (what: string) => say(`${what} is the next screen we build. You can see it in the Figma prototype now.`, true)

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

  const k = KPI[range]
  const pct = Math.round((k.sales / k.target) * 100)
  const rows = ORDERS.filter((o) => (o.id + o.shop + o.item + o.status).toLowerCase().includes(q.trim().toLowerCase()))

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
          {NAV.map((n) => (
            <button key={n.id} className={`db-item${n.id === 'home' ? ' on' : ''}${n.isNew ? ' ai' : ''}`} title={navOpen ? undefined : n.label}
              aria-current={n.id === 'home' ? 'page' : undefined} onClick={() => n.id !== 'home' && later(n.label)}>
              <n.icon size={19} />
              <span className="lbl">{n.label}</span>
              {n.badge && <span className="cnt">{n.badge}</span>}
              {n.isNew && <span className="new">New</span>}
            </button>
          ))}
        </nav>
        <div className="db-navfoot">
          <button className="db-item" title={navOpen ? undefined : 'Settings'} onClick={() => later('Settings')}><Gear size={19} /><span className="lbl">Settings</span></button>
          <button className="db-item" title={navOpen ? undefined : 'Help'} onClick={() => later('Help')}><Help size={19} /><span className="lbl">Help</span></button>
        </div>
      </aside>

      <main className="db-main">
        <header className="db-top">
          <div className="db-hi">
            <h1>{greet()}, {first}</h1>
            <p>Today: <b>2 orders</b> to dispatch · <b className="o">₹45,700</b> to receive</p>
          </div>
          <label className="db-search">
            <Search size={18} />
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shops, orders…" aria-label="Search shops and orders" />
            <kbd>/</kbd>
          </label>
          <div className="db-actions">
            <button className={`db-bell${bell ? ' on' : ''}`} onClick={() => { setBell((v) => !v); setMenu(false) }} aria-label={`Notifications, ${unread} new`} aria-expanded={bell}>
              <Bell size={19} />{unread > 0 && <i />}
            </button>
            {bell && (
              <div className="db-pop" role="dialog" aria-label="Notifications">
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
            <button className="db-new" onClick={() => later('New order')}><Plus size={17} /> New order</button>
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
          <div className="kpi"><span className="kh">Open orders <Cube size={18} /></span><b>5</b><em>2 on the way · 2 packing · 1 new</em></div>
          <div className="kpi"><span className="kh">Payments due <Wallet size={18} /></span><b>₹64,100</b><em><span className="r">₹27.3k overdue</span> · 3 shops</em></div>
        </section>

        <section className="db-row2">
          <SalesChart />
          <div className="dcard disp">
            <div className="ch"><div><h2>Today's dispatch</h2><p>3 orders · 1 sent</p></div><button className="lnk" onClick={() => later('Dispatch')}>All <Right size={14} /></button></div>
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
              {DESIGNS.map((d) => (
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
            <div className="ch"><div><h2>Recent orders</h2><p>Latest orders from your shops</p></div><button className="lnk" onClick={() => later('Orders')}>View all <Right size={14} /></button></div>
            <table>
              <thead><tr><th>Order</th><th>Shop</th><th>Items</th><th>Quantity</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id}>
                    <td><b>{o.id}</b><em>{o.when}</em></td>
                    <td><span className="ini">{o.ini}</span>{o.shop}</td>
                    <td><img src={`/dash/${o.img}.webp`} alt="" width={32} height={32} />{o.item}</td>
                    <td><b>{o.qty}</b> <span className="set">{o.set}</span></td>
                    <td><b>{o.amt}</b></td>
                    <td><span className={`st ${o.status.toLowerCase().replace(/ /g, '-')}`}>{o.status}</span></td>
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
