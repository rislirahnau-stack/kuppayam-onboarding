import { useEffect, useRef, useState } from 'react'
import { Alert, Cal, Down, Minus, Plus, Send, Tick, Trash } from './icons'
import { DESIGNS, DESIGN_IDS, SHOPS, SHOP_IDS, inr, type DesignId, type ShopId } from './data'

/* Figma "✅ FINAL pages": 05 New order. */

export type Line = { d: DesignId; sets: number; custom?: Record<string, number> }
export type Draft = { shop: ShopId; lines: Line[] }
export type Placed = { shop: ShopId; lines: Line[]; pcs: number; amt: number; via: string; date: string; pay: string; note: string }

const VIAS = ['Courier', 'Bus parcel', 'Lorry']
const PAYS = ['UPI link', 'Bank transfer', 'Credit (30 days)']
const DATES = ['Today, 16 Dec', 'Tomorrow, 17 Dec', 'Fri, 18 Dec', 'Sat, 19 Dec', 'Mon, 21 Dec']
const pcsOf = (l: Line) => (l.custom ? Object.values(l.custom).reduce((a, b) => a + b, 0) : l.sets * DESIGNS[l.d].sizes.length)

export default function NewOrder({ draft, onConfirm, say }: { draft: Draft; onConfirm: (p: Placed) => void; say: (t: string) => void }) {
  const [shop, setShop] = useState<ShopId>(draft.shop)
  const [lines, setLines] = useState<Line[]>(draft.lines)
  const [via, setVia] = useState(SHOPS[draft.shop].via)
  const [date, setDate] = useState(DATES[1])
  const [pay, setPay] = useState(PAYS[0])
  const [note, setNote] = useState('')
  const [open, setOpen] = useState<'shop' | 'add' | 'date' | null>(null)
  const [reminded, setReminded] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const click = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.no-dd')) setOpen(null) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    window.addEventListener('mousedown', click); window.addEventListener('keydown', key)
    return () => { window.removeEventListener('mousedown', click); window.removeEventListener('keydown', key) }
  }, [])

  const s = SHOPS[shop]
  const pcs = lines.reduce((a, l) => a + pcsOf(l), 0)
  const sets = lines.reduce((a, l) => a + (l.custom ? 0 : l.sets), 0)
  const total = lines.reduce((a, l) => a + pcsOf(l) * DESIGNS[l.d].price, 0)
  const setLine = (i: number, f: (l: Line) => Line) => setLines((ls) => ls.map((l, j) => (j === i ? f(l) : l)))
  const viaShort = via === 'Courier' ? 'Courier' : via
  const dateShort = date.split(', ')[1]
  const info = pay === 'UPI link' ? `${s.name} gets the order and a UPI payment link on WhatsApp.` : pay === 'Bank transfer' ? `${s.name} gets the order and the bank details on WhatsApp.` : `${s.name} gets the order on WhatsApp. Payment is due in 30 days.`
  const free = DESIGN_IDS.filter((d) => !lines.some((l) => l.d === d))

  return (
    <div className="pg-split" ref={wrap}>
      <div className="pg-col">
        <section className="dcard no">
          <div className="noh"><span className="num">1</span><div><h2>Shop</h2><p>Who is this order for?</p></div></div>
          <div className="noshop">
            <span className="ini lg">{shop}</span>
            <div><b>{s.name}</b><em>{s.place} · usually {s.via} · last order {s.last}</em></div>
            <div className="no-dd">
              <button className="ghost sm" onClick={() => setOpen(open === 'shop' ? null : 'shop')} aria-haspopup="listbox" aria-expanded={open === 'shop'}>Change <Down size={15} /></button>
              {open === 'shop' && (
                <ul className="pdd" role="listbox" aria-label="Pick a shop">
                  {SHOP_IDS.map((id) => (
                    <li key={id} role="option" aria-selected={id === shop}>
                      <button onClick={() => { setShop(id); setVia(SHOPS[id].via); setReminded(false); setOpen(null) }}>
                        <span className="ini">{id}</span><span className="two"><b>{SHOPS[id].name}</b><em>{SHOPS[id].place}</em></span>{id === shop && <Tick size={15} />}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          {s.due && (
            <div className={`nowarn ${s.due.tone}`} role={s.due.tone === 'r' ? 'alert' : undefined}>
              <Alert size={17} />
              <span>{inr(s.due.amt)} is {s.due.text}. Credit used: {s.due.used}.</span>
              <button disabled={reminded} onClick={() => { setReminded(true); say(`Reminder for ${inr(s.due!.amt)} sent to ${s.name} on WhatsApp.`) }}>{reminded ? 'Sent ✓' : 'Remind'}</button>
            </div>
          )}
        </section>

        <section className="dcard no">
          <div className="noh"><span className="num">2</span><div><h2>Designs &amp; sets</h2><p>1 set = one piece in each size. Need only some sizes? Tap “Custom sizes”.</p></div><span className="tot"><b>{pcs} pcs</b>{sets > 0 && ` · ${sets} sets`}</span></div>
          <ul className="nolines">
            {lines.map((l, i) => {
              const d = DESIGNS[l.d]
              return (
                <li key={l.d}>
                  <img src={`/dash/${d.img}.webp`} alt="" width={56} height={56} />
                  <div className="nm">
                    <b>{d.name}</b>
                    <em>{inr(d.price)}/pc · {d.sizes.join(' · ')}</em>
                    <span className="nsub"><span className={d.low ? 'o' : 'g'}>{d.stock}</span> · <button onClick={() => setLine(i, (x) => (x.custom ? { d: x.d, sets: x.sets } : { ...x, custom: Object.fromEntries(d.sizes.map((z) => [z, x.sets])) }))}>{l.custom ? 'Same in all sizes' : 'Custom sizes'}</button></span>
                  </div>
                  {l.custom ? (
                    <div className="sizes">
                      {d.sizes.map((z) => (
                        <label key={z}><span>{z}</span><input type="number" min={0} max={999} value={l.custom![z]} aria-label={`${d.name} size ${z} pieces`}
                          onChange={(e) => { const v = Math.max(0, Math.min(999, Number(e.target.value) || 0)); setLine(i, (x) => ({ ...x, custom: { ...x.custom!, [z]: v } })) }} /></label>
                      ))}
                    </div>
                  ) : (
                    <div className="step" role="group" aria-label={`${d.name} sets`}>
                      <button onClick={() => setLine(i, (x) => ({ ...x, sets: Math.max(1, x.sets - 1) }))} aria-label="One set less" disabled={l.sets <= 1}><Minus size={16} /></button>
                      <span><b>{l.sets}</b> sets</span>
                      <button onClick={() => setLine(i, (x) => ({ ...x, sets: Math.min(200, x.sets + 1) }))} aria-label="One set more"><Plus size={16} /></button>
                    </div>
                  )}
                  <div className="amt"><b>{inr(pcsOf(l) * d.price)}</b><em>{pcsOf(l)} pcs</em></div>
                  <button className="del" aria-label={`Remove ${d.name}`} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}><Trash size={17} /></button>
                </li>
              )
            })}
          </ul>
          <div className="no-dd">
            <button className="noadd" onClick={() => setOpen(open === 'add' ? null : 'add')} disabled={free.length === 0} aria-expanded={open === 'add'}><Plus size={16} /> Add design from catalogue</button>
            {open === 'add' && (
              <ul className="pdd wide" role="listbox" aria-label="Catalogue">
                {free.map((id) => (
                  <li key={id}><button onClick={() => { setLines((ls) => [...ls, { d: id, sets: 5 }]); setOpen(null) }}>
                    <img src={`/dash/${DESIGNS[id].img}.webp`} alt="" width={36} height={36} />
                    <span className="two"><b>{DESIGNS[id].name}</b><em>{inr(DESIGNS[id].price)}/pc · {DESIGNS[id].sizes.join(' · ')}</em></span>
                    <span className={DESIGNS[id].low ? 'o' : 'g'}>{DESIGNS[id].stock.replace('Stock ok · ', '')}</span>
                  </button></li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="dcard no">
          <div className="noh"><span className="num">3</span><div><h2>Delivery &amp; payment</h2></div></div>
          <div className="norow">
            <div><span className="lab">Send by</span>
              <div className="db-tabs seg2" role="radiogroup" aria-label="Send by">{VIAS.map((v) => <button key={v} role="radio" aria-checked={via === v} className={via === v ? 'on' : ''} onClick={() => setVia(v)}>{v}</button>)}</div>
            </div>
            <div className="no-dd"><span className="lab">Dispatch date</span>
              <button className="datebtn" onClick={() => setOpen(open === 'date' ? null : 'date')} aria-expanded={open === 'date'}><Cal size={17} /> {date}</button>
              {open === 'date' && <ul className="pdd" role="listbox" aria-label="Dispatch date">{DATES.map((d) => <li key={d} role="option" aria-selected={d === date}><button onClick={() => { setDate(d); setOpen(null) }}>{d}{d === date && <Tick size={15} />}</button></li>)}</ul>}
            </div>
          </div>
          <span className="lab">Payment</span>
          <div className="db-tabs seg2" role="radiogroup" aria-label="Payment">{PAYS.map((p) => <button key={p} role="radio" aria-checked={pay === p} className={pay === p ? 'on' : ''} onClick={() => setPay(p)}>{p}</button>)}</div>
          <label className="lab" htmlFor="no-note">Note</label>
          <input id="no-note" className="nonote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for shop (optional)" maxLength={200} />
        </section>
      </div>

      <aside className="dcard nosum" aria-label="Order summary">
        <div className="nsh"><h2>Order summary</h2><span className="draft">Draft · KP-1048</span></div>
        <div className="kv"><span>Shop</span><b>{s.name}</b></div>
        <hr />
        {lines.map((l) => <div className="kv" key={l.d}><span>{DESIGNS[l.d].name.replace(' · Sky', '')} · {pcsOf(l)} pcs</span><b className="n">{inr(pcsOf(l) * DESIGNS[l.d].price)}</b></div>)}
        {lines.length === 0 && <div className="kv"><span>No designs yet</span></div>}
        <div className="kv"><span>Send by</span><b className="n">{viaShort} · {dateShort}</b></div>
        <div className="kv"><span>Payment</span><b className="n">{pay}</b></div>
        <hr className="k" />
        <div className="kv tot"><span>Total</span><b>{inr(total)}</b></div>
        <div className="kv sm"><span>{pcs} pcs{sets > 0 && ` · ${sets} sets`}</span><span>GST bill after confirm</span></div>
        <p className="noinfo"><Send size={15} /> {info}</p>
        <button className="db-dark tall" disabled={lines.length === 0 || pcs === 0} onClick={() => onConfirm({ shop, lines, pcs, amt: total, via: via === 'Courier' ? 'DTDC courier' : via, date, pay, note })}><Tick size={17} /> Confirm order</button>
        <button className="ghost tall" onClick={() => say(`Draft KP-1048 for ${s.name} saved.`)}>Save as draft</button>
      </aside>
    </div>
  )
}
