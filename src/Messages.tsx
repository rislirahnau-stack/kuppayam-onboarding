import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Bell, Brush, Clip, Clock, Doc, Heart, Link, Pause, Phone, Play, Plus, Rupee, Search, Send, Shirt, Spark, Tick, Truck } from './icons'
import { DESIGNS, SHOPS, inr, nowTime, type DesignId, type ShopId } from './data'
import type { Line } from './NewOrder'

/* Figma "✅ FINAL pages": 07 Messages, 08 Messages · Templates. */

type Msg =
  | { k: 'in' | 'out'; t: string; at: string }
  | { k: 'day'; t: string }
  | { k: 'sys'; t: string }
  | { k: 'found'; t: string; lines: Line[]; at: string }
  | { k: 'design'; d: DesignId; at: string }
  | { k: 'voice'; t: string; at: string; secs: number }
  | { k: 'note'; at: string; lines: Line[] }
  | { k: 'pay'; amt: number; ref: string; at: string }
  | { k: 'bill'; ref: string; at: string }

type Chat = {
  id: ShopId; preview: string; at: string; unread: boolean
  chips: { t: string; r?: boolean }[]; stats: [string, string, boolean?][]
  recent: { id: string; sub: string; st: string }[]; likes: string[]; notes: { t: string; by: string }[]
  reply: { ml: string; short: string; en: string }; msgs: Msg[]
}

const CHATS: Chat[] = [
  { id: 'FH', preview: 'Bakki ₹18,400 innu ayakkam', at: '10:20 AM', unread: true,
    chips: [{ t: '₹18,400 due today', r: true }, { t: 'KP-1045 on the way' }], stats: [['Due', '₹18,400', true], ['Credit', '46%'], ['This month', '1 order']],
    recent: [{ id: 'KP-1045', sub: 'Polo tees · 120 pcs', st: 'On the way' }, { id: 'KP-1043', sub: 'Denim shirts · 80 pcs', st: 'Delivered' }],
    likes: ['Navy polo', 'Denim shirt'], notes: [{ t: 'Likes navy and dark colours. Asks for more XL in polo.', by: '16 Dec · Ahnas K' }],
    reply: { ml: 'Ok, thank you 🙏 ₹18,400-nte UPI link ithaa: kuppayam.in/pay/FH-18400. Payment kittiyaal udane ariyikkam.', short: 'Thank you 🙏 UPI link: kuppayam.in/pay/FH-18400', en: 'Thank you 🙏 Here is the UPI link for ₹18,400: kuppayam.in/pay/FH-18400. We will confirm once it comes in.' },
    msgs: [
      { k: 'day', t: 'Today' },
      { k: 'in', t: 'Hi, Navy polo XL stock undo? 10 set venam', at: '10:05 AM' },
      { k: 'found', t: 'Navy polo · 10 sets · 50 pcs · ₹16,000', lines: [{ d: 'navy', sets: 10 }], at: '' },
      { k: 'design', d: 'navy', at: '10:07 AM' },
      { k: 'out', t: 'XL 24 pcs und. 10 set ready aakkam 👍', at: '10:08 AM' },
      { k: 'voice', t: 'Ok, order cheyyam. Last payment ₹20,000 ayachittund', at: '10:12 AM', secs: 14 },
      { k: 'sys', t: '₹20,000 received by UPI on 15 Dec · matched to KP-1043' },
      { k: 'note', at: '10:15 AM', lines: [{ d: 'olive', sets: 5 }, { d: 'kasavu', sets: 4 }, { d: 'printed', sets: 3 }] },
      { k: 'in', t: 'Bakki ₹18,400 innu ayakkam', at: '10:20 AM' },
    ] },
  { id: 'TM', preview: 'KP-1047 eppo dispatch aakum?', at: '10:42 AM', unread: true,
    chips: [{ t: 'KP-1047 new' }, { t: 'KP-1042 packing' }], stats: [['Due', '₹0'], ['Credit', '0%'], ['This month', '2 orders']],
    recent: [{ id: 'KP-1047', sub: 'Kasavu tees · 100 pcs', st: 'New' }, { id: 'KP-1042', sub: 'Navy polo · 100 pcs', st: 'Packing' }],
    likes: ['Kasavu border tee', 'Navy polo'], notes: [{ t: 'Orders big lots by lorry. Wants S–XL sets.', by: '9 Dec · Ahnas K' }],
    reply: { ml: 'Innu 6 PM-nu ready aakum, lorry-il ayakkam. Tracking link ayakkam 👍', short: 'Innu 6 PM, lorry-il 👍', en: 'It will be ready today by 6 PM and go by lorry. I will send the tracking link 👍' },
    msgs: [
      { k: 'day', t: 'Yesterday' },
      { k: 'in', t: 'KP-1042 navy polo eppo varum?', at: '5:10 PM' },
      { k: 'out', t: 'Naale packing kazhiyum, 17-nu lorry-il ayakkam', at: '5:14 PM' },
      { k: 'day', t: 'Today' },
      { k: 'sys', t: 'Order KP-1047 came from the shop link · 100 pcs Kasavu tees' },
      { k: 'in', t: 'KP-1047 eppo dispatch aakum?', at: '10:42 AM' },
    ] },
  { id: 'RG', preview: 'Payment naale cheyyam, sorry', at: '9:15 AM', unread: true,
    chips: [{ t: '₹27,300 overdue', r: true }, { t: 'KP-1044 packing' }], stats: [['Due', '₹27,300', true], ['Credit', '55%'], ['This month', '1 order']],
    recent: [{ id: 'KP-1044', sub: 'Formal shirts · 60 pcs', st: 'Packing' }, { id: 'KP-1040', sub: 'Formal shirts · 120 pcs', st: 'Delivered' }],
    likes: ['Formal shirt · Sky'], notes: [{ t: 'Bus parcel to Mukkam stand. Calls before 11 AM.', by: '2 Dec · Ahnas K' }],
    reply: { ml: 'Sheri 👍 Bus parcel innu 4:30-nu. ₹27,300-nte UPI link ithaa: kuppayam.in/pay/RG-27300', short: 'Sheri 👍 UPI link: kuppayam.in/pay/RG-27300', en: 'Sure 👍 The bus parcel goes today at 4:30. Here is the UPI link for ₹27,300: kuppayam.in/pay/RG-27300' },
    msgs: [
      { k: 'day', t: 'Today' },
      { k: 'out', t: 'KP-1044 formal shirts innu 4 PM-nu ready aakum', at: '8:50 AM' },
      { k: 'in', t: 'Bus parcel 4:30-nu alle?', at: '9:12 AM' },
      { k: 'in', t: 'Payment naale cheyyam, sorry', at: '9:15 AM' },
    ] },
  { id: 'SP', preview: 'KP-1046 payment Friday tharam', at: 'Yesterday', unread: false,
    chips: [{ t: '₹18,400 due Fri' }, { t: 'KP-1041 sent today' }], stats: [['Due', '₹18,400'], ['Credit', '61%'], ['This month', '2 orders']],
    recent: [{ id: 'KP-1046', sub: 'Printed tees · 80 pcs', st: 'Delivered' }, { id: 'KP-1041', sub: 'Olive crew tees · 60 pcs', st: 'On the way' }],
    likes: ['Printed tee', 'Olive crew tee'], notes: [{ t: 'Asks for new prints every month.', by: '30 Nov · Ahnas K' }],
    reply: { ml: 'Thank you 🙏 KP-1041 olive tees innu DTDC-il ayachu. Tracking: 74120402', short: 'KP-1041 ayachu 👍 DTDC 74120402', en: 'Thank you 🙏 KP-1041 olive tees went today by DTDC. Tracking: 74120402' },
    msgs: [
      { k: 'day', t: 'Yesterday' },
      { k: 'out', t: 'KP-1046 printed tees bus parcel-il ayachittund', at: '4:35 PM' },
      { k: 'in', t: 'KP-1046 payment Friday tharam', at: '6:02 PM' },
      { k: 'day', t: 'Today' },
      { k: 'sys', t: 'KP-1046 delivered to Style Point at 9:40 AM' },
    ] },
]

type Props = { q: string; setQ: (v: string) => void; tab: 'chats' | 'templates'; unread: Set<ShopId>; markRead: (id: ShopId) => void; newOrder: (shop: ShopId, lines?: Line[]) => void; say: (t: string) => void; phone: string }

export default function Messages(p: Props) {
  return p.tab === 'chats' ? <Chats {...p} /> : <Templates q={p.q} say={p.say} phone={p.phone} />
}

function Chats({ q, setQ, unread, markRead, newOrder, say }: Props) {
  const [chats, setChats] = useState(CHATS)
  const [cur, setCur] = useState<ShopId>('FH')
  const [filter, setFilter] = useState<'all' | 'unread' | 'due'>('all')
  const [text, setText] = useState('')
  const [lang, setLang] = useState<'ml' | 'en'>('ml')
  const [short, setShort] = useState(false)
  const [picker, setPicker] = useState(false)
  const [noteDraft, setNoteDraft] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [checked, setChecked] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  const c = chats.find((x) => x.id === cur)!
  const s = SHOPS[cur]
  const needle = q.trim().toLowerCase()
  const list = chats.filter((x) => (filter === 'unread' ? unread.has(x.id) : filter === 'due' ? !!SHOPS[x.id].due : true))
    .filter((x) => !needle || `${SHOPS[x.id].name} ${SHOPS[x.id].place} ${x.preview}`.toLowerCase().includes(needle))
  const reply = lang === 'en' ? c.reply.en : short ? c.reply.short : c.reply.ml

  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight }) }, [cur, c.msgs.length])
  useEffect(() => { setLang('ml'); setShort(false); setPicker(false); setNoteDraft(null); setChecked(false) }, [cur])

  const push = (m: Msg, preview: string) => setChats((cs) => cs.map((x) => (x.id === cur ? { ...x, msgs: [...x.msgs, m], preview: `You: ${preview}`, at: nowTime() } : x)))
  const send = () => { const t = text.trim(); if (!t) return; push({ k: 'out', t, at: nowTime() }, t); setText('') }
  const open = (id: ShopId) => { setCur(id); markRead(id) }

  return (
    <div className="ms">
      <section className="dcard mlist" aria-label="Chats">
        <div className="mlh">
          <h2>Chats</h2>
          <div className="db-tabs mini" role="tablist" aria-label="Filter chats">
            {(['all', 'unread', 'due'] as const).map((f) => (
              <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : f === 'unread' ? <>Unread <span className="n">{unread.size}</span></> : <>Due <span className="n">{chats.filter((x) => SHOPS[x.id].due).length}</span></>}
              </button>
            ))}
          </div>
        </div>
        <label className="mfind"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shop" aria-label="Search shop" /></label>
        <ul>
          {list.map((x) => (
            <li key={x.id}>
              <button className={x.id === cur ? 'on' : ''} onClick={() => open(x.id)} aria-current={x.id === cur ? 'true' : undefined}>
                <span className="ini lg">{x.id}</span>
                <span className="mt"><b>{SHOPS[x.id].name}</b><em>{x.preview}</em></span>
                <span className="mr"><span className={unread.has(x.id) ? 'o' : ''}>{x.at}</span>{unread.has(x.id) && <i>1</i>}</span>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="none">No chats here.</li>}
        </ul>
      </section>

      <section className="dcard conv" aria-label={`Chat with ${s.name}`}>
        <header className="cvh">
          <span className="ini lg">{cur}</span>
          <div className="who"><b>{s.name}</b><em>{s.place} · via WhatsApp</em></div>
          <div className="cvchips">{c.chips.map((ch) => <span key={ch.t} className={ch.r ? 'r' : ''}>{ch.t}</span>)}</div>
          <button className="call" aria-label={`Call ${s.name}`} onClick={() => say(`Calling ${s.name}…`)}><Phone size={16} /></button>
        </header>

        <div className="cvbody" ref={scroller}>
          {c.msgs.map((m, i) => {
            const key = `${cur}-${i}`
            if (m.k === 'day') return <span key={key} className="day">{m.t}</span>
            if (m.k === 'sys') return <span key={key} className="sys"><Tick size={14} /> {m.t}</span>
            if (m.k === 'in' || m.k === 'out') return <div key={key} className={`bub ${m.k}`}><p>{m.t}</p><em>{m.at}{m.k === 'out' && <span className="ticks"> ✓✓</span>}</em></div>
            if (m.k === 'found') return dismissed.has(key) ? null : (
              <div key={key} className="bub ai">
                <span className="ait"><Spark size={14} /> Order found in this message</span>
                <b>{m.t}</b>
                <div className="aib"><button className="dk" onClick={() => newOrder(cur, m.lines)}>Create order</button><button onClick={() => setDismissed((d) => new Set(d).add(key))}>Not now</button></div>
              </div>
            )
            if (m.k === 'design') { const d = DESIGNS[m.d]; return (
              <div key={key} className="bub out dcrd">
                <img src={`/dash/${d.img}.webp`} alt="" width={56} height={56} />
                <div><b>{d.name.replace(' · Sky', '')}</b><em>{inr(d.price)}/pc · {d.sizes[0]}–{d.sizes[d.sizes.length - 1]} set</em><button onClick={() => say('Catalogue is the next screen we build.')}>View in catalogue →</button></div>
              </div>
            ) }
            if (m.k === 'voice') return <Voice key={key} m={m} />
            if (m.k === 'note') return (
              <div key={key} className="bub in hnote">
                <div className="paper" role="img" aria-label="Photo of a handwritten order list">
                  <span>Kuppayam order –</span>
                  {m.lines.map((l) => <span key={l.d}>{DESIGNS[l.d].name.split(' ')[0]} {l.d === 'olive' ? 'crew' : l.d === 'kasavu' ? 'tee' : 'tee'} – {l.sets} set</span>)}
                </div>
                <div className="bub ai flat">
                  <span className="ait"><Spark size={14} /> AI read {m.lines.length} designs · {m.lines.reduce((a, l) => a + l.sets, 0)} sets</span>
                  {checked && <ul className="read">{m.lines.map((l) => <li key={l.d}>{DESIGNS[l.d].name} <b>{l.sets} sets</b></li>)}</ul>}
                  <div className="aib"><button className="dk" onClick={() => newOrder(cur, m.lines)}>Add to order</button><button onClick={() => setChecked((v) => !v)} aria-expanded={checked}>{checked ? 'Hide items' : 'Check items'}</button></div>
                </div>
                <em>{m.at}</em>
              </div>
            )
            if (m.k === 'pay') return <div key={key} className="bub out pay"><b>Pay {inr(m.amt)}</b><em>{m.ref} · UPI</em><span className="pn">Pay now</span><em>{m.at} ✓✓</em></div>
            if (m.k === 'bill') return <div key={key} className="bub out doc"><Doc size={22} /><div><b>Bill {m.ref}.pdf</b><em>GST bill · 1 page</em></div><em>{m.at} ✓✓</em></div>
            return null
          })}
        </div>

        <div className="cvfoot">
          <div className="aireply">
            <div className="arh"><span className="ait"><Spark size={14} /> AI reply</span><em>{lang === 'en' ? 'English' : 'Manglish · same as the shop'}</em></div>
            <p>{reply}</p>
            <div className="aib">
              <button className="dk" onClick={() => { setText(reply); input.current?.focus() }}>Use this</button>
              <button onClick={() => setShort((v) => !v)} disabled={lang === 'en'}>{short ? 'Make longer' : 'Make shorter'}</button>
              <button onClick={() => setLang((l) => (l === 'ml' ? 'en' : 'ml'))}>{lang === 'ml' ? 'English' : 'Manglish'}</button>
            </div>
          </div>
          <div className="qa">
            <div className="qa-dd">
              <button onClick={() => setPicker((v) => !v)} aria-expanded={picker}><Shirt size={15} /> Share design</button>
              {picker && (
                <ul className="pdd up" aria-label="Pick a design">
                  {(Object.keys(DESIGNS) as DesignId[]).map((d) => (
                    <li key={d}><button onClick={() => { push({ k: 'design', d, at: nowTime() }, DESIGNS[d].name); setPicker(false) }}><img src={`/dash/${DESIGNS[d].img}.webp`} alt="" width={30} height={30} /><span className="two"><b>{DESIGNS[d].name}</b><em>{inr(DESIGNS[d].price)}/pc</em></span></button></li>
                  ))}
                </ul>
              )}
            </div>
            <button onClick={() => push({ k: 'out', t: `Order here, pick designs and sizes: kuppayam.in/order/${cur}`, at: nowTime() }, 'Order link')}><Link size={15} /> Order link</button>
            <button disabled={!s.due} title={s.due ? undefined : 'Nothing due'} onClick={() => s.due && push({ k: 'pay', amt: s.due.amt, ref: c.recent.find((r) => r.st === 'Delivered')?.id ?? '', at: nowTime() }, `UPI link ${inr(s.due.amt)}`)}><Rupee size={15} /> UPI link</button>
            <button onClick={() => push({ k: 'bill', ref: c.recent[c.recent.length - 1].id, at: nowTime() }, 'Bill')}><Doc size={15} /> Send bill</button>
            <button onClick={() => newOrder(cur)}><Plus size={15} /> New order</button>
          </div>
          <form className="comp" onSubmit={(e) => { e.preventDefault(); send() }}>
            <button type="button" className="clip" aria-label="Attach a photo or file" onClick={() => say('Attach a photo or a PDF bill. (Demo)')}><Clip size={19} /></button>
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" aria-label="Message" />
            <button type="submit" className="go" aria-label="Send" disabled={!text.trim()}><Send size={18} /></button>
          </form>
        </div>
      </section>

      <aside className="dcard prof" aria-label={`${s.name} profile`}>
        <div className="pfh"><span className="ini xl">{cur}</span><b>{s.name}</b><em>{s.place} · customer since {s.since}</em></div>
        <div className="stats">{c.stats.map(([k, v, r]) => <div key={k}><span>{k}</span><b className={r ? 'r' : ''}>{v}</b></div>)}</div>
        <h3>Recent orders</h3>
        <ul className="ro">{c.recent.map((r) => <li key={r.id}><div><b>#{r.id}</b><em>{r.sub}</em></div><span className={`st ${r.st.toLowerCase().replace(/ /g, '-')}`}>{r.st}</span></li>)}</ul>
        <h3>Interested in</h3>
        <div className="tags">{c.likes.map((l) => <span key={l}>{l}</span>)}</div>
        <div className="nth"><h3>Notes</h3><button onClick={() => setNoteDraft('')} disabled={noteDraft !== null}><Plus size={13} /> Add note</button></div>
        {noteDraft !== null && (
          <form className="nadd" onSubmit={(e) => { e.preventDefault(); const t = noteDraft.trim(); if (t) setChats((cs) => cs.map((x) => (x.id === cur ? { ...x, notes: [{ t, by: '16 Dec · Ahnas K' }, ...x.notes] } : x))); setNoteDraft(null) }}>
            <textarea autoFocus value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="What should the team remember about this shop?" rows={3} maxLength={240} aria-label="New note" />
            <div><button type="button" onClick={() => setNoteDraft(null)}>Cancel</button><button type="submit" className="dk">Save note</button></div>
          </form>
        )}
        {c.notes.map((n, i) => <div className="pnote" key={i}><p>{n.t}</p><em>{n.by}</em></div>)}
        <button className="db-dark tall" onClick={() => newOrder(cur)}><Plus size={16} /> New order for {s.name}</button>
      </aside>
    </div>
  )
}

function Voice({ m }: { m: { t: string; at: string; secs: number } }) {
  const [play, setPlay] = useState(false)
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!play) return
    const id = window.setInterval(() => setT((v) => { if (v >= m.secs) { setPlay(false); return 0 } return v + 0.25 }), 250)
    return () => clearInterval(id)
  }, [play, m.secs])
  const bars = [6, 10, 14, 8, 16, 12, 18, 10, 6, 12, 16, 9, 14, 7, 11, 15, 8, 12, 6, 10]
  const left = Math.ceil(m.secs - t)
  return (
    <div className="bub in voice">
      <div className="vrow">
        <button className="vp" onClick={() => setPlay((v) => !v)} aria-label={play ? 'Pause voice note' : 'Play voice note'}>{play ? <Pause size={14} /> : <Play size={14} />}</button>
        <span className="wave" aria-hidden="true">{bars.map((h, i) => <i key={i} style={{ height: h }} className={i / bars.length < (t / m.secs || (play ? 0 : 0.55)) ? 'f' : ''} />)}</span>
        <span className="vt">0:{String(play || t ? left : m.secs).padStart(2, '0')}</span>
      </div>
      <span className="ait"><Spark size={14} /> Voice note · AI text</span>
      <p>{m.t}</p>
      <em>{m.at}</em>
    </div>
  )
}

/* ---------------- Templates ---------------- */

type Lang = 'en' | 'mg' | 'ml'
type Tpl = { id: string; name: string; sub: string; icon: typeof Link; body: Record<Lang, string>; when: string[]; pick: number; done: string }
const TOKENS = ['Shop name', 'Amount', 'Order no', 'Pay link', 'Due date', 'Order link', 'Sent by', 'Tracking', 'Design', 'Price']
const SAMPLE: Record<string, string> = { 'Shop name': 'Fashion Hub', Amount: '₹18,400', 'Order no': 'KP-1043', 'Pay link': 'kuppayam.in/pay/FH-18400', 'Due date': '16 Dec', 'Order link': 'kuppayam.in/order/FH', 'Sent by': 'DTDC courier', Tracking: '74120338', Design: 'Navy polo', Price: '₹320' }
const TAP = 'Only when I tap Send'
const TPLS: Tpl[] = [
  { id: 'link', name: 'Order link', sub: 'Shops pick designs and pay', icon: Link, when: [TAP, 'Every Monday · 10:00 AM'], pick: 0, done: 'Send it from any chat with “Order link”.',
    body: { en: 'Hi {Shop name} 👋\nNew designs are in. Pick designs and sizes here and pay by UPI: {Order link}\nThank you – Kuppayam Wholesale', mg: 'Hi {Shop name} 👋\nPuthiya designs vannittund. Designum sizum ivide select cheythu UPI vazhi pay cheyyaam: {Order link}\nThank you – Kuppayam Wholesale', ml: 'നമസ്കാരം {Shop name} 👋\nപുതിയ ഡിസൈനുകൾ വന്നിട്ടുണ്ട്. ഡിസൈനും സൈസും ഇവിടെ തിരഞ്ഞെടുത്ത് UPI വഴി അടയ്ക്കാം: {Order link}\nനന്ദി – കുപ്പായം Wholesale' } },
  { id: 'sent', name: 'Order sent', sub: 'Courier and tracking details', icon: Truck, when: ['When the order is marked Sent', TAP], pick: 0, done: 'Sent today 10:30 AM to Style Point (KP-1041).',
    body: { en: 'Hi {Shop name} 👋\nOrder {Order no} is on the way by {Sent by}.\nTracking: {Tracking}\nThank you – Kuppayam Wholesale', mg: 'Hi {Shop name} 👋\nOrder {Order no} {Sent by} vazhi ayachittund.\nTracking: {Tracking}\nThank you – Kuppayam Wholesale', ml: 'നമസ്കാരം {Shop name} 👋\nഓർഡർ {Order no} {Sent by} വഴി അയച്ചിട്ടുണ്ട്.\nട്രാക്കിംഗ്: {Tracking}\nനന്ദി – കുപ്പായം Wholesale' } },
  { id: 'remind', name: 'Payment reminder', sub: 'Amount, order and UPI link', icon: Bell, when: ['On due date · 10:00 AM', '1 day before due date', TAP], pick: 0, done: 'Sent today 10:00 AM to Fashion Hub. Next: Fri 10:00 AM to Style Point.',
    body: { en: 'Hi {Shop name} 👋\n{Amount} is due today for order {Order no}\nPay by UPI here: {Pay link}\nThank you – Kuppayam Wholesale', mg: 'Hi {Shop name} 👋\nOrder {Order no}-nte {Amount} innu aanu due.\nUPI vazhi ivide pay cheyyaam: {Pay link}\nThank you – Kuppayam Wholesale', ml: 'നമസ്കാരം {Shop name} 👋\nഓർഡർ {Order no}-ന്റെ {Amount} ഇന്നാണ് അടയ്ക്കേണ്ടത്.\nUPI വഴി ഇവിടെ അടയ്ക്കാം: {Pay link}\nനന്ദി – കുപ്പായം Wholesale' } },
  { id: 'new', name: 'New designs', sub: 'Ask shops if they like it', icon: Brush, when: [TAP, 'Every Monday · 10:00 AM'], pick: 0, done: 'Send it from Catalogue or from any chat.',
    body: { en: 'Hi {Shop name} 👋\n{Design} is new this week, {Price}/pc.\nReply YES and we keep a set for you.\nThank you – Kuppayam Wholesale', mg: 'Hi {Shop name} 👋\n{Design} ee aazhcha puthiyathanu, {Price}/pc.\nYES ennu reply cheythaal oru set maatti vekkam.\nThank you – Kuppayam Wholesale', ml: 'നമസ്കാരം {Shop name} 👋\n{Design} ഈ ആഴ്ചത്തെ പുതിയ ഡിസൈൻ ആണ്, {Price}/pc.\nYES എന്ന് മറുപടി അയച്ചാൽ ഒരു സെറ്റ് മാറ്റി വെക്കാം.\nനന്ദി – കുപ്പായം Wholesale' } },
  { id: 'got', name: 'Payment received', sub: 'Thank-you after UPI', icon: Heart, when: ['Right after payment', TAP], pick: 0, done: 'Sent 15 Dec to Fashion Hub for ₹20,000.',
    body: { en: 'Hi {Shop name} 👋\nWe got {Amount} for order {Order no}. Thank you!\n– Kuppayam Wholesale', mg: 'Hi {Shop name} 👋\nOrder {Order no}-nu {Amount} kitti. Thank you!\n– Kuppayam Wholesale', ml: 'നമസ്കാരം {Shop name} 👋\nഓർഡർ {Order no}-ന് {Amount} കിട്ടി. നന്ദി!\n– കുപ്പായം Wholesale' } },
]
const autoLabel = (t: Tpl) => (t.when[t.pick] === TAP ? null : t.when[t.pick].replace('On due date · 10:00 AM', 'on due date').replace('When the order is marked Sent', 'when marked Sent').replace('Right after payment', 'after payment').replace(' · 10:00 AM', '').replace('1 day before due date', '1 day before due').toLowerCase())
const split = (body: string) => body.split(/(\{[^}]+\})/g)

function Templates({ q, say, phone }: { q: string; say: (t: string) => void; phone: string }) {
  const [tpls, setTpls] = useState(TPLS)
  const [cur, setCur] = useState('remind')
  const [lang, setLang] = useState<Lang>('en')
  const [edit, setEdit] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)
  const t = tpls.find((x) => x.id === cur)!
  const body = t.body[lang]
  const set = (f: (x: Tpl) => Tpl) => setTpls((ts) => ts.map((x) => (x.id === cur ? f(x) : x)))
  const auto = t.when[t.pick] !== TAP
  const needle = q.trim().toLowerCase()
  const list = tpls.filter((x) => !needle || `${x.name} ${x.sub}`.toLowerCase().includes(needle))
  useEffect(() => { if (edit) area.current?.focus() }, [edit])

  const render = (str: string, sample: boolean): ReactNode => split(str).map((part, i) => {
    const m = part.match(/^\{(.+)\}$/)
    if (!m) return <Fragment key={i}>{part}</Fragment>
    return sample ? <Fragment key={i}>{SAMPLE[m[1]] ?? m[1]}</Fragment> : <span key={i} className="tok">{m[1]}</span>
  })

  return (
    <div className="tp">
      <section className="dcard tlist" aria-label="Templates">
        <h2>Templates</h2><p>{tpls.length} ready messages</p>
        <ul>
          {list.map((x) => {
            const a = autoLabel(x)
            return (
              <li key={x.id}><button className={x.id === cur ? 'on' : ''} onClick={() => { setCur(x.id); setEdit(false) }} aria-current={x.id === cur ? 'true' : undefined}>
                <span className="tic"><x.icon size={18} /></span>
                <span className="tt"><b>{x.name}</b><em>{x.sub}</em><span className={a ? 'g' : ''}>{a ? `Auto · ${a}` : 'Tap to send'}</span></span>
              </button></li>
            )
          })}
        </ul>
        <div className="tfoot"><b>Sent from the office number</b><p>Shops see one Kuppayam number, so every reply comes back here.</p></div>
      </section>

      <section className="dcard ted" aria-label={`Edit ${t.name}`}>
        <div className="teh">
          <div><h2>{t.name}</h2><p>{t.id === 'remind' ? 'Goes to shops with money due' : t.sub}</p></div>
          <label className="sw"><span>Auto send</span><input type="checkbox" checked={auto} onChange={(e) => set((x) => ({ ...x, pick: e.target.checked ? 0 : x.when.indexOf(TAP) }))} disabled={x0(t)} /><i /></label>
        </div>
        <div className="tlang"><span>Language</span>
          <div className="db-tabs seg2" role="radiogroup" aria-label="Message language">
            {([['en', 'English'], ['mg', 'Manglish'], ['ml', 'മലയാളം']] as [Lang, string][]).map(([k, l]) => <button key={k} role="radio" aria-checked={lang === k} className={lang === k ? 'on' : ''} onClick={() => { setLang(k); setEdit(false) }} lang={k === 'ml' ? 'ml' : undefined}>{l}</button>)}
          </div>
        </div>
        {edit
          ? <textarea ref={area} className="tbody edit" value={body} rows={6} onChange={(e) => set((x) => ({ ...x, body: { ...x.body, [lang]: e.target.value } }))} onBlur={() => setEdit(false)} aria-label="Message text" />
          : <button className="tbody" onClick={() => setEdit(true)} aria-label="Edit message text" lang={lang === 'ml' ? 'ml' : undefined}>{body.split('\n').map((ln, i) => <span key={i} className="ln">{render(ln, false)}</span>)}</button>}
        <span className="lab">Add detail</span>
        <div className="toks">{TOKENS.filter((k) => !body.includes(`{${k}}`)).slice(0, 5).map((k) => <button key={k} onClick={() => set((x) => ({ ...x, body: { ...x.body, [lang]: x.body[lang].replace(/\n([^\n]*)$/, ` {${k}}\n$1`) } }))}><Plus size={12} /> {k}</button>)}</div>
        <hr />
        <span className="lab dk">When to send</span>
        <div className="when" role="radiogroup" aria-label="When to send">
          {t.when.map((w, i) => <button key={w} role="radio" aria-checked={t.pick === i} className={t.pick === i ? 'on' : ''} onClick={() => set((x) => ({ ...x, pick: i }))}><i />{w}</button>)}
        </div>
        <div className="tbtns">
          <button className="ghost" onClick={() => say(`Test message sent to your WhatsApp (+91 ${phone}).`)}><Send size={16} /> Send test to me</button>
          <button className="db-dark auto" onClick={() => say(`${t.name} saved.`)}><Tick size={16} /> Save template</button>
        </div>
      </section>

      <section className="dcard tprev" aria-label="Preview">
        <h2>How the shop sees it</h2><p>Preview with Fashion Hub (sample)</p>
        <div className="wa">
          <div className="wah"><span className="wlogo" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 82 82"><circle cx="41" cy="41" r="41" fill="#F2620F" /><circle cx="31.5" cy="31.5" r="6" fill="#231912" /><circle cx="50.5" cy="31.5" r="6" fill="#231912" /><circle cx="31.5" cy="50.5" r="6" fill="#231912" /><circle cx="50.5" cy="50.5" r="6" fill="#231912" /></svg></span><b>Kuppayam Wholesale</b><span className="vf"><Tick size={10} strokeWidth={3} /></span></div>
          <div className="wab" lang={lang === 'ml' ? 'ml' : undefined}>
            {body.split('\n').map((ln, i) => <p key={i}>{render(ln, true)}</p>)}
            {t.id === 'remind' && <div className="wcard"><b>Pay ₹18,400</b><em>KP-1043 · Denim shirts · UPI</em><span>Pay now</span></div>}
            {t.id === 'link' && <div className="wcard"><b>Kuppayam order page</b><em>6 designs · pick sizes · pay by UPI</em><span>Open</span></div>}
            {t.id === 'sent' && <div className="wcard"><b>DTDC · 74120338</b><em>KP-1043 · 80 pcs · 2 boxes</em><span>Track parcel</span></div>}
            {t.id === 'new' && <div className="wcard img"><img src="/dash/navy.webp" alt="" width={44} height={44} /><div><b>Navy polo</b><em>₹320/pc · S–XXL</em></div></div>}
            <em className="wt">10:00 AM <Tick size={12} strokeWidth={2.6} /></em>
          </div>
          <div className="wq">{(t.id === 'remind' ? ['Paid ✓', 'Pay tomorrow', 'Call me'] : t.id === 'new' ? ['YES', 'Show more'] : t.id === 'sent' ? ['Got it 👍', 'Call me'] : t.id === 'link' ? ['Send catalogue', 'Call me'] : ['👍']).map((r) => <span key={r}>{r}</span>)}</div>
        </div>
        <div className="tdone"><Clock size={17} /> {auto ? t.done : 'Goes only when you tap Send in a chat or an order.'}</div>
      </section>
    </div>
  )
}
const x0 = (t: Tpl) => !t.when.includes(TAP)
