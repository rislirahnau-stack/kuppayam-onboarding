import { useEffect, useRef, useState } from 'react'
import { Grid, Cube, Bubble, Cart, Wallet, Hanger, Store, Chart, Spark, Gear, Help, Search, Bell, Plus, Down, Right, Trend, Shirt, Send, Chat, Link, Bars, Tick, Dots, Collapse, Expand, External } from './icons'
import { type ReactNode } from 'react'
import Orders, { type Tab } from './Orders'
import NewOrder, { type Draft, type Line, type Placed } from './NewOrder'
import Messages from './Messages'
import SalesChart from './Chart'
import Shops, { ShopDetail } from './Shops'
import Payments, { RECEIVED_START, type Got } from './Payments'
import Catalogue from './Catalogue'
import Stock from './Stock'
import Sales from './Sales'
import Settings from './Settings'
import HelpPage from './Help'
import AiDesign from './AiDesign'
import AddShop, { type NewShop } from './AddShop'
import AddDesign, { type NewDesign } from './AddDesign'
import { pic, DESIGNS, DESIGN_IDS, ORDERS, SHOPS, SHOP_IDS, STOCK, inr, nowTime, sizeRange, statusOf, type Order, type ShopId } from './data'
import { PAID_SHOPS, RECEIVED, dbMarkPaid, dbSaveDesign, dbSaveOrder, dbSaveShop, dbSaveStock, dbUpdateOrder } from './db'
import './dashboard.css'
import './pages.css'
import './more.css'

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

type Page = 'home' | 'orders' | 'new' | 'messages' | 'templates' | 'shops' | 'shop' | 'payments' | 'catalogue' | 'stock' | 'sales' | 'settings' | 'help' | 'ai' | 'addshop' | 'adddesign'
const HASH: Record<Page, string> = { home: '#/dashboard', orders: '#/orders', new: '#/orders/new', messages: '#/messages', templates: '#/messages/templates', shops: '#/shops', shop: '#/shops/', payments: '#/payments', catalogue: '#/catalogue', stock: '#/stock', sales: '#/sales', settings: '#/settings', help: '#/help', ai: '#/ai-design', addshop: '#/shops/new', adddesign: '#/catalogue/new' }
const SHOP_RE = /^#\/shops\/([A-Z]{2}\d*)$/
const pageFromHash = (): Page => {
  const h = location.hash
  if (h.startsWith('#/orders/new')) return 'new'
  if (h.startsWith('#/orders')) return 'orders'
  if (h.startsWith('#/messages/templates')) return 'templates'
  if (h.startsWith('#/messages')) return 'messages'
  if (h.startsWith('#/shops/new')) return 'addshop'
  if (h.startsWith('#/catalogue/new')) return 'adddesign'
  if (SHOP_RE.test(h)) return 'shop'
  for (const p of ['shops', 'payments', 'catalogue', 'stock', 'sales', 'settings', 'help'] as Page[]) if (h.startsWith(HASH[p])) return p
  if (h.startsWith('#/ai-design')) return 'ai'
  return 'home'
}
const shopFromHash = (): ShopId => { const id = SHOP_RE.exec(location.hash)?.[1]; return id && SHOPS[id] ? id : 'FH' }
const DEFAULT_DRAFT: Draft = { shop: 'RG', lines: [{ d: 'navy', sets: 10 }, { d: 'kasavu', sets: 15 }] }

export default function Dashboard({ name, phone, email, area, userId, prototypeUrl, onRestart, welcome }: { name: string; phone: string; email?: string; area?: string; userId?: string; prototypeUrl: string; onRestart: () => void; welcome?: string }) {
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
  const [shopId, setShopId] = useState<ShopId>(shopFromHash)
  const [shopsStart, setShopsStart] = useState<'all' | 'follow' | 'credit'>('all')
  const [paid, setPaid] = useState<Set<ShopId>>(() => new Set(PAID_SHOPS))
  const [got, setGot] = useState<Got[]>(() => [...RECEIVED, ...RECEIVED_START])
  const [stock, setStock] = useState(STOCK)
  // Save stock changes online: sizes edited, production started or moved on.
  const lastStock = useRef(stock)
  useEffect(() => {
    const before = lastStock.current
    lastStock.current = stock
    if (before === stock) return
    for (const id of Object.keys(stock)) {
      if (!before[id] || before[id] === stock[id]) continue // new designs are saved with the design
      if (JSON.stringify(before[id].sizes) !== JSON.stringify(stock[id].sizes) || JSON.stringify(before[id].making) !== JSON.stringify(stock[id].making)) dbSaveStock(id, stock[id]).then(saveFail)
    }
  }, [stock]) // eslint-disable-line react-hooks/exhaustive-deps
  const [catStart, setCatStart] = useState<string>('navy')
  const [, bump] = useState(0)
  const searchRef = useRef<HTMLInputElement>(null)
  const keyRef = useRef({ newOrder: () => {}, messages: () => {} })
  const unread = notes.filter((n) => n.unread).length
  const open = orders.filter((o) => o.stage < 5)

  const say = (text: string, link = false) => setToast({ text, link })
  useEffect(() => { if (welcome) setToast({ text: welcome }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const later = (what: string) => say(`${what} is the next screen we build. You can see it in the Figma prototype now.`, true)
  const go = (p: Page, id?: ShopId) => {
    const url = p === 'shop' ? HASH.shop + (id ?? shopId) : HASH[p]
    if (url !== location.hash) history.pushState(null, '', url)
    if (p === 'shop' && id) setShopId(id)
    if (p === 'shops') setShopsStart('all')
    setPage(p); setQ(''); setBell(false); setMenu(false)
    window.scrollTo({ top: 0 })
  }
  const newOrder = (shop: ShopId = 'RG', lines?: Line[]) => {
    setDraft((d) => ({ key: d.key + 1, d: shop === 'RG' && !lines ? DEFAULT_DRAFT : { shop, lines: lines ?? [] } }))
    go('new')
  }

  keyRef.current = { newOrder: () => newOrder(), messages: () => go('messages') }

  useEffect(() => {
    const onPop = () => { setPage(pageFromHash()); setShopId(shopFromHash()) }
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
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); setNavOpen((v) => !v); return }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() === 'n') { e.preventDefault(); keyRef.current.newOrder() }
      if (e.key.toLowerCase() === 'm') { e.preventDefault(); keyRef.current.messages() }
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

  const openShop = (id: ShopId) => go('shop', id)
  const markPaid = (id: ShopId) => {
    const d = SHOPS[id].due
    setPaid((x) => new Set(x).add(id))
    if (d) dbMarkPaid(id, d.amt).then(saveFail)
    if (d) setGot((g) => [{ shop: id, amt: d.amt, how: 'UPI · marked by you', when: 'Just now' }, ...g])
  }
  // Phone: the bottom menu scrolls sideways, so keep the current page's item in view.
  useEffect(() => { document.querySelector('.db-nav .db-item.on')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [page])
  const saveFail = (e: string | null) => { if (e) setToast({ text: `Not saved online: ${e}` }) }
  const saveShop = ({ id, shop, sendLink }: NewShop) => {
    SHOPS[id] = shop
    SHOP_IDS.unshift(id)
    dbSaveShop(id, shop).then(saveFail)
    bump((n) => n + 1)
    go('shop', id)
    say(sendLink ? `${shop.name} saved. Welcome message with the shop link is ready to send on WhatsApp.` : `${shop.name} saved to your shops.`)
  }
  const saveDesign = ({ id, d, s, share }: NewDesign) => {
    DESIGNS[id] = d
    DESIGN_IDS.unshift(id)
    setStock((x) => ({ ...x, [id]: s }))
    dbSaveDesign(id, d, s).then(saveFail)
    setCatStart(id)
    go('catalogue')
    say(share ? `${d.name} added. The new-arrival message is ready to send to shops on WhatsApp.` : `${d.name} added to the catalogue.`)
  }
  const message = (id: ShopId) => { setUnreadChats((x) => { const n = new Set(x); n.delete(id); return n }); go('messages') }
  const dueLeft = (['RG', 'FH', 'SP'] as ShopId[]).filter((id) => !paid.has(id)).reduce((a, id) => a + (SHOPS[id].due?.amt ?? 0), 0)

  const advance = (id: string) => {
    const o = orders.find((x) => x.id === id)!
    const shop = SHOPS[o.shop].name
    const t = `Today, ${nowTime()}`
    const via = o.via.replace(' courier', '')
    const next = ((x: Order): Order => {
      const times = [...x.times]
      if (x.stage <= 2) { times[1] ||= 'From stock'; times[2] ||= 'From stock'; times[3] = t; return { ...x, stage: 3, times, prog: 'Packing · started now' } }
      if (x.stage === 3) { times[3] ||= t; times[4] = `${t} · ${x.via}`; return { ...x, stage: 4, times, prog: `Sent today · ${via}` } }
      times[5] = `${t} · received by shop`
      const paid = x.pay.startsWith('Paid')
      return { ...x, stage: 5, times, prog: `Delivered today · ${paid ? 'Paid' : 'Due later'}`, payTone: paid ? 'g' : undefined }
    })(o)
    setOrders((os) => os.map((x) => (x.id === id ? next : x)))
    dbUpdateOrder(next).then(saveFail)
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
    dbSaveOrder(o).then(saveFail)
    setTab('open'); setPick(id)
    go('orders')
    say(`${id} confirmed. ${SHOPS[p.shop].name} got the order${p.pay === 'UPI link' ? ' and a UPI link' : ''} on WhatsApp.`)
  }

  const k = KPI[range]
  const pct = Math.round((k.sales / k.target) * 100)
  const recent = [...orders].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 4)
  const rows = recent.filter((o) => `${o.id} ${SHOPS[o.shop].name} ${o.item} ${statusOf(o.stage)}`.toLowerCase().includes(q.trim().toLowerCase()))
  const cnt = (f: (s: number) => boolean) => open.filter((o) => f(o.stage)).length
  const navPage = page === 'new' ? 'orders' : page === 'templates' ? 'messages' : page === 'shop' || page === 'addshop' ? 'shops' : page === 'adddesign' ? 'catalogue' : page

  const HEAD: Record<Page, { h: ReactNode; p: ReactNode; ph: string }> = {
    home: { h: `${greet()}, ${first}`, p: <>Today: <b>2 orders</b> to dispatch · <b className="o">₹45,700</b> to receive</>, ph: 'Search shops, orders…' },
    orders: { h: 'Orders', p: `${open.length} open orders · ${cnt((s) => s === 3)} to dispatch today`, ph: 'Search orders, shops…' },
    new: { h: 'New order', p: <span className="crumb"><button onClick={() => go('orders')}>Orders</button> › New order</span>, ph: 'Search orders, shops…' },
    messages: { h: 'Messages', p: `${unreadChats.size} unread · all shop chats in one place`, ph: 'Search chats, shops…' },
    templates: { h: 'Message templates', p: 'Ready messages for shops · tap once to send', ph: 'Search templates…' },
    shops: { h: 'Shops', p: `${SHOP_IDS.length} shops · ${SHOP_IDS.filter((id) => SHOPS[id].idle).length} need follow up`, ph: 'Search shops, places…' },
    addshop: { h: 'Add shop', p: 'New shop for orders and credit', ph: 'Search shops, places…' },
    adddesign: { h: 'Add design', p: 'New design for the shop link', ph: 'Search designs, codes…' },
    shop: { h: SHOPS[shopId].name, p: <span className="crumb"><button onClick={() => go('shops')}>Shops</button> › {SHOPS[shopId].name}</span>, ph: 'Search shops, places…' },
    payments: { h: 'Payments', p: <>{dueLeft ? <><b className="o">{inr(dueLeft)}</b> to receive · {(['RG', 'FH', 'SP'] as ShopId[]).filter((id) => !paid.has(id)).length} shops</> : 'All payments collected'}</>, ph: 'Search shops, bills…' },
    catalogue: { h: 'Catalogue', p: `${DESIGN_IDS.length} designs · share with shops on WhatsApp`, ph: 'Search designs…' },
    stock: { h: 'Stock', p: 'Pieces ready in the godown · by size', ph: 'Search designs…' },
    sales: { h: 'My sales', p: <>December · <b>82%</b> of monthly target</>, ph: 'Search shops, designs…' },
    settings: { h: 'Settings', p: 'Your profile, alerts and billing', ph: 'Search settings…' },
    help: { h: 'Help', p: 'Answers, guides and support', ph: 'Search help…' },
    ai: { h: 'AI Design', p: 'Ideas from shop chats and sales · made for you', ph: 'Search ideas…' },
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
                aria-current={here ? 'page' : undefined} onClick={() => go(n.id as Page)}>
                <n.icon size={19} />
                <span className="lbl">{n.label}</span>
                {!!badge && <span className="cnt">{badge}</span>}
                {n.isNew && <span className="new">New</span>}
              </button>
            )
          })}
        </nav>
        <div className="db-navfoot">
          <button className="db-item" title={navOpen ? undefined : 'Settings'} onClick={() => go('settings')}><Gear size={19} /><span className="lbl">Settings</span></button>
          <button className="db-item" title={navOpen ? undefined : 'Help'} onClick={() => go('help')}><Help size={19} /><span className="lbl">Help</span></button>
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
                <button role="menuitem" onClick={() => { setMenu(false); go('settings') }}><Gear size={16} /> Settings</button>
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
        {page === 'shops' && <Shops key={shopsStart} orders={orders} q={q} open={openShop} say={say} addShop={() => go('addshop')} paid={paid} start={shopsStart} />}
        {page === 'shop' && <ShopDetail key={shopId} id={shopId} orders={orders} say={say} newOrder={(s) => newOrder(s)} message={message} paid={paid} markPaid={markPaid} />}
        {page === 'payments' && <Payments q={q} paid={paid} got={got} markPaid={markPaid} say={say} open={openShop} />}
        {page === 'catalogue' && <Catalogue key={catStart} stock={stock} q={q} say={say} addDesign={() => go('adddesign')} newOrder={newOrder} start={catStart} />}
        {page === 'stock' && <Stock stock={stock} setStock={setStock} q={q} say={say} />}
        {page === 'sales' && <Sales orders={orders} open={open.length} toGet={dueLeft} got={221900 + got.filter((g) => g.when === 'Just now').reduce((a, g) => a + g.amt, 0)} say={say} follow={() => { go('shops'); setShopsStart('follow') }} />}
        {page === 'settings' && <Settings name={name} phone={phone} email={email} area={area} userId={userId} nextBill={`KP-${Math.max(...orders.map((o) => Number(o.id.slice(3)))) + 1}`} say={say} onLogout={onRestart} templates={() => go('templates')} />}
        {page === 'help' && <HelpPage q={q} go={(g) => go(g as Page)} say={say} />}
        {page === 'ai' && <AiDesign q={q} say={say} newOrder={newOrder} />}
        {page === 'addshop' && <AddShop me={name.trim() || 'Ahnas K'} say={say} onCancel={() => go('shops')} onSave={saveShop} />}
        {page === 'adddesign' && <AddDesign stock={stock} say={say} onCancel={() => go('catalogue')} onSave={saveDesign} openAi={() => go('ai')} />}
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
            <div className="ch"><div><h2>Top designs</h2><p>This month · pcs sold &amp; stock</p></div><button className="lnk" onClick={() => go('catalogue')}>Catalogue <Right size={14} /></button></div>
            <ul>
              {TOP.map((d) => (
                <li key={d.name}>
                  <img src={pic(d.img, 'dash')} alt="" width={48} height={48} />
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
                    <td><img src={pic(DESIGNS[o.design].img, 'dash')} alt="" width={32} height={32} />{o.item}</td>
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
            <div className="ch"><div><h2>Payments due</h2><p>₹64,100 from 3 shops · credit</p></div><button className="more" aria-label="More options" onClick={() => go('payments')}><Dots size={18} /></button></div>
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
