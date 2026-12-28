import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Alert, Back, Camera, Chat, Close, Cube, Img, Plus, Shirt, Spark, Tag, Tick } from './formicons'
import { DESIGNS, DESIGN_IDS, SHOPS, SHOP_IDS, type DesignId } from './data'
import type { StockMap } from './Catalogue'

/* Figma "✅ FINAL pages": 07b · Add design. */

const TYPES = ['Polo tees', 'Crew tees', 'Kasavu tees', 'Printed tees', 'Formal shirts', 'Denim shirts']
const FABRIC = ['100% cotton · pique', '100% cotton · jersey', '100% cotton · poplin', 'Cotton slub', 'Denim', 'Poly-cotton']
const SLEEVE = ['Half sleeve', 'Full sleeve', 'Sleeveless']
const FIT = ['Regular fit', 'Slim fit', 'Loose fit']
const COLOURS: [string, string][] = [['Sky', '#9cc3e6'], ['White', '#ffffff'], ['Light grey', '#cfcfcf'], ['Navy', '#1f2d4f'], ['Olive', '#5b6b3a'], ['Black', '#1b1b1b'], ['Maroon', '#6b1f2a']]
const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
const READY = ['Today', 'In 1 day', 'In 3 days', 'In 1 week', 'Made to order']
const SLOTS = ['Back side', 'Close-up', 'Label / tag']
const BUYS: Record<string, string> = { 'Polo tees': 'polo', 'Crew tees': 'crew', 'Kasavu tees': 'kasavu', 'Printed tees': 'printed', 'Formal shirts': 'formal', 'Denim shirts': 'formal' }

export type NewDesign = { id: DesignId; d: (typeof DESIGNS)[string]; s: StockMap[string]; share: boolean }

function Card({ icon, title, sub, right, children }: { icon: ReactNode; title: string; sub: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="dcard fcard">
      <div className="seth"><span className="seti">{icon}</span><div><h2>{title}</h2><p>{sub}</p></div>{right && <div className="setr">{right}</div>}</div>
      <div className="fbody">{children}</div>
    </section>
  )
}
function Field({ label, need, extra, hint, err, children, wide }: { label: string; need?: boolean; extra?: string; hint?: ReactNode; err?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`fld${wide ? ' wide' : ''}${err ? ' bad' : ''}`}>
      <span className="fl">{label}{need && <i> *</i>}{extra && <em> · {extra}</em>}</span>
      {children}
      {err ? <span className="fh r">{err}</span> : hint && <span className="fh">{hint}</span>}
    </label>
  )
}
const Sel = ({ value, set, list, label }: { value: string; set: (v: string) => void; list: string[]; label: string }) => (
  <span className="inp sel"><select value={value} onChange={(e) => set(e.target.value)} aria-label={label}>{list.map((o) => <option key={o}>{o}</option>)}</select></span>
)

export default function AddDesign({ stock, say, onSave, onCancel, openAi }: { stock: StockMap; say: (t: string) => void; onSave: (d: NewDesign) => void; onCancel: () => void; openAi: () => void }) {
  const nextCode = `KP-D${String(Math.max(...DESIGN_IDS.map((id) => Number(stock[id]?.code.slice(4)) || 0)) + 1).padStart(3, '0')}`
  const [f, setF] = useState({
    name: '', type: '', fabric: FABRIC[0], sleeve: SLEEVE[0], fit: FIT[0], colours: [] as string[],
    sizes: ['M', 'L', 'XL'], price: '', mrp: '', min: '2', ready: 'In 1 day',
    open: {} as Record<string, string>, onLink: true, toShops: true, markNew: true,
  })
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null, null])
  const [extraColour, setExtraColour] = useState<string | null>(null)
  const [tried, setTried] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const slotRef = useRef(0)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))
  useEffect(() => () => photos.forEach((p) => p && URL.revokeObjectURL(p)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const sizes = SIZES.filter((z) => f.sizes.includes(z))
  const price = Number(f.price) || 0
  const setPrice = price * sizes.length
  const open = sizes.map((z) => Number(f.open[z]) || 0)
  const total = open.reduce((a, n) => a + n, 0)
  const fullSets = sizes.length ? Math.min(...open) : 0
  const firstOut = sizes.length && total ? sizes[open.indexOf(Math.min(...open))] : ''
  const range = sizes.length ? (sizes.length === 1 ? sizes[0] : `${sizes[0]}–${sizes[sizes.length - 1]}`) : ''
  const similar = f.type ? DESIGN_IDS.find((id) => stock[id]?.type === f.type) : undefined
  const buyers = f.type ? SHOP_IDS.filter((id) => (SHOPS[id].usual ?? '').includes(BUYS[f.type])).length : 0

  const errs: Record<string, string> = {}
  if (!photos[0]) errs.photo = 'Add a cover photo. Shops see it first.'
  if (!f.name.trim()) errs.name = 'Write the design name'
  else if (DESIGN_IDS.some((id) => DESIGNS[id].name.toLowerCase() === f.name.trim().toLowerCase())) errs.name = 'A design with this name is already in the catalogue'
  if (!f.type) errs.type = 'Pick one'
  if (!sizes.length) errs.sizes = 'Pick at least one size'
  if (!price) errs.price = 'Write the price per piece'
  else if (Number(f.mrp) && Number(f.mrp) < price) errs.mrp = 'MRP is lower than your price'
  const ok = Object.keys(errs).length === 0
  const E = (k: string) => (tried ? errs[k] : undefined)
  const msg = `New arrival! ${f.name.trim() || 'New design'}${f.colours.length ? `, ${f.colours[0]}` : ''}. ₹${price || '—'}/pc, set of ${sizes.length} (${range || '—'}). Order here: kuppayam.in/order`

  const choose = (i: number) => { slotRef.current = i; fileRef.current?.click() }
  const onFile = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { say('Please pick a photo (JPG or PNG).'); return }
    const url = URL.createObjectURL(file)
    setPhotos((ps) => { const n = [...ps]; const i = slotRef.current; if (n[i]) URL.revokeObjectURL(n[i]!); n[i] = url; return n })
  }
  const drop = (i: number) => setPhotos((ps) => { const n = [...ps]; if (n[i]) URL.revokeObjectURL(n[i]!); n[i] = null; return n })

  const save = (share: boolean) => {
    setTried(true)
    if (!ok) { say('Some details are missing. Check the fields in red.'); return }
    const id = `d${Date.now().toString(36)}`
    const sizesMap = Object.fromEntries(sizes.map((z, i) => [z, open[i]]))
    const low = open.some((n) => n < 30)
    onSave({
      id, share,
      d: { name: f.name.trim(), img: photos[0]!, price, sizes, stock: f.ready === 'Made to order' ? 'Made to order' : total ? 'Stock ok' : 'No stock yet', low: f.ready === 'Made to order' || low },
      s: { code: nextCode, type: f.type, cloth: f.fabric.replace('100% cotton · ', 'Cotton '), sold: 0, perWeek: 0, tag: f.markNew ? 'New' : undefined, sizes: sizesMap },
    })
  }

  return (
    <div className="pz addf">
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
      <div className="fcrumb"><button onClick={onCancel}><Back size={15} /> Catalogue</button><span>/</span><b>Add design</b><em>Fields with * are needed</em></div>
      <div className="fbanner">
        <span className="fbi"><Spark size={18} /></span>
        <div><b>No photo yet?</b><p>Make design ideas in AI Design, then add the one shops like.</p></div>
        {similar && <span className="simc"><Alert size={14} /> Similar: {DESIGNS[similar].name} (₹{DESIGNS[similar].price})</span>}
        <button className="db-dark auto" onClick={openAi}><Spark size={15} /> Open AI Design</button>
      </div>

      <div className="fgrid">
        <div className="fmain">
          <Card icon={<Img size={18} />} title="Photos" sub="First photo shows on the shop link" right={photos[0] ? <span className="conn"><Tick size={13} /> Cover added</span> : undefined}>
            <div className={`phs wide${E('photo') ? ' bad' : ''}`}>
              <button type="button" className={`ph0${photos[0] ? ' has' : ''}`} onClick={() => choose(0)} aria-label={photos[0] ? 'Change cover photo' : 'Add cover photo'}>
                {photos[0] ? <><img src={photos[0]} alt="Cover" /><i>Cover</i></> : <><Camera size={22} /><b>Cover photo *</b><em>Tap to add</em></>}
              </button>
              {SLOTS.map((s, k) => {
                const i = k + 1
                return photos[i]
                  ? <span key={s} className="phx"><img src={photos[i]!} alt={s} /><button type="button" aria-label={`Remove ${s}`} onClick={() => drop(i)}><Close size={14} /></button></span>
                  : <button type="button" key={s} className="phe" onClick={() => choose(i)}><Camera size={18} /><b>{s}</b><em>optional</em></button>
              })}
            </div>
            {E('photo') && <span className="fh r wide">{errs.photo}</span>}
          </Card>

          <Card icon={<Shirt size={18} />} title="Design details" sub="Name and type shops will see">
            <Field label="Design name" need err={E('name')}><input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Eg. Formal shirt · Sky · Slim fit" /></Field>
            <Field label="Design code" extra="auto"><input value={nextCode} readOnly className="ro" /></Field>
            <Field label="Type" need wide err={E('type')}>
              <div className="pk" role="radiogroup">{TYPES.map((t) => <button type="button" key={t} role="radio" aria-checked={f.type === t} className={f.type === t ? 'on' : ''} onClick={() => set('type', t)}>{f.type === t && <Tick size={14} />}{t}</button>)}</div>
            </Field>
            <div className="f3 wide">
              <Field label="Fabric"><Sel value={f.fabric} set={(v) => set('fabric', v)} list={FABRIC} label="Fabric" /></Field>
              <Field label="Sleeve"><Sel value={f.sleeve} set={(v) => set('sleeve', v)} list={SLEEVE} label="Sleeve" /></Field>
              <Field label="Fit"><Sel value={f.fit} set={(v) => set('fit', v)} list={FIT} label="Fit" /></Field>
            </div>
            <Field label="Colours" wide>
              <div className="pk" role="group">
                {COLOURS.slice(0, extraColour === null ? 3 : COLOURS.length).map(([c, hex]) => {
                  const on = f.colours.includes(c)
                  return <button type="button" key={c} role="checkbox" aria-checked={on} className={on ? 'on' : ''} onClick={() => set('colours', on ? f.colours.filter((x) => x !== c) : [...f.colours, c])}><i className="dot" style={{ background: hex }} />{c}</button>
                })}
                {extraColour === null && <button type="button" className="dash" onClick={() => setExtraColour('')}><Plus size={14} /> Add colour</button>}
              </div>
            </Field>
          </Card>

          <Card icon={<Tag size={18} />} title="Sizes & price" sub="Wholesale price per piece" right={<span className="own">GST 5% · HSN {/shirt/i.test(f.type) ? '6205' : '6109'} · from Settings</span>}>
            <Field label="Sizes in one set" need wide err={E('sizes')}>
              <div className="pk" role="group">{SIZES.map((z) => { const on = f.sizes.includes(z); return <button type="button" key={z} role="checkbox" aria-checked={on} className={on ? 'on' : ''} onClick={() => set('sizes', on ? f.sizes.filter((x) => x !== z) : [...f.sizes, z])}>{on && <Tick size={14} />}{z}</button> })}</div>
            </Field>
            <div className="f3 wide">
              <Field label="Price per piece" need err={E('price')}><span className="inp"><em>₹</em><input inputMode="numeric" value={f.price} onChange={(e) => set('price', e.target.value.replace(/\D/g, '').slice(0, 5))} placeholder="300" /><em>/pc</em></span></Field>
              <Field label="Set price" extra="auto" hint={sizes.length ? `1 set = ${sizes.length} pcs (${sizes.join(' · ')})` : undefined}><span className="inp ro"><em>₹</em><input readOnly value={setPrice ? setPrice.toLocaleString('en-IN') : ''} placeholder="—" /></span></Field>
              <Field label="MRP on tag" extra="for shops" err={E('mrp')}><span className="inp"><em>₹</em><input inputMode="numeric" value={f.mrp} onChange={(e) => set('mrp', e.target.value.replace(/\D/g, '').slice(0, 5))} placeholder="799" /></span></Field>
            </div>
            <Field label="Minimum order"><span className="inp"><input inputMode="numeric" value={f.min} onChange={(e) => set('min', e.target.value.replace(/\D/g, '').slice(0, 3))} /><em>sets</em></span></Field>
            <Field label="Ready to send"><Sel value={f.ready} set={(v) => set('ready', v)} list={READY} label="Ready to send" /></Field>
          </Card>

          <Card icon={<Cube size={18} />} title="Opening stock" sub="Pieces ready now in the unit">
            <div className="ost wide">
              {SIZES.map((z) => {
                const inSet = f.sizes.includes(z)
                return <label key={z} className={inSet ? '' : 'off'}><span>{z}{!inSet && ' · not in set'}</span>{inSet ? <input inputMode="numeric" value={f.open[z] ?? ''} placeholder="0" onChange={(e) => set('open', { ...f.open, [z]: e.target.value.replace(/\D/g, '').slice(0, 5) })} aria-label={`Opening stock ${z}`} /> : <b>—</b>}</label>
              })}
            </div>
            <p className="fnote wide"><Alert size={14} /> {total ? `${total} pcs · ${fullSets} full sets.${firstOut ? ` ${firstOut} runs out first.` : ''}` : 'No stock yet. You can add it later in Stock.'}</p>
          </Card>
        </div>

        <div className="fside">
          <section className="dcard fprev">
            <div className="fph"><span>Preview</span><em>How shops see it</em></div>
            <div className="dpv">
              <span className="ph">{photos[0] ? <img src={photos[0]} alt="" /> : <span className="noph"><Img size={26} /><em>Cover photo shows here</em></span>}{f.markNew && <i>New</i>}</span>
              <b>{f.name.trim() || 'Design name'}</b>
              <span className="pr2"><b>₹{price || '—'}</b> /pc</span>
              <em>{range ? `${range} set` : 'Pick sizes'} · Min {f.min || 1} sets · {f.ready === 'Made to order' ? 'Made to order' : total ? 'In stock' : 'No stock yet'}</em>
            </div>
          </section>

          <section className="dcard fside2">
            <h3>When you save</h3>
            <div className="tgr"><span className="two"><b>Show on shop link</b><em>Shops can order it from kuppayam.in/order</em></span><label className="sw"><input type="checkbox" checked={f.onLink} onChange={(e) => set('onLink', e.target.checked)} aria-label="Show on shop link" /><i /></label></div>
            <div className="tgr"><span className="two"><b>Send to {f.type ? f.type.toLowerCase().replace(' tees', ' tee') : ''} shops</b><em>{f.type ? `WhatsApp message to ${buyers || 'all'} shop${buyers === 1 ? '' : 's'} that buy ${f.type.toLowerCase()}` : 'Pick a type first'}</em></span><label className="sw"><input type="checkbox" checked={f.toShops} onChange={(e) => set('toShops', e.target.checked)} aria-label="Send to shops" /><i /></label></div>
            <div className="tgr"><span className="two"><b>Mark as New</b><em>New tag shows for 15 days</em></span><label className="sw"><input type="checkbox" checked={f.markNew} onChange={(e) => set('markNew', e.target.checked)} aria-label="Mark as New" /><i /></label></div>
            {f.toShops && <div className="wamsg"><span>Message</span><p>{msg}</p></div>}
          </section>

          <button className="db-dark tall" onClick={() => save(f.toShops)}><Chat size={16} /> {f.toShops ? 'Save & share with shops' : 'Save design'}</button>
          <div className="f2b"><button className="ghost" onClick={() => save(false)}>Save only</button><button className="ghost" onClick={onCancel}>Cancel</button></div>
          {tried && !ok && <p className="ferr">{Object.keys(errs).length} thing{Object.keys(errs).length > 1 ? 's' : ''} to fix before saving.</p>}
        </div>
      </div>
    </div>
  )
}
