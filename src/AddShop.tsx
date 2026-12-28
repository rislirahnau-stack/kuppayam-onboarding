import { useState, type ReactNode } from 'react'
import { Back, Camera, Doc, Pin, Shirt, Store, Tick, Chat } from './formicons'
import { SHOPS, SHOP_IDS, type Shop, type ShopId } from './data'

/* Figma "✅ FINAL pages": 05c · Add shop. */

const TYPES = ["Men's wear", 'Family store', 'Textiles', 'Boutique', 'Online seller']
const DISTRICTS = ['Kasaragod', 'Kannur', 'Wayanad', 'Kozhikode', 'Malappuram', 'Palakkad', 'Thrissur', 'Ernakulam', 'Idukki', 'Kottayam', 'Alappuzha', 'Pathanamthitta', 'Kollam', 'Thiruvananthapuram']
const VIA = ['Bus parcel', 'DTDC courier', 'Lorry transport', 'Pickup from unit']
const PAY = ['On delivery', '15 days', '30 days', '45 days']
const BUYS = ['Polo T-shirts', 'Round neck tees', 'Printed tees', 'Casual shirts', 'Formal shirts', 'Kasavu & festival']
const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
const STAFF = [{ name: 'Ahnas K', area: 'Kozhikode' }, { name: 'Rinshad P', area: 'Malappuram' }]
const OWNER_OK = 40000

export type NewShop = { id: ShopId; shop: Shop; sendLink: boolean }

const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean)
  return ((w[0]?.[0] ?? 'N') + (w[1]?.[0] ?? w[0]?.[1] ?? 'S')).toUpperCase()
}
const uniqueId = (name: string): ShopId => {
  const base = initials(name)
  if (!SHOP_IDS.includes(base)) return base
  let n = 2
  while (SHOP_IDS.includes(`${base}${n}`)) n++
  return `${base}${n}`
}
const digits = (v: string) => v.replace(/\D/g, '').slice(0, 10)
const phone = (v: string) => (v.length > 5 ? `${v.slice(0, 5)} ${v.slice(5)}` : v)
const range = (picked: string[]) => { const s = SIZES.filter((z) => picked.includes(z)); return s.length ? (s.length === 1 ? s[0] : `${s[0]}–${s[s.length - 1]}`) : '' }

function Card({ icon, title, sub, right, children }: { icon: ReactNode; title: string; sub: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="dcard fcard">
      <div className="seth"><span className="seti">{icon}</span><div><h2>{title}</h2><p>{sub}</p></div>{right && <div className="setr">{right}</div>}</div>
      <div className="fbody">{children}</div>
    </section>
  )
}
function Field({ label, need, opt, hint, err, children, wide }: { label: string; need?: boolean; opt?: boolean; hint?: ReactNode; err?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`fld${wide ? ' wide' : ''}${err ? ' bad' : ''}`}>
      <span className="fl">{label}{need && <i> *</i>}{opt && <em> · optional</em>}</span>
      {children}
      {err ? <span className="fh r">{err}</span> : hint && <span className="fh">{hint}</span>}
    </label>
  )
}
function Pick({ list, value, set, many }: { list: string[]; value: string[]; set: (v: string[]) => void; many?: boolean }) {
  return (
    <div className="pk" role={many ? 'group' : 'radiogroup'}>
      {list.map((o) => {
        const on = value.includes(o)
        return <button type="button" key={o} role={many ? 'checkbox' : 'radio'} aria-checked={on} className={on ? 'on' : ''}
          onClick={() => set(many ? (on ? value.filter((x) => x !== o) : [...value, o]) : [o])}>{on && <Tick size={14} />}{o}</button>
      })}
    </div>
  )
}

export default function AddShop({ me, say, onSave, onCancel }: { me: string; say: (t: string) => void; onSave: (s: NewShop) => void; onCancel: () => void }) {
  const [f, setF] = useState({
    name: '', owner: '', mobile: '', wa: 'same', waNum: '', type: [] as string[],
    street: '', town: '', district: 'Kozhikode', pin: '', via: ['Bus parcel'], office: '',
    gst: '', limit: '40000', oldDue: '', oldBy: '', pay: ['30 days'], buys: [] as string[], sizes: ['M', 'L', 'XL'], note: '',
    staff: '', welcome: true, designs: true, ownerOk: false,
  })
  const [tried, setTried] = useState(false)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))

  const staff = f.staff || (STAFF.find((s) => s.area === f.district)?.name ?? me)
  const staffArea = STAFF.find((s) => s.name === staff)?.area
  const dup = f.mobile.length === 10 ? SHOP_IDS.find((id) => SHOPS[id].mobile === f.mobile) : undefined
  const limit = Number(f.limit) || 0
  const needOwner = limit > OWNER_OK
  const errs: Record<string, string> = {}
  if (!f.name.trim()) errs.name = 'Write the shop name'
  if (!f.owner.trim()) errs.owner = 'Write the owner name'
  if (f.mobile.length !== 10) errs.mobile = 'Mobile needs 10 numbers'
  else if (dup) errs.mobile = `${SHOPS[dup].name} already has this number`
  if (f.wa === 'other' && f.waNum.length !== 10) errs.waNum = 'WhatsApp needs 10 numbers'
  if (!f.type.length) errs.type = 'Pick one'
  if (!f.town.trim()) errs.town = 'Write the town'
  if (f.pin && f.pin.length !== 6) errs.pin = 'PIN has 6 numbers'
  if (f.gst && f.gst.length !== 15) errs.gst = 'GSTIN has 15 letters and numbers'
  if (needOwner && !f.ownerOk) errs.limit = `Above ₹40,000 needs owner OK (turn it on at the right)`
  const ok = Object.keys(errs).length === 0
  const E = (k: string) => (tried ? errs[k] : undefined)

  const id = uniqueId(f.name || 'New Shop')
  const town = f.town.trim() || 'Town'
  const buys = f.buys.length ? f.buys : ['Polo T-shirts']
  const welcome = `Hi ${f.owner.trim().split(' ')[0] || 'there'}, welcome to Kuppayam Wholesale! Order anytime here: kuppayam.in/order/${id}. Credit ₹${limit.toLocaleString('en-IN')}, pay within ${f.pay[0] === 'On delivery' ? 'on delivery' : f.pay[0]}.`

  const save = (sendLink: boolean) => {
    setTried(true)
    if (!ok) { say('Some details are missing. Check the fields in red.'); return }
    const due = Number(f.oldDue) || 0
    const shop: Shop = {
      name: f.name.trim(), owner: f.owner.trim(), mobile: f.mobile, district: f.district, isNew: true,
      place: town, via: f.via[0] === 'DTDC courier' ? 'Courier' : f.via[0] === 'Lorry transport' ? 'Lorry' : f.via[0] === 'Pickup from unit' ? 'Pickup' : 'Bus parcel',
      last: 'New shop', since: String(new Date().getFullYear()), limit, pays: 'UPI',
      usual: buys.map((b) => b.toLowerCase().replace('polo t-shirts', 'polo tees').replace(' & festival', ' tees')).slice(0, 2).join(', '),
      due: due ? { amt: due, text: f.oldBy ? `old due · by ${new Date(f.oldBy).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : 'old due', tone: 'n', used: `₹${(due / 1000).toFixed(1)}k of ₹${limit / 1000}k credit` } : undefined,
    }
    onSave({ id, shop, sendLink })
  }

  return (
    <div className="pz addf">
      <div className="fcrumb"><button onClick={onCancel}><Back size={15} /> Shops</button><span>/</span><b>Add shop</b><em>Fields with * are needed</em></div>
      <div className="fbanner">
        <span className="fbi"><Camera size={18} /></span>
        <div><b>Fill faster with a photo</b><p>Reading a visiting card or GST certificate comes with the AI step. For now, type the details below.</p></div>
        <button className="ghost sm" onClick={() => say('GSTIN lookup is not connected yet. Type the GSTIN in Billing & credit.')}><Doc size={15} /> Fill from GSTIN</button>
        <button className="db-dark auto" onClick={() => say('Card scanning comes with the AI step. Type the details for now.')}><Camera size={15} /> Scan card</button>
      </div>

      <div className="fgrid">
        <div className="fmain">
          <Card icon={<Store size={18} />} title="Shop details" sub="Who you sell to">
            <Field label="Shop name" need err={E('name')}><input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Eg. New Style Mens" /></Field>
            <Field label="Owner name" need err={E('owner')}><input value={f.owner} onChange={(e) => set('owner', e.target.value)} placeholder="Eg. Faisal T" /></Field>
            <Field label="Mobile" need err={E('mobile')} hint={f.mobile.length === 10 && !dup ? <span className="g">No other shop has this number</span> : undefined}>
              <span className="inp"><em>+91</em><input inputMode="numeric" value={phone(f.mobile)} onChange={(e) => set('mobile', digits(e.target.value))} placeholder="98950 41726" />{f.mobile.length === 10 && !dup && <span className="newt"><Tick size={13} /> New</span>}</span>
            </Field>
            <Field label="WhatsApp" err={E('waNum')} hint="Bills and shop link go here">
              {f.wa === 'same'
                ? <span className="inp sel"><em>+91</em><select value="same" onChange={(e) => set('wa', e.target.value)}><option value="same">Same as mobile</option><option value="other">Another number</option></select></span>
                : <span className="inp"><em>+91</em><input inputMode="numeric" autoFocus value={phone(f.waNum)} onChange={(e) => set('waNum', digits(e.target.value))} placeholder="WhatsApp number" /><button type="button" className="lnk2 mut2" onClick={() => set('wa', 'same')}>Same as mobile</button></span>}
            </Field>
            <Field label="Shop type" need wide err={E('type')}><Pick list={TYPES} value={f.type} set={(v) => set('type', v)} /></Field>
          </Card>

          <Card icon={<Pin size={18} />} title="Address & delivery" sub="Where goods go and how">
            <Field label="Building, street" wide><input value={f.street} onChange={(e) => set('street', e.target.value)} placeholder="Eg. Near KSRTC stand, Main Road" /></Field>
            <div className="f3 wide">
              <Field label="Town" need err={E('town')}><input value={f.town} onChange={(e) => set('town', e.target.value)} placeholder="Eg. Tirur" /></Field>
              <Field label="District" need><span className="inp sel"><select value={f.district} onChange={(e) => set('district', e.target.value)}>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></span></Field>
              <Field label="PIN" err={E('pin')}><input inputMode="numeric" value={f.pin} onChange={(e) => set('pin', e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="676101" /></Field>
            </div>
            <Field label="How goods go" need wide><Pick list={VIA} value={f.via} set={(v) => set('via', v)} /></Field>
            {f.via[0] !== 'Pickup from unit' && (
              <Field label={f.via[0] === 'Bus parcel' ? 'Parcel office' : f.via[0] === 'DTDC courier' ? 'Courier branch' : 'Lorry office'} wide
                hint={f.via[0] === 'Bus parcel' ? 'Bus parcel shops collect here. Shown on the parcel slip.' : 'Shown on the dispatch slip.'}>
                <input value={f.office} onChange={(e) => set('office', e.target.value)} placeholder={`Eg. ${town === 'Town' ? 'Tirur' : town} bus stand parcel office`} />
              </Field>
            )}
          </Card>

          <Card icon={<Doc size={18} />} title="Billing & credit" sub="For GST bills and payment due dates" right={<span className="own">Above ₹40,000 needs owner OK</span>}>
            <Field label="GSTIN" opt err={E('gst')} hint="Leave empty if the shop has no GST. Bills still go."><input value={f.gst} onChange={(e) => set('gst', e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 15))} placeholder="32 · · · · · · · · · · · · ·" /></Field>
            <Field label="Credit limit" err={E('limit')} hint="From Settings · new shop credit"><span className="inp"><em>₹</em><input inputMode="numeric" value={limit ? limit.toLocaleString('en-IN') : ''} onChange={(e) => set('limit', e.target.value.replace(/\D/g, '').slice(0, 7))} placeholder="40,000" /></span></Field>
            <Field label="Old due" opt hint="Money the shop owes from phone orders before the app. Shows in Payments."><span className="inp"><em>₹</em><input inputMode="numeric" value={f.oldDue} onChange={(e) => set('oldDue', e.target.value.replace(/\D/g, '').slice(0, 7))} placeholder="0" /></span></Field>
            <Field label="Old due by" hint="Only if there is an old due"><input type="date" value={f.oldBy} disabled={!Number(f.oldDue)} onChange={(e) => set('oldBy', e.target.value)} /></Field>
            <Field label="Pay within" wide><Pick list={PAY} value={f.pay} set={(v) => set('pay', v)} /></Field>
          </Card>

          <Card icon={<Shirt size={18} />} title="What they buy" sub="Helps you share the right designs">
            <Field label="Designs" wide><Pick many list={BUYS} value={f.buys} set={(v) => set('buys', v)} /></Field>
            <Field label="Sizes" wide><Pick many list={SIZES} value={f.sizes} set={(v) => set('sizes', v)} /></Field>
            <Field label="Note" opt wide><input value={f.note} onChange={(e) => set('note', e.target.value)} placeholder="Eg. Buys more before Onam and Vishu. Likes dark colours." /></Field>
          </Card>
        </div>

        <div className="fside">
          <section className="dcard fprev">
            <div className="fph"><span>Preview</span><em>How it shows in Shops</em></div>
            <div className="fpc"><span className="ini lg o">{initials(f.name || 'New Shop')}</span><span className="two"><b>{f.name.trim() || 'New shop'}</b><em>{f.owner.trim() || 'Owner'} · {town}, {f.district}</em></span></div>
            <div className="chips3 nb"><span>Credit ₹{limit.toLocaleString('en-IN')} · {f.pay[0] === 'On delivery' ? 'on delivery' : f.pay[0]}</span><span>{f.via[0].replace(' transport', '').replace(' from unit', '')}</span>{range(f.sizes) && <span>{range(f.sizes)}</span>}<span className="g">New shop</span></div>
          </section>

          <section className="dcard fside2">
            <h3>Who looks after this shop</h3>
            <span className="fl">Staff</span>
            <span className="inp sel"><select value={staff} onChange={(e) => set('staff', e.target.value)}>{STAFF.map((s) => <option key={s.name} value={s.name}>{s.name} · {s.area}</option>)}</select></span>
            <span className="fh">{staffArea === f.district ? `${f.town.trim() || f.district} is in ${staff.split(' ')[0]}'s area.` : 'Picked by you.'} You can change it.</span>
          </section>

          <section className="dcard fside2">
            <h3>When you save</h3>
            <div className="tgr"><span className="two"><b>Send welcome on WhatsApp</b><em>With the shop link, so they can order from the app</em></span><label className="sw"><input type="checkbox" checked={f.welcome} onChange={(e) => set('welcome', e.target.checked)} aria-label="Send welcome on WhatsApp" /><i /></label></div>
            <div className="tgr"><span className="two"><b>Share new designs</b><em>{buys.slice(0, 2).join(' and ')}, {range(f.sizes) || 'all sizes'}</em></span><label className="sw"><input type="checkbox" checked={f.designs} onChange={(e) => set('designs', e.target.checked)} aria-label="Share new designs" /><i /></label></div>
            <div className="tgr"><span className="two"><b>Ask for owner OK</b><em>Only needed for credit above ₹40,000</em></span><label className="sw"><input type="checkbox" checked={f.ownerOk} disabled={!needOwner} onChange={(e) => set('ownerOk', e.target.checked)} aria-label="Ask for owner OK" /><i /></label></div>
            {f.welcome && <div className="wamsg"><span>Welcome message</span><p>{welcome}</p></div>}
          </section>

          <button className="db-dark tall" onClick={() => save(f.welcome)}><Chat size={16} /> {f.welcome ? 'Save & send shop link' : 'Save shop'}</button>
          <div className="f2b"><button className="ghost" onClick={() => save(false)}>Save only</button><button className="ghost" onClick={onCancel}>Cancel</button></div>
          {tried && !ok && <p className="ferr">{Object.keys(errs).length} thing{Object.keys(errs).length > 1 ? 's' : ''} to fix before saving.</p>}
        </div>
      </div>
    </div>
  )
}
