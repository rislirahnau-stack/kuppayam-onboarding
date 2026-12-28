import { useState } from 'react'
import { Alert, Heart, Plus, Right, Send, Spark, Tick } from './icons'
import { type ShopId } from './data'

/* Figma "✅ FINAL pages": AI Design. Ideas use catalogue photos as samples. */

const Again = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4" /></svg>

const TYPES = ['Polo', 'Crew tee', 'Shirt']
const COLOURS = ['Off-white', 'Navy', 'Olive', 'Black', 'Sky blue']
const FOR = ['Onam', 'Daily wear', 'Office', 'Wedding']
const IDEAS = [
  { k: 'A', name: 'Kasavu line tee', img: 'white' },
  { k: 'B', name: 'Onam print tee', img: 'printed' },
  { k: 'C', name: 'Navy with gold tip', img: 'navy' },
  { k: 'D', name: 'Olive festive crew', img: 'olive' },
]
const FEEDBACK: { id: ShopId; name: string; note: string; tone: 'o' | 'n' }[] = [
  { id: 'FH', name: 'Fashion Hub', note: 'Wants 10 sets', tone: 'o' },
  { id: 'TM', name: 'Trend Mens', note: 'Liked', tone: 'o' },
  { id: 'SP', name: 'Style Point', note: 'Liked', tone: 'o' },
  { id: 'RG', name: 'Royal Gents', note: 'No reply', tone: 'n' },
  { id: 'GP', name: 'Gents Point', note: 'Not now', tone: 'n' },
]
const PAST = [
  { name: 'Kasavu border tee', img: 'white', note: 'In catalogue · 280 sold', g: true },
  { name: 'Navy polo', img: 'navy', note: 'In catalogue · 320 sold', g: true },
  { name: 'Printed tee', img: 'printed', note: 'In catalogue · 150 sold', g: true },
  { name: 'Denim shirt', img: 'denim', note: 'Made to order · 5 days', g: false },
]

function Chips({ label, list, value, set }: { label: string; list: string[]; value: string; set: (v: string) => void }) {
  return (
    <div className="ai-grp" role="radiogroup" aria-label={label}>
      <span className="lab">{label}</span>
      <div className="ai-chips">
        {list.map((c) => <button key={c} role="radio" aria-checked={value === c} className={value === c ? 'on' : ''} onClick={() => set(c)}>{c}</button>)}
      </div>
    </div>
  )
}

export default function AiDesign({ q, say, newOrder }: { q: string; say: (t: string) => void; newOrder: (s: ShopId) => void }) {
  const [text, setText] = useState('Onam special tee for men. Off-white cotton, thin gold kasavu line on the sleeve ends. Simple and classy.')
  const [type, setType] = useState('Crew tee')
  const [colour, setColour] = useState('Off-white')
  const [use, setUse] = useState('Onam')
  const [busy, setBusy] = useState(false)
  const [round, setRound] = useState(0)
  const [pick, setPick] = useState('A')
  const [asked, setAsked] = useState(false)
  const [added, setAdded] = useState<Set<string>>(new Set())
  const needle = q.trim().toLowerCase()
  const past = PAST.filter((p) => !needle || p.name.toLowerCase().includes(needle))
  const idea = IDEAS.find((i) => i.k === pick)!

  const make = () => {
    if (!text.trim()) { say('Write a few words about the design first.'); return }
    setBusy(true)
    window.setTimeout(() => { setBusy(false); setRound((r) => r + 1); setPick('A'); setAsked(false); say(`4 new ideas ready for “${use} ${type.toLowerCase()}”. These are sample pictures.`) }, 1100)
  }

  return (
    <div className="pz ai">
      <div className="ai-top">
        <section className="dcard ai-form">
          <div className="ai-h"><span className="ai-ic"><Spark size={18} /></span><div><h2>Describe your design</h2><p>English or Malayalam is fine</p></div></div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Describe your design" placeholder="Eg. Navy polo with a thin gold line on the collar" />
          <Chips label="Type" list={TYPES} value={type} set={setType} />
          <Chips label="Colour" list={COLOURS} value={colour} set={setColour} />
          <Chips label="For" list={FOR} value={use} set={setUse} />
          <button className="ai-make" onClick={make} disabled={busy}><Spark size={17} /> {busy ? 'Making ideas…' : 'Make 4 ideas'}</button>
          <p className="ai-note"><Alert size={14} /> Uses AI credits · about 4 credits for 4 ideas</p>
        </section>

        <div className="pg-col">
          <section className={`dcard ai-ideas${busy ? ' busy' : ''}`} key={round}>
            <div className="ch">
              <div><h2>4 ideas · {use} {type === 'Crew tee' ? 'tee' : type.toLowerCase()}</h2><p>Pick one, then add it to catalogue or ask shops first</p></div>
              <button className="ghost sm" onClick={make} disabled={busy}><Again /> Try again</button>
            </div>
            <div className="ai-grid" role="radiogroup" aria-label="Ideas">
              {IDEAS.map((i) => (
                <button key={i.k} role="radio" aria-checked={pick === i.k} className={`ai-card${pick === i.k ? ' on' : ''}`} onClick={() => { setPick(i.k); setAsked(false) }}>
                  <span className="ph"><img src={`/cat/${i.img}.webp`} alt="" /><i>Idea {i.k}</i></span>
                  <b>{i.name}</b>
                  <em>{pick === i.k ? 'Selected' : 'Tap to select'}</em>
                </button>
              ))}
            </div>
            <div className="ai-foot">
              <span>Idea {pick} selected</span>
              <button className="ghost" disabled={asked} onClick={() => { setAsked(true); say(`“${idea.name}” sent to 5 shops on WhatsApp. Their replies will show in Shop feedback.`) }}>{asked ? <><Tick size={16} /> Sent to shops</> : <><Send size={16} /> Ask shops if they like it</>}</button>
              <button className="db-dark auto" disabled={added.has(idea.name)} onClick={() => { setAdded((s) => new Set(s).add(idea.name)); say(`“${idea.name}” added to the catalogue as a draft. The office will set the price.`) }}>{added.has(idea.name) ? <><Tick size={16} /> Added</> : <><Plus size={16} /> Add to catalogue</>}</button>
            </div>
          </section>

          <section className="dcard ai-fb">
            <div className="ch"><div><h2>Shop feedback</h2><p>Last idea sent: Navy polo · gold tip · sent to 5 shops yesterday</p></div><span className="ai-liked"><Heart size={15} /> 3 of 5 liked</span></div>
            <div className="ai-shops">
              {FEEDBACK.map((f) => (
                <button key={f.id} className={`ai-shop ${f.tone}`} onClick={() => (f.id === 'FH' ? newOrder('FH') : say(`${f.name}: ${f.note.toLowerCase()}.`))}>
                  <span className="ini">{f.id}</span><span className="two"><b>{f.name}</b><em>{f.note}</em></span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="dcard ai-past">
        <div className="ch"><div><h2>Past ideas</h2><p>Ideas you made before and what happened to them</p></div><button className="lnk" onClick={() => say('All 12 past ideas are in the Figma prototype.')}>See all <Right size={14} /></button></div>
        <div className="ai-pl">
          {past.map((p) => (
            <div key={p.name} className="ai-pi"><img src={`/dash/${p.img}.webp`} alt="" /><div><b>{p.name}</b><em className={p.g ? 'g' : ''}>{p.note}</em></div></div>
          ))}
          {past.length === 0 && <p className="none">No past ideas match “{q}”.</p>}
        </div>
      </section>
    </div>
  )
}
