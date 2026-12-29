// Supabase connection. Without the two VITE_SUPABASE_* keys the app runs in demo mode
// (local data only, any email works), so local work and old previews keep working.
import { createClient, type Session } from '@supabase/supabase-js'
import { DESIGNS, DESIGN_IDS, ORDERS, SHOPS, SHOP_IDS, STOCK, type Order, type Shop } from './data'
import type { StockMap } from './Catalogue'
import type { Got } from './Payments'

// Payments saved online: shops whose due was marked paid, and money received (newest first).
export const PAID_SHOPS = new Set<string>()
export const RECEIVED: Got[] = []
const when = (iso: string) => {
  const d = new Date(iso), today = new Date()
  return d.toDateString() === today.toDateString() ? 'Today' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
// Demo link (#/demo): the full three-screen onboarding for showing the app to others.
// No sign-in and nothing saved online; it lasts until the tab is closed.
const demo = (() => {
  if (typeof window === 'undefined') return false
  if (/^#\/demo\b/.test(location.hash)) {
    sessionStorage.setItem('kp-demo', '1')
    history.replaceState(null, '', location.pathname)
  }
  return sessionStorage.getItem('kp-demo') === '1'
})()
export const isDemo = demo
export const supabase = url && key && !demo ? createClient(url, key, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } }) : null
export const live = !!supabase

export type Staff = { id: string; full_name: string; district: string | null; email: string | null }

// Email sign-in: Supabase emails a 6-digit code (the email template shows {{ .Token }}).
export async function sendLink(email: string) {
  if (!supabase) return null
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } })
  return error ? (/rate|seconds/i.test(error.message) ? 'Too many emails. Please wait a minute and try again.' : error.message) : null
}

// Google: leaves for Google and comes back to this page with ?code=, picked up on load.
export async function googleSignIn() {
  if (!supabase) return null
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })
  return error ? (/not enabled|provider/i.test(error.message) ? 'Google sign-in is not set up yet. Please use your email for now.' : error.message) : null
}

export async function verifyCode(email: string, token: string) {
  if (!supabase) return null
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' })
  return error ? (/expired|invalid/i.test(error.message) ? 'That code is wrong or too old. Check the email or send a new code.' : error.message) : null
}

export async function currentSession(): Promise<Session | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session
}

export async function myStaff(id: string): Promise<Staff | null> {
  if (!supabase) return null
  const { data } = await supabase.from('staff').select('id, full_name, district, email').eq('id', id).maybeSingle()
  return data
}

export async function saveStaff(s: Staff) {
  if (!supabase) return null
  const { error } = await supabase.from('staff').upsert(s)
  return error?.message ?? null
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut()
}

const u = <T,>(v: T | null): T | undefined => (v === null ? undefined : v)
type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

// Loads shops, designs, stock and orders, and puts them into the shared data the screens use.
export async function loadData() {
  if (!supabase) return null
  const [sh, de, st, or, pa] = await Promise.all([
    supabase.from('shops').select('*'),
    supabase.from('designs').select('*'),
    supabase.from('stock').select('*'),
    supabase.from('orders').select('*'),
    supabase.from('payments').select('*').order('paid_at', { ascending: false }),
  ])
  const err = sh.error || de.error || st.error || or.error || pa.error
  if (err) return err.message

  const shops = (sh.data as Row[]).sort((a, b) => Number(b.is_new) - Number(a.is_new))
  for (const k of Object.keys(SHOPS)) delete SHOPS[k]
  shops.forEach((r) => {
    SHOPS[r.id] = { name: r.name, owner: u(r.owner), mobile: u(r.mobile), district: u(r.district), isNew: r.is_new || undefined, place: r.place, via: r.via ?? '', last: r.last_order ?? '—', since: r.since ?? '', limit: r.credit_limit, pays: r.pays ?? 'UPI', usual: r.usual ?? '', idle: u(r.idle_days), due: u(r.due) }
  })
  SHOP_IDS.splice(0, SHOP_IDS.length, ...shops.map((r) => r.id))

  const sizes: Record<string, Record<string, number>> = {}
  ;(st.data as Row[]).forEach((r) => ((sizes[r.design_id] ||= {})[r.size] = r.qty))
  const designs = (de.data as Row[]).sort((a, b) => Number(a.sold > 0) - Number(b.sold > 0))
  for (const k of Object.keys(DESIGNS)) delete DESIGNS[k]
  for (const k of Object.keys(STOCK)) delete STOCK[k]
  designs.forEach((r) => {
    // Uploaded photos are not stored yet, so a new design shows a stand-in photo.
    DESIGNS[r.id] = { name: r.name, img: r.img || 'printed', price: r.price, sizes: r.sizes, stock: r.stock_note ?? 'Stock ok', low: r.low || undefined }
    STOCK[r.id] = { code: r.code ?? '', type: r.type ?? '', cloth: r.cloth ?? '', sold: r.sold, perWeek: r.per_week, tag: u(r.tag), sizes: sizes[r.id] ?? {}, making: u(r.making) }
  })
  DESIGN_IDS.splice(0, DESIGN_IDS.length, ...designs.map((r) => r.id))

  // Rows come back in the order they were added; newest orders go first (stable sort).
  const orders = (or.data as Row[]).sort((a, b) => b.created_at.localeCompare(a.created_at))
  ORDERS.splice(0, ORDERS.length, ...orders.map((r): Order => ({
    id: r.id, shop: r.shop_id, design: r.design_id, item: r.item ?? '', pcs: r.pcs, amt: r.amount, via: r.via ?? '', placed: r.placed ?? '',
    stage: r.stage, times: r.times, next: r.next, prog: r.prog ?? '', pay: r.pay ?? '', payTone: u(r.pay_tone), due: u(r.due), fromLink: r.from_link || undefined,
  })))
  PAID_SHOPS.clear()
  RECEIVED.splice(0, RECEIVED.length)
  ;(pa.data as Row[]).forEach((r) => {
    if (r.note === 'clears due') PAID_SHOPS.add(r.shop_id)
    RECEIVED.push({ shop: r.shop_id, amt: r.amount, how: `${r.method ?? 'UPI'} · marked by you`, when: when(r.paid_at) })
  })
  return null
}

const orderRow = (o: Order, staff?: string) => ({
  id: o.id, shop_id: o.shop, design_id: o.design, item: o.item, pcs: o.pcs, amount: o.amt, via: o.via, placed: o.placed, stage: o.stage,
  times: o.times, next: o.next, prog: o.prog, pay: o.pay, pay_tone: o.payTone ?? null, due: o.due ?? null, from_link: !!o.fromLink, ...(staff ? { staff_id: staff } : {}),
})

// Saves run in the background; the screen has already changed. A failure shows as a message.
export async function dbSaveShop(id: string, s: Shop) {
  if (!supabase) return null
  const me = (await supabase.auth.getUser()).data.user?.id
  const { error } = await supabase.from('shops').insert({
    id, name: s.name, owner: s.owner, mobile: s.mobile, district: s.district, place: s.place, via: s.via, last_order: s.last, since: s.since,
    credit_limit: s.limit, pays: s.pays, usual: s.usual, is_new: true, staff_id: me,
  })
  return error?.message ?? null
}

export async function dbSaveDesign(id: string, d: (typeof DESIGNS)[string], s: StockMap[string]) {
  if (!supabase) return null
  const saved = /^(blob:|data:)/.test(d.img) ? '' : d.img
  const { error } = await supabase.from('designs').insert({
    id, name: d.name, img: saved, price: d.price, sizes: d.sizes, stock_note: d.stock, low: !!d.low, code: s.code, type: s.type, cloth: s.cloth, sold: s.sold, per_week: s.perWeek, tag: s.tag ?? null,
  })
  if (error) return error.message
  const rows = Object.entries(s.sizes).map(([size, qty]) => ({ design_id: id, size, qty }))
  if (rows.length) { const r = await supabase.from('stock').upsert(rows); if (r.error) return r.error.message }
  return null
}

export async function dbSaveOrder(o: Order) {
  if (!supabase) return null
  const me = (await supabase.auth.getUser()).data.user?.id
  const { error } = await supabase.from('orders').insert(orderRow(o, me))
  return error?.message ?? null
}

export async function dbUpdateOrder(o: Order) {
  if (!supabase) return null
  const { id, ...rest } = orderRow(o)
  const { error } = await supabase.from('orders').update(rest).eq('id', id)
  return error?.message ?? null
}

// A shop's whole due was received (Payments → Mark paid).
export async function dbMarkPaid(shop: string, amount: number) {
  if (!supabase) return null
  const me = (await supabase.auth.getUser()).data.user?.id
  const { error } = await supabase.from('payments').insert({ shop_id: shop, amount, method: 'UPI', note: 'clears due', staff_id: me })
  return error?.message ?? null
}

// Stock by size and pieces being made, for one design.
export async function dbSaveStock(id: string, s: StockMap[string]) {
  if (!supabase) return null
  const rows = Object.entries(s.sizes).map(([size, qty]) => ({ design_id: id, size, qty }))
  const a = rows.length ? await supabase.from('stock').upsert(rows) : { error: null }
  if (a.error) return a.error.message
  const b = await supabase.from('designs').update({ making: s.making ?? null }).eq('id', id)
  return b.error?.message ?? null
}
