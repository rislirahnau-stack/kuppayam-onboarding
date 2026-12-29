import { useState } from 'react'
import { Alert, Brush, Close, Plus, Scissors, Send, Tick } from './icons'
import { pic, DESIGNS, DESIGN_IDS, LOW, PROD_STAGES, type DesignId } from './data'
import { stockOf, type StockMap } from './Catalogue'

/* Figma "✅ FINAL pages": 15 Stock. */

const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
type Tab = 'all' | 'low' | 'making'
type Props = { stock: StockMap; setStock: (f: (s: StockMap) => StockMap) => void; q: string; say: (t: string) => void }

// Days until a size runs out, from weekly sales spread over the design's sizes.
const daysLeft = (stock: StockMap, id: DesignId, size: string) => {
  const s = stock[id]; const perSize = s.perWeek / Object.keys(s.sizes).length
  return Math.max(1, Math.round((s.sizes[size] / perSize) * 7))
}

export default function Stock({ stock, setStock, q, say }: Props) {
  const [tab, setTab] = useState<Tab>('all')
  const [pick, setPick] = useState<DesignId | null>('navy')
  const [edit, setEdit] = useState<Record<string, Record<string, number>> | null>(null)
  const needle = q.trim().toLowerCase()
  const low = DESIGN_IDS.filter((id) => stockOf(stock, id).low.length)
  const making = DESIGN_IDS.filter((id) => stock[id].making)
  const ids = (tab === 'low' ? low : tab === 'making' ? making : DESIGN_IDS).filter((id) => !needle || `${DESIGNS[id].name} ${stock[id].code}`.toLowerCase().includes(needle))
  const total = DESIGN_IDS.reduce((a, id) => a + stockOf(stock, id).total, 0)
  const inProd = making.reduce((a, id) => a + stock[id].making!.pcs, 0)
  const cur = pick
  const name = (id: DesignId) => DESIGNS[id].name.replace(' · Sky', '')

  const start = (id: DesignId, pcs = 100) => {
    setStock((s) => ({ ...s, [id]: { ...s[id], making: s[id].making ? { ...s[id].making!, pcs: s[id].making!.pcs + 50 } : { pcs, stage: 0, ready: '21 Dec' } } }))
    say(stock[id].making ? `50 more ${name(id)} added to the cutting list.` : `${pcs} pcs ${name(id)} sent to cutting. Ready around 21 Dec.`)
  }
  const nextStage = (id: DesignId) => {
    const m = stock[id].making!
    if (m.stage < 2) { setStock((s) => ({ ...s, [id]: { ...s[id], making: { ...m, stage: m.stage + 1 } } })); say(`${name(id)} moved to ${PROD_STAGES[m.stage + 1]}.`); return }
    setStock((s) => {
      const sz = Object.keys(s[id].sizes); const each = Math.floor(m.pcs / sz.length)
      const sizes = Object.fromEntries(sz.map((z, i) => [z, s[id].sizes[z] + each + (i === 0 ? m.pcs - each * sz.length : 0)]))
      return { ...s, [id]: { ...s[id], sizes, making: undefined } }
    })
    say(`${m.pcs} pcs ${name(id)} packed and added to stock.`)
  }
  const save = () => {
    if (!edit) return
    setStock((s) => { const n = { ...s }; for (const id of DESIGN_IDS) n[id] = { ...n[id], sizes: { ...n[id].sizes, ...edit[id] } }; return n })
    setEdit(null); say('Stock saved. Shops see the new numbers in the order link.')
  }

  return (
    <div className="pz">
      <section className="kpis3">
        <div className="kpi"><span className="kh">Ready stock</span><b>{total.toLocaleString('en-IN')} pcs</b><em>{DESIGN_IDS.length} designs</em></div>
        <div className="kpi"><span className="kh">Low stock</span><b className={low.length ? 'o' : ''}>{low.length} design{low.length === 1 ? '' : 's'}</b><em>{low.length ? low.map((id) => `${name(id)} ${stockOf(stock, id).low.map(([z]) => z).join(', ')}`).join(' · ') : `Every size has ${LOW}+ pcs`}</em></div>
        <div className="kpi"><span className="kh">In production</span><b>{inProd} pcs</b><em>{making.length ? making.map((id) => `${name(id)} ${stock[id].making!.pcs}`).join(' · ') : 'Nothing being made'}</em></div>
      </section>

      <div className="pg-bar">
        <div className="pg-tabs db-tabs" role="tablist" aria-label="Stock">
          {([['all', 'All', DESIGN_IDS.length], ['low', 'Low stock', low.length], ['making', 'In production', making.length]] as [Tab, string, number][]).map(([k, l, n]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}<span className="n">{n}</span></button>
          ))}
        </div>
        <div className="bar-r">
          {edit ? <>
            <button className="ghost" onClick={() => setEdit(null)}>Cancel</button>
            <button className="db-dark auto tall2" onClick={save}><Tick size={16} /> Save stock</button>
          </> : <>
            <button className="ghost" onClick={() => setEdit(Object.fromEntries(DESIGN_IDS.map((id) => [id, { ...stock[id].sizes }])))}><Brush size={16} /> Update stock</button>
            <button className="soft" onClick={() => start(cur ?? low[0] ?? 'navy')}><Plus size={16} /> Start production</button>
          </>}
        </div>
      </div>

      <div className={`pg-split${cur ? '' : ' wide'}`}>
        <section className="dcard tbl stk">
          <div className="ch"><div><h2>Stock by size</h2><p>{edit ? 'Type the pieces you counted, then save' : `Pieces ready to send · orange = less than ${LOW}`}</p></div></div>
          <table>
            <thead><tr><th>Design</th>{SIZES.map((z) => <th key={z} className="c">{z}</th>)}<th className="c">Total</th><th className="rt">In production</th></tr></thead>
            <tbody>
              {ids.map((id) => {
                const s = stock[id]; const st = stockOf(stock, id)
                return (
                  <tr key={id} className={cur === id ? 'on' : ''} onClick={() => !edit && setPick(id)}>
                    <td><img src={pic(DESIGNS[id].img, 'dash')} alt="" width={36} height={36} /><span className="two"><button className="rowbtn" onClick={(e) => { e.stopPropagation(); setPick(id) }}><b>{DESIGNS[id].name}</b></button><em>{s.code}</em></span></td>
                    {SIZES.map((z) => (
                      <td key={z} className="c">
                        {!(z in s.sizes) ? <span className="mut">–</span>
                          : edit ? <input className="cnt-in" type="number" min={0} value={edit[id][z]} aria-label={`${DESIGNS[id].name} ${z}`} onClick={(e) => e.stopPropagation()} onChange={(e) => setEdit((x) => x && { ...x, [id]: { ...x[id], [z]: Math.max(0, Number(e.target.value) || 0) } })} />
                          : <span className={s.sizes[z] < LOW ? 'lowc' : ''}>{s.sizes[z]}</span>}
                      </td>
                    ))}
                    <td className="c"><b>{st.total} pcs</b></td>
                    <td className="rt">{s.making ? <span className="prod"><Scissors size={13} />{s.making.pcs} · {PROD_STAGES[s.making.stage]}</span> : <span className="mut">–</span>}</td>
                  </tr>
                )
              })}
              {ids.length === 0 && <tr><td colSpan={8} className="none">Nothing here.</td></tr>}
            </tbody>
          </table>
        </section>

        {cur && (() => {
          const s = stock[cur]; const st = stockOf(stock, cur); const m = s.making
          const max = Math.max(...Object.values(s.sizes), 80)
          const lowest = [...st.low].sort((a, b) => a[1] - b[1])[0]
          return (
            <aside className="dcard sdet" aria-label={`${DESIGNS[cur].name} stock`}>
              <div className="sdh"><img src={pic(DESIGNS[cur].img, 'dash')} alt="" width={44} height={44} /><span className="two"><b>{DESIGNS[cur].name}</b><em>{st.total} pcs ready · sells ~{s.perWeek} pcs/week</em></span><button className="x" aria-label="Close" onClick={() => setPick(null)}><Close size={16} /></button></div>
              {lowest && <div className="warn"><Alert size={15} /><span>{lowest[0]} may run out in about {daysLeft(stock, cur, lowest[0])} days.{m ? ` ${m.pcs} pcs are in production.` : ' Start production soon.'}</span></div>}
              <h3>Stock by size</h3>
              <ul className="sbars">
                {Object.entries(s.sizes).map(([z, n]) => <li key={z} className={n < LOW ? 'low' : ''}><span>{z}</span><i><b style={{ width: `${(n / max) * 100}%` }} /></i><em>{n}</em></li>)}
              </ul>
              <h3>In production</h3>
              {m ? (
                <div className="pbox">
                  <div className="pbh"><b>{m.pcs} pcs · {Math.round(m.pcs / Object.keys(s.sizes).length)} sets</b><span className="mut">Ready {m.ready}</span></div>
                  <div className="psteps">{PROD_STAGES.map((p, i) => <span key={p} className={i <= m.stage ? 'on' : ''}><i />{p}</span>)}</div>
                  <button className="lnk2" onClick={() => nextStage(cur)}>{m.stage < 2 ? `Move to ${PROD_STAGES[m.stage + 1]}` : 'Packed · add to stock'}</button>
                </div>
              ) : <p className="mut sm">Nothing being made for this design.</p>}
              <button className="db-dark" onClick={() => start(cur)}><Plus size={16} /> Make more {DESIGNS[cur].name}</button>
              <button className="ghost full" onClick={() => say(`Stock list for ${DESIGNS[cur].name} sent to all 4 shops on WhatsApp.`)}><Send size={16} /> Share stock with shops</button>
            </aside>
          )
        })()}
      </div>
    </div>
  )
}
