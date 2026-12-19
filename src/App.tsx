import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import wordmark from './assets/wordmark.svg'
import { LANGS, makeT, type Lang, type T } from './i18n'
import {
  ArrowLeft, ArrowRight, Box, Check, ChevronDown, Clipboard, External, Help, Hourglass, Lock,
  Message, Share, Shield, Wallet,
} from './components/Icons'

const PROTOTYPE_URL =
  'https://www.figma.com/proto/YDFRp1LSJTrheLYYWuV7Xc/Kuppayam?page-id=997%3A18&node-id=1174-102&starting-point-node-id=1174%3A102&scaling=scale-down-width&content-scaling=fixed'

const STAFF_ID = 'KP-0142'

const DISTRICTS = [
  'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki', 'Ernakulam',
  'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod',
]

type Shop = { id: string; name: string; town: string }
// Sample shops: only Kozhikode has matched shops in this demo.
const SHOPS_BY_DISTRICT: Record<string, Shop[]> = {
  Kozhikode: [
    { id: 'fh', name: 'Fashion Hub', town: 'Kozhikode' },
    { id: 'tm', name: 'Trend Mens', town: 'Vadakara' },
    { id: 'rg', name: 'Royal Gents', town: 'Mukkam' },
    { id: 'sp', name: 'Style Point', town: 'Feroke' },
  ],
}

const SCENES = ['unit', 'sms', 'area', 'shops', 'office', 'approved']

type Step = 0 | 1 | 2 | 3 | 4 | 5

const fmtPhone = (d: string) => (d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d)
const initials = (s: string) => s.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const t = useMemo(() => makeT(lang), [lang])
  const [step, setStep] = useState<Step>(0)
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [area, setArea] = useState('')
  const shops = SHOPS_BY_DISTRICT[area] ?? []
  const [picked, setPicked] = useState<Set<string>>(new Set(shops.map((s) => s.id)))

  useEffect(() => {
    setPicked(new Set((SHOPS_BY_DISTRICT[area] ?? []).map((s) => s.id)))
  }, [area])

  useEffect(() => {
    document.documentElement.lang = lang === 'ml' ? 'ml' : 'en'
  }, [lang])

  useEffect(() => {
    // Preload the next scene so the panel swaps without a flash.
    const next = SCENES[step + 1]
    if (next) new Image().src = `/scenes/${next}.webp`
  }, [step])

  const go = (s: Step) => {
    setStep(s)
    window.scrollTo({ top: 0 })
  }
  const phoneFull = `+91 ${fmtPhone(phone)}`
  const firstName = name.trim().split(/\s+/)[0] || name
  const pickedCount = shops.filter((s) => picked.has(s.id)).length

  const stepLabel = step <= 3 ? t('Step {n} of 4', { n: step + 1 }) : step === 4 ? t('All steps done') : t('Approved')
  const activeBars = Math.min(step + 1, 4)

  return (
    <div className="page" data-lang={lang}>
      <main className="left">
        <header className="topbar">
          <div className="brand">
            <Logo />
            <img src={wordmark} width={124} height={23} alt="Kuppayam" />
            <span className="tag">WHOLESALE</span>
          </div>
          <div className="progress" aria-label={stepLabel}>
            <span>{stepLabel}</span>
            <div className="bars">
              {[0, 1, 2, 3].map((i) => (
                <i key={i} className={i < activeBars ? 'on' : ''} />
              ))}
            </div>
          </div>
        </header>

        <section className="body" key={step}>
          {step === 0 && <StepNumber t={t} phone={phone} setPhone={setPhone} onNext={() => go(1)} />}
          {step === 1 && <StepCode t={t} phoneFull={phoneFull} onBack={() => go(0)} onNext={() => go(2)} />}
          {step === 2 && (
            <StepDetails
              t={t} name={name} setName={setName} area={area} setArea={setArea}
              lang={lang} setLang={setLang} onBack={() => go(1)} onNext={() => go(3)}
            />
          )}
          {step === 3 && (
            <StepShops
              t={t} area={area} shops={shops} picked={picked} setPicked={setPicked}
              onBack={() => go(2)} onNext={() => go(4)}
            />
          )}
          {step === 4 && (
            <StepSent
              t={t} name={name} phoneFull={phoneFull} area={area} shopCount={pickedCount} onNext={() => go(5)}
            />
          )}
          {step === 5 && <StepApproved t={t} firstName={firstName} shopCount={pickedCount} onRestart={() => go(0)} />}
        </section>

        <footer className="foot">
          <div className="seg" role="radiogroup" aria-label="Language">
            {LANGS.map((l) => (
              <button
                key={l.id}
                role="radio"
                aria-checked={lang === l.id}
                className={lang === l.id ? 'on' : ''}
                onClick={() => setLang(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>
          <a className="help" href="https://wa.me/" target="_blank" rel="noreferrer">
            <Help size={15} /> {t('Need help?')} <span>{t('WhatsApp the office')}</span>
          </a>
        </footer>
      </main>

      <Panel t={t} step={step} area={area} firstName={firstName} shopCount={shops.length} />
    </div>
  )
}

function Logo() {
  return (
    <svg width="33" height="33" viewBox="0 0 33 33" aria-hidden="true">
      <circle cx="16.5" cy="16.5" r="16.5" fill="#F2620F" />
      <circle cx="16.5" cy="16.5" r="12.5" fill="none" stroke="#231912" strokeWidth="1.3" />
      <circle cx="13.3" cy="13.3" r="2.5" fill="#231912" />
      <circle cx="19.7" cy="13.3" r="2.5" fill="#231912" />
      <circle cx="13.3" cy="19.7" r="2.5" fill="#231912" />
      <circle cx="19.7" cy="19.7" r="2.5" fill="#231912" />
    </svg>
  )
}

/* ---------- shared bits ---------- */

function Eyebrow({ tone, icon, children }: { tone?: 'green' | 'amber'; icon: ReactNode; children: ReactNode }) {
  return <span className={`eyebrow ${tone ?? ''}`}>{icon}{children}</span>
}

function Headline({ light, bold }: { light: string; bold: string }) {
  return (
    <h1 className="headline">
      <span className="light">{light}</span>
      <span className="bold">{bold}</span>
    </h1>
  )
}

function Cta({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button className="cta" onClick={onClick} disabled={disabled}>
      {children} <ArrowRight size={18} />
    </button>
  )
}

function BackLink({ t, onClick }: { t: T; onClick: () => void }) {
  return (
    <button className="back" onClick={onClick}>
      <ArrowLeft size={14} /> {t('Back')}
    </button>
  )
}

/* ---------- OB1 ---------- */

function StepNumber({ t, phone, setPhone, onNext }: { t: T; phone: string; setPhone: (s: string) => void; onNext: () => void }) {
  const [touched, setTouched] = useState(false)
  const ok = /^[6-9]\d{9}$/.test(phone)
  const submit = () => (ok ? onNext() : setTouched(true))
  return (
    <>
      <Eyebrow icon={<Box size={14} />}>{t('Invited by Kuppayam office')}</Eyebrow>
      <Headline light={t('Welcome to the')} bold={t('Kuppayam team.')} />
      <p className="sub">{t("Sign in with the mobile number the office invited. We'll send you a 6-digit code.")}</p>
      <form className="field" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <label htmlFor="phone">{t('Mobile number')}</label>
        <div className={`input phone ${touched && !ok ? 'err' : ''}`}>
          <span className="cc">+91</span>
          <input
            id="phone" inputMode="numeric" autoComplete="tel-national" autoFocus
            value={fmtPhone(phone)} placeholder={t('10-digit number')}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
          />
        </div>
        <small className={touched && !ok ? 'err' : ''}>
          {touched && !ok ? t('Enter a 10-digit mobile number.') : t('Use the number the office invited.')}
        </small>
        <Cta onClick={submit}>{t('Send code')}</Cta>
      </form>
      <p className="note">{t('Already joined? The same number logs you in.')}</p>
    </>
  )
}

/* ---------- OB2 ---------- */

function StepCode({ t, phoneFull, onBack, onNext }: { t: T; phoneFull: string; onBack: () => void; onNext: () => void }) {
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [left, setLeft] = useState(24)
  const [resent, setResent] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const full = code.every((c) => c !== '')

  useEffect(() => {
    refs.current[0]?.focus()
  }, [])
  useEffect(() => {
    if (left <= 0) return
    const id = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(id)
  }, [left])

  const setAt = (i: number, v: string) => {
    const digits = v.replace(/\D/g, '')
    if (digits.length > 1) {
      // Pasted or autofilled code.
      const next = [...code]
      digits.slice(0, 6 - i).split('').forEach((d, k) => (next[i + k] = d))
      setCode(next)
      refs.current[Math.min(i + digits.length, 5)]?.focus()
      return
    }
    const next = [...code]
    next[i] = digits
    setCode(next)
    if (digits && i < 5) refs.current[i + 1]?.focus()
  }

  return (
    <>
      <Eyebrow icon={<Message size={14} />}>{t('Code sent by SMS')}</Eyebrow>
      <Headline light={t('Enter the')} bold={t('6-digit code.')} />
      <p className="sub">{t("Type the code from the SMS to check it's really you.")}</p>
      <form className="field" onSubmit={(e) => { e.preventDefault(); if (full) onNext() }}>
        <label htmlFor="otp0">{t('6-digit code')}</label>
        <div className="otp">
          {code.map((c, i) => (
            <input
              key={i}
              id={`otp${i}`}
              ref={(el) => { refs.current[i] = el }}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${i + 1}`}
              value={c}
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !code[i] && i > 0) refs.current[i - 1]?.focus()
              }}
            />
          ))}
        </div>
        <div className="sentto">
          {t('Sent to')} {phoneFull} ·{' '}
          <button type="button" className="textlink" onClick={onBack}>{t('Change number')}</button>
        </div>
        <Cta onClick={() => full && onNext()} disabled={!full}>{t('Verify & continue')}</Cta>
      </form>
      <p className="note">
        {t("Didn't get the SMS?")}{' '}
        {left > 0 ? (
          <>{t('Resend in')} 0:{String(left).padStart(2, '0')}</>
        ) : (
          <button className="textlink" onClick={() => { setLeft(24); setResent(true) }}>{t('Resend code')}</button>
        )}
        {resent && left > 20 && <span className="ok"> · {t('New code sent.')}</span>}
      </p>
    </>
  )
}

/* ---------- OB3 ---------- */

function StepDetails(props: {
  t: T; name: string; setName: (s: string) => void; area: string; setArea: (s: string) => void
  lang: Lang; setLang: (l: Lang) => void; onBack: () => void; onNext: () => void
}) {
  const { t, name, setName, area, setArea, lang, setLang, onBack, onNext } = props
  const [touched, setTouched] = useState(false)
  const nameOk = name.trim().length > 1
  const areaOk = area !== ''
  const ok = nameOk && areaOk
  const langs: { id: Lang; label: string }[] = [
    { id: 'en', label: 'English' }, { id: 'ml', label: 'മലയാളം' },
  ]
  return (
    <>
      <Eyebrow tone="green" icon={<Check size={14} />}>{t('Number verified')}</Eyebrow>
      <Headline light={t('Tell us')} bold={t('about you.')} />
      <p className="sub">{t('The office uses your name and area to match you with the right shops.')}</p>
      <div className="field">
        <label htmlFor="name">{t('Your name')}</label>
        <input id="name" className={`input ${touched && !nameOk ? 'err' : ''}`} value={name} placeholder={t('Type your full name')} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        {touched && !nameOk && <small className="err">{t('Please type your name.')}</small>}
      </div>
      <div className="field">
        <label htmlFor="area">{t('Your area')}</label>
        <div className="select">
          <select id="area" className={`input ${area ? '' : 'unset'} ${touched && !areaOk ? 'err' : ''}`} value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="" disabled>{t('Choose your district')}</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d} district</option>)}
          </select>
          <ChevronDown size={18} />
        </div>
        {touched && !areaOk
          ? <small className="err">{t('Please pick your district.')}</small>
          : <small>{t('Pick the district you look after.')}</small>}
      </div>
      <div className="field">
        <span className="label">{t('App language')}</span>
        <div className="chips" role="radiogroup" aria-label={t('App language')}>
          {langs.map((l) => (
            <button
              key={l.id} role="radio" aria-checked={lang === l.id}
              className={lang === l.id ? 'on' : ''} onClick={() => setLang(l.id)}
            >
              {lang === l.id && <Check size={14} />} {l.label}
            </button>
          ))}
        </div>
      </div>
      <Cta onClick={() => (ok ? onNext() : setTouched(true))}>{t('Continue')}</Cta>
      <BackLink t={t} onClick={onBack} />
    </>
  )
}

/* ---------- OB4 ---------- */

function StepShops(props: {
  t: T; area: string; shops: Shop[]; picked: Set<string>; setPicked: (s: Set<string>) => void
  onBack: () => void; onNext: () => void
}) {
  const { t, area, shops, picked, setPicked, onBack, onNext } = props
  const toggle = (id: string) => {
    const next = new Set(picked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setPicked(next)
  }
  return (
    <>
      <Eyebrow tone="green" icon={<Check size={14} />}>{t('Matched to {area}', { area })}</Eyebrow>
      <Headline light={t('Shops you')} bold={t('look after.')} />
      <p className="sub">{t("The office matched these shops to your area. Untick any shop that isn't yours.")}</p>
      {shops.length > 0 ? (
        <div className="shoplist">
          {shops.map((s) => (
            <label key={s.id} className="shop">
              <input type="checkbox" checked={picked.has(s.id)} onChange={() => toggle(s.id)} />
              <span className="box"><Check size={13} strokeWidth={3} /></span>
              <span className="avatar">{initials(s.name)}</span>
              <span className="meta"><b>{s.name}</b><em>{s.town}</em></span>
            </label>
          ))}
        </div>
      ) : (
        <div className="empty">{t('No shops matched in {area} yet. The office will add them after approval.', { area })}</div>
      )}
      {shops.length > 0 && (
        <small className="count">{t('{n} of {t} shops selected', { n: shops.filter((s) => picked.has(s.id)).length, t: shops.length })}</small>
      )}
      <Cta onClick={onNext}>{t('Send to office')}</Cta>
      <p className="note">{t('New shop? You can add it later from Shops.')}</p>
      <BackLink t={t} onClick={onBack} />
    </>
  )
}

/* ---------- OB5 ---------- */

function StepSent(props: { t: T; name: string; phoneFull: string; area: string; shopCount: number; onNext: () => void }) {
  const { t, name, phoneFull, area, shopCount, onNext } = props
  const [waiting, setWaiting] = useState(false)
  useEffect(() => {
    if (!waiting) return
    const id = setTimeout(onNext, 1600)
    return () => clearTimeout(id)
  }, [waiting, onNext])
  const rows: [string, string][] = [
    [t('Name'), name],
    [t('Mobile'), phoneFull],
    [t('Area'), `${area} district`],
    [t('Shops'), String(shopCount)],
  ]
  return (
    <>
      <Eyebrow tone="amber" icon={<Hourglass size={14} />}>{t('Waiting for office OK')}</Eyebrow>
      <Headline light={t('Sent to ')} bold={t('the office.')} />
      <p className="sub">{t("The office will check your details and shops. We'll SMS {phone} once you're approved.", { phone: phoneFull })}</p>
      <dl className="summary">
        {rows.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <Cta onClick={() => setWaiting(true)} disabled={waiting}>{t('Okay, got it')}</Cta>
      <p className="note">{waiting ? t('Demo: the office approves you in a moment…') : t('Office hours: Mon–Sat, 9:30 AM – 6:30 PM')}</p>
    </>
  )
}

/* ---------- OB6 ---------- */

function StepApproved({ t, firstName, shopCount, onRestart }: { t: T; firstName: string; shopCount: number; onRestart: () => void }) {
  const [done, setDone] = useState(false)
  const cards = [
    { icon: <Clipboard size={18} />, title: t('Take orders in the app'), sub: t('No more notes from phone calls') },
    { icon: <Share size={18} />, title: t('Share designs on WhatsApp'), sub: t('Shop link, new designs and bills') },
    { icon: <Wallet size={18} />, title: t('See every payment'), sub: t('UPI is matched to the right order') },
  ]
  return (
    <>
      <Eyebrow tone="green" icon={<Shield size={14} />}>{t('Approved by the office')}</Eyebrow>
      <Headline light={t("You're in,")} bold={`${firstName}.`} />
      <p className="sub">{t("Your staff ID is {id}. Here's what you'll do in the app every day.", { id: STAFF_ID })}</p>
      <div className="cards">
        {cards.map((c) => (
          <div key={c.title} className="card">
            <span className="tile">{c.icon}</span>
            <span className="meta"><b>{c.title}</b><em>{c.sub}</em></span>
          </div>
        ))}
      </div>
      <div className="perm"><Lock size={15} /> {t('You see orders, chats and payments for your {n} shops only.', { n: shopCount })}</div>
      {done ? (
        <div className="endnote" role="status">
          <p>{t('This web build covers onboarding. The dashboard is in the Figma prototype.')}</p>
          <div>
            <a className="textlink" href={PROTOTYPE_URL} target="_blank" rel="noreferrer">{t('View prototype')} <External size={13} /></a>
            <button className="textlink muted" onClick={onRestart}>{t('Start again')}</button>
          </div>
        </div>
      ) : (
        <>
          <Cta onClick={() => setDone(true)}>{t('Open dashboard')}</Cta>
          <button className="textlink first" onClick={() => setDone(true)}>{t('Or start with your first order')} →</button>
        </>
      )}
    </>
  )
}

/* ---------- Illustration panel ---------- */

function Panel({ t, step, area, firstName, shopCount }: { t: T; step: Step; area: string; firstName: string; shopCount: number }) {
  const hasShops = shopCount > 0
  const copy: [string, string, string][] = [
    [t('WELCOME TO THE TEAM'), t("You're joining Kuppayam."), t("We make men's T-shirts and shirts for shops across Kerala.")],
    [t('CODE SENT BY SMS'), t('A code, just for you.'), t('We send it by SMS to the number the office invited.')],
    [t('YOUR AREA'), t('Your area brings your shops.'), t('Pick your district. The office matches shops in it.')],
    [
      t('MATCHED TO {AREA}', { AREA: area.toUpperCase() }),
      hasShops ? t('{N} shops, all yours.', { N: ['Zero', 'One', 'Two', 'Three', 'Four', 'Five'][shopCount] ?? shopCount, n: shopCount }) : t('Your shops come later.'),
      hasShops ? t("Untick any shop that isn't yours.") : t('The office adds them after approval.'),
    ],
    [t('WAITING FOR OFFICE OK'), t('With the office now.'), t("Mon–Sat, 9:30 AM – 6:30 PM. We'll SMS you once approved.")],
    [t('APPROVED BY THE OFFICE'), t("You're all set, {name}.", { name: firstName }), t('Take your first order today.')],
  ]
  const [chip, head, sub] = copy[step]
  return (
    <aside className="panel" aria-label="Illustration">
      {SCENES.map((s, i) => (
        <img key={s} src={`/scenes/${s}.webp`} alt="" className={i === step ? 'on' : ''} />
      ))}
      <div className="panel-copy" key={step}>
        <span className="pchip">{chip}</span>
        <h2>{head}</h2>
        <p>{sub}</p>
      </div>
    </aside>
  )
}
