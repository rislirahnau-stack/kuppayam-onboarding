import { useState, type ReactNode } from 'react'
import { Bell, Chat, Doc, Right, Store, Tick, Wallet } from './icons'
import { DISTRICTS } from './data'
import { saveStaff } from './db'

/* Figma "✅ FINAL pages": 18 Settings. Office details are samples. */

const Lock = () => <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
const User = (p: { size?: number }) => <svg width={p.size ?? 18} height={p.size ?? 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></svg>
const Team = (p: { size?: number }) => <svg width={p.size ?? 18} height={p.size ?? 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="3.2" /><path d="M3.5 19c.7-3 2.8-4.6 5.5-4.6s4.8 1.6 5.5 4.6M15.5 6.2a3 3 0 0 1 0 5.6M17 14.6c1.8.4 3 1.8 3.5 4.4" /></svg>
const Out = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h9" /></svg>

function Card({ icon, title, sub, right, children, wide }: { icon: ReactNode; title: string; sub: string; right?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`dcard setc${wide ? ' wide2' : ''}`}>
      <div className="seth"><span className="seti">{icon}</span><div><h2>{title}</h2><p>{sub}</p></div><div className="setr">{right ?? <span className="own"><Lock /> Owner only</span>}</div></div>
      {children}
    </section>
  )
}
const Row = ({ k, children }: { k: string; children: ReactNode }) => <div className="srow"><span>{k}</span><div>{children}</div></div>
const Toggle = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => (
  <label className="sw"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} aria-label={label} /><i /></label>
)

type Props = { name: string; phone: string; email?: string; area?: string; userId?: string; nextBill: string; say: (t: string) => void; onLogout: () => void; templates: () => void }

export default function Settings({ name, phone, email, area, userId, nextBill, say, onLogout, templates }: Props) {
  const [edit, setEdit] = useState(false)
  const [me, setMe] = useState({ name: name.trim() || 'Ahnas K', area: area || 'Kozhikode' })
  const [draft, setDraft] = useState(me)
  const [alerts, setAlerts] = useState({ order: true, paid: true, low: true, daily: false })
  const [sendBill, setSendBill] = useState(true)
  const [autoUpi, setAutoUpi] = useState(true)
  const flip = (k: keyof typeof alerts, label: string) => (v: boolean) => { setAlerts((a) => ({ ...a, [k]: v })); say(`${label} alerts ${v ? 'on' : 'off'}.`) }

  return (
    <div className="pz setg">
      <Card icon={<User />} title="My profile" sub="Seen by the office team" right={edit
        ? <span className="eb"><button className="lnk2 mut2" onClick={() => setEdit(false)}>Cancel</button><button className="lnk2" onClick={async () => {
          const n = draft.name.trim(); if (!n) { say('Type your name first.'); return }
          const err = userId ? await saveStaff({ id: userId, full_name: n, district: draft.area, email: email ?? null }) : null
          if (err) { say(`Not saved online: ${err}`); return }
          setMe({ ...draft, name: n }); setEdit(false); say('Profile saved.')
        }}>Save</button></span>
        : <button className="lnk2" onClick={() => { setDraft(me); setEdit(true) }}>Edit</button>}>
        <Row k="Name">{edit ? <input className="sin" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-label="Name" /> : me.name}</Row>
        {email ? <Row k="Email">{email}</Row> : <Row k="Mobile">+91 {phone}</Row>}
        <Row k="Area">{edit ? <select className="sin" value={draft.area} onChange={(e) => setDraft({ ...draft, area: e.target.value })} aria-label="Area">{DISTRICTS.map((a) => <option key={a}>{a}</option>)}</select> : me.area}</Row>
        {!userId && <Row k="Staff ID">KP-0142</Row>}
        <Row k="Role"><span className="rolep">Sales staff</span></Row>
        <button className="logout" onClick={onLogout}><Out /> Log out</button>
      </Card>

      <Card icon={<Store size={18} />} title="Business profile" sub="Shown on bills and the shop link">
        <Row k="Name">Kuppayam Wholesale</Row>
        <Row k="Type">Men's T-shirts &amp; shirts · maker</Row>
        <Row k="Shop link">kuppayam.in/order</Row>
        <Row k="Sizes sold">S · M · L · XL · XXL</Row>
        <Row k="Sell in">Sets and pieces</Row>
      </Card>

      <Card icon={<Chat size={18} />} title="WhatsApp" sub="One office number for all shops">
        <Row k="Office number">+91 90480 22110 (sample) <span className="conn"><Tick size={13} /> Connected</span></Row>
        <Row k="Shops see">Kuppayam Wholesale</Row>
        <Row k="Auto messages">3 on</Row>
        <Row k="AI reply language">Same as the shop</Row>
        <button className="lnk2 tmpl" onClick={templates}>Edit message templates <Right size={14} /></button>
      </Card>

      <Card icon={<Wallet size={18} />} title="Payments & UPI" sub="Where shop payments come in">
        <Row k="UPI ID">kuppayam@upi (sample)</Row>
        <Row k="Bank account">•••• 4471</Row>
        <Row k="Credit for new shops">₹30,000</Row>
        <Row k="Auto-match UPI to orders"><Toggle on={autoUpi} set={(v) => { setAutoUpi(v); say(`Auto-match ${v ? 'on' : 'off'}.`) }} label="Auto-match UPI to orders" /></Row>
      </Card>

      <Card icon={<Doc size={18} />} title="GST & bills" sub="Printed on every bill">
        <Row k="GSTIN">32ABCDE1234F1Z5 (sample)</Row>
        <Row k="Bill number">{nextBill} next</Row>
        <Row k="HSN codes">6109 tees · 6205 shirts</Row>
        <Row k="Send bill on WhatsApp"><Toggle on={sendBill} set={(v) => { setSendBill(v); say(`Bills ${v ? 'will' : 'won’t'} go on WhatsApp.`) }} label="Send bill on WhatsApp" /></Row>
      </Card>

      <Card icon={<Bell size={18} />} title="App & alerts" sub="Only for you" right={<span />}>
        <Row k="App language">English</Row>
        <Row k="New shop order"><Toggle on={alerts.order} set={flip('order', 'New shop order')} label="New shop order alerts" /></Row>
        <Row k="Payment received"><Toggle on={alerts.paid} set={flip('paid', 'Payment received')} label="Payment received alerts" /></Row>
        <Row k="Low stock"><Toggle on={alerts.low} set={flip('low', 'Low stock')} label="Low stock alerts" /></Row>
        <Row k="Daily summary at 8 PM"><Toggle on={alerts.daily} set={flip('daily', 'Daily summary')} label="Daily summary at 8 PM" /></Row>
      </Card>

      <Card icon={<Team />} title="Team" sub="3 people use this app" wide>
        <ul className="team">
          {[[me.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(), `${me.name} (you)`, 'Sales staff', me.area, userId ? '' : 'KP-0142', true], ['RP', 'Rinshad P', 'Sales staff', 'Malappuram', 'KP-0143'], ['OW', 'Owner', 'Admin', 'All Kerala', 'KP-0001']].map(([i, n, r, a, id, you]) => (
            <li key={String(id)}><span className={`ini${you ? ' dk' : ''}`}>{i}</span><b>{n}</b><span>{r}</span><span>{a}</span><span className="rt">{id}</span></li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
