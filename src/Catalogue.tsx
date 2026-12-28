import { useState } from 'react'
import { Close, Down, Plus, Send, Tick } from './icons'
import { pic, DESIGNS, DESIGN_IDS, LOW, SHOPS, STOCK, sizeRange, type DesignId, type ShopId } from './data'
import type { Line } from './NewOrder'

/* Figma "✅ FINAL pages": 13 Catalogue. */

const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
const SORTS = ['Best selling', 'Price: low to high', 'Price: high to low', 'Newest'] as const
type Sort = (typeof SORTS)[number]
const ACTIVE: ShopId[] = ['FH', 'TM', 'RG', 'SP']

export type StockMap = typeof STOCK
export const stockOf = (stock: StockMap, id: DesignId) => {
  const s = stock[id].sizes
  const total = Object.values(s).reduce((a, b) => a + b, 0)
  const low = Object.entries(s).filter(([, n]) => n < LOW)
  return { total, low }
}

type Props = { stock: StockMap; q: string; say: (t: string) => void; addDesign: () => void; newOrder: (s: ShopId, lines?: Line[]) => void; start?: DesignId }

export default function Catalogue({ stock, q, say, addDesign, newOrder, start = 'navy' }: Props) {
  const [tab, setTab] = useState<'all' | 'tee' | 'shirt'>('all')
  const [types, setTypes] = useState<Set<string>>(new Set())
  const [sizes, setSizes] = useState<Set<string>>(new Set())
  const [lo, setLo] = useState(200)
  const [hi, setHi] = useState(500)
  const [stk, setStk] = useState<Set<'in' | 'low'>>(new Set())
  const [sort, setSort] = useState<Sort>('Best selling')
  const [sortOpen, setSortOpen] = useState(false)
  const [pick, setPick] = useState<DesignId | null>(start)
  const [share, setShare] = useState(false)
  const [shared, setShared] = useState<Set<string>>(new Set())

  const needle = q.trim().toLowerCase()
  const toggle = <T,>(set: Set<T>, v: T, put: (s: Set<T>) => void) => { const n = new Set(set); if (n.has(v)) n.delete(v); else n.add(v); put(n) }
  const shirts = DESIGN_IDS.filter((id) => /shirt/i.test(stock[id]?.type ?? '')).length
  const inTab = (id: DesignId) => tab === 'all' || (tab === 'shirt') === /shirt/i.test(stock[id].type)
  let ids = DESIGN_IDS.filter((id) => {
    const d = DESIGNS[id]; const st = stockOf(stock, id)
    if (!inTab(id)) return false
    if (types.size && !types.has(stock[id].type)) return false
    if (sizes.size && ![...sizes].every((z) => d.sizes.includes(z))) return false
    if (d.price < lo || d.price > hi) return false
    if (stk.size && !((stk.has('low') && st.low.length) || (stk.has('in') && !st.low.length))) return false
    return !needle || `${d.name} ${stock[id].code} ${stock[id].type}`.toLowerCase().includes(needle)
  })
  ids = [...ids].sort((a, b) => sort === 'Best selling' ? (stock[a].sold === 0 ? -1 : stock[b].sold === 0 ? 1 : stock[b].sold - stock[a].sold) : sort === 'Newest' ? Number(stock[b].tag === 'New') - Number(stock[a].tag === 'New') : sort === 'Price: low to high' ? DESIGNS[a].price - DESIGNS[b].price : DESIGNS[b].price - DESIGNS[a].price)
  const reset = () => { setTypes(new Set()); setSizes(new Set()); setLo(200); setHi(500); setStk(new Set()) }
  const filtered = types.size + sizes.size + stk.size > 0 || lo !== 200 || hi !== 500
  const cur = pick && ids.includes(pick) ? pick : null
  const shareTo = (id: DesignId, to: ShopId | 'all') => {
    setShared((s) => new Set(s).add(`${id}:${to}`)); setShare(false)
    say(`${DESIGNS[id].name} photos and price sent to ${to === 'all' ? 'all 4 shops' : SHOPS[to].name} on WhatsApp.`)
  }

  return (
    <div className="pz">
      <div className="pg-bar cat-bar">
        <div className="pg-tabs db-tabs" role="tablist" aria-label="Catalogue">
          {([['all', 'All', DESIGN_IDS.length], ['tee', 'T-shirts', DESIGN_IDS.length - shirts], ['shirt', 'Shirts', shirts]] as const).map(([k, l, n]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}<span className="n">{n}</span></button>
          ))}
        </div>
        <div className="bar-r">
          <div className="rel">
            <button className="ghost" onClick={() => setSortOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={sortOpen}>Sort: {sort} <Down size={15} /></button>
            {sortOpen && (
              <ul className="pdd" role="listbox" aria-label="Sort designs">
                {SORTS.map((s) => <li key={s} role="option" aria-selected={s === sort}><button onClick={() => { setSort(s); setSortOpen(false) }}>{s}{s === sort && <Tick size={15} />}</button></li>)}
              </ul>
            )}
          </div>
          <button className="ghost" onClick={() => addDesign()}><Plus size={16} /> Add design</button>
          <button className="soft" disabled={shared.has('new:all')} onClick={() => { setShared((s) => new Set(s).add('new:all')); say('Printed tee and Denim shirt sent to all 4 shops on WhatsApp.') }}>{shared.has('new:all') ? <><Tick size={16} /> New designs sent</> : <><Send size={16} /> Share new designs to all shops</>}</button>
        </div>
      </div>

      <div className={`cat${cur ? '' : ' nodet'}`}>
        <aside className="dcard filt" aria-label="Filter">
          <div className="fh"><h2>Filter</h2><button className="lnk2" disabled={!filtered} onClick={reset}>Reset</button></div>
          <fieldset><legend>Type</legend>
            {[...new Set(DESIGN_IDS.filter(inTab).map((id) => stock[id].type))].map((t) => (
              <label key={t} className="cb"><input type="checkbox" checked={types.has(t)} onChange={() => toggle(types, t, setTypes)} /><i /><span>{t}</span><em>{DESIGN_IDS.filter((id) => stock[id].type === t).length}</em></label>
            ))}
          </fieldset>
          <fieldset><legend>Size</legend>
            <div className="szs">{SIZES.map((z) => <button key={z} aria-pressed={sizes.has(z)} className={sizes.has(z) ? 'on' : ''} onClick={() => toggle(sizes, z, setSizes)}>{z}</button>)}</div>
          </fieldset>
          <fieldset><legend>Price / pc</legend>
            <span className="rng-v">₹{lo} – ₹{hi}</span>
            <div className="rng" style={{ ['--a' as string]: `${((lo - 200) / 300) * 100}%`, ['--b' as string]: `${((hi - 200) / 300) * 100}%` }}>
              <input type="range" min={200} max={500} step={10} value={lo} aria-label="Lowest price" onChange={(e) => setLo(Math.min(Number(e.target.value), hi - 20))} />
              <input type="range" min={200} max={500} step={10} value={hi} aria-label="Highest price" onChange={(e) => setHi(Math.max(Number(e.target.value), lo + 20))} />
            </div>
          </fieldset>
          <fieldset><legend>Stock</legend>
            <label className="cb"><input type="checkbox" checked={stk.has('in')} onChange={() => toggle(stk, 'in', setStk)} /><i /><span>In stock</span></label>
            <label className="cb"><input type="checkbox" checked={stk.has('low')} onChange={() => toggle(stk, 'low', setStk)} /><i /><span>Low stock</span></label>
          </fieldset>
        </aside>

        <section className="grid" aria-label="Designs">
          {ids.map((id) => {
            const d = DESIGNS[id]; const st = stockOf(stock, id); const tag = stock[id].tag
            return (
              <article key={id} className={`dz${cur === id ? ' on' : ''}`}>
                <button className="dzb" onClick={() => setPick(id)} aria-pressed={cur === id} aria-label={`${d.name}, ₹${d.price} per piece`}>
                  <span className="ph"><img src={pic(d.img, 'cat')} alt="" loading="lazy" />{tag && <span className={`tg2${tag === 'New' ? ' nw' : ''}`}>{tag}</span>}</span>
                  <span className="dzr"><b>{d.name}</b><span><b>₹{d.price}</b> /pc</span></span>
                  <span className="dzr sm"><span className="chip">{sizeRange(id)} set</span>{st.low.length ? <span className="o">{id === 'navy' ? `${st.total} pcs · ${st.low[0][0]} low` : `${st.low[0][1]} left in ${st.low[0][0]}`}</span> : <span className="mut">In stock</span>}</span>
                </button>
                <button className="shr" aria-label={`Share ${d.name} with shops`} onClick={() => shareTo(id, 'all')}><Send size={15} /></button>
              </article>
            )
          })}
          {ids.length === 0 && <div className="dcard empty2 span"><p>No designs match these filters.</p><button className="ghost sm" onClick={() => { reset(); setTab('all') }}>Clear filters</button></div>}
        </section>

        {cur && (() => {
          const d = DESIGNS[cur]; const s = stock[cur]; const st = stockOf(stock, cur)
          return (
            <aside className="dcard ddet" aria-label="Design details">
              <div className="pdh"><span className="mut">Design details</span><button className="x" aria-label="Close" onClick={() => setPick(null)}><Close size={16} /></button></div>
              <img src={pic(d.img, 'cat')} alt={d.name} />
              <div className="dzr lg"><b>{d.name}</b><span><b>₹{d.price}</b> /pc</span></div>
              <p className="mut">{s.type} · {s.cloth} · Code {s.code}</p>
              <div className="chips3">{s.tag && <span className="o">{s.tag}</span>}<span>{s.sold} sold this month</span></div>
              <div className="sbh"><h3>Stock by size</h3><span className="mut">{st.total} pcs</span></div>
              <div className="sbs">
                {d.sizes.map((z) => { const n = s.sizes[z] ?? 0; return <span key={z} className={n < LOW ? 'low' : ''}><em>{z}</em><b>{n}</b></span> })}
              </div>
              <p className="mut sm">1 set = {d.sizes.length} pcs ({d.sizes.join(' · ')})</p>
              <div className="dbtn">
                <div className="rel">
                  <button className="ghost" onClick={() => setShare((v) => !v)} aria-haspopup="listbox" aria-expanded={share}><Send size={16} /> Share to shop</button>
                  {share && (
                    <ul className="pdd up" role="listbox" aria-label="Share with">
                      {ACTIVE.map((sid) => <li key={sid}><button onClick={() => shareTo(cur, sid)}><span className="ini">{sid}</span>{SHOPS[sid].name}{shared.has(`${cur}:${sid}`) && <Tick size={15} />}</button></li>)}
                      <li><button onClick={() => shareTo(cur, 'all')}><span className="ini">4</span>All 4 shops</button></li>
                    </ul>
                  )}
                </div>
                <button className="db-dark auto" onClick={() => newOrder('RG', [{ d: cur, sets: 10 }])}><Plus size={16} /> Add to order</button>
              </div>
            </aside>
          )
        })()}
      </div>
    </div>
  )
}
