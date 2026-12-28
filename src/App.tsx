import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import wordmark from './assets/wordmark.svg'
import Loading from './Loading'
import Dashboard from './Dashboard'
import { makeT, type Lang, type T } from './i18n'
import {
  ArrowLeft, ArrowRight, Box, Check, ChevronDown, Clipboard, Hourglass, Lock,
  Help, Message, Share, Shield, Wallet,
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
// Moving parts of each scene: [file, left, top, width] in the 796×868 scene.
const LAYERS: Record<string, [string, number, number, number][]> = {
  unit: [['arm', 364, 505.5, 8.5], ['p3', 253.5, 559.5, 31.5], ['parcels', 263, 606, 58], ['parcel', 266.5, 594, 33.5], ['p4', 386.5, 598.5, 32], ['van', 225, 621, 152.5], ['tree', 295, 754, 44]],
  sms: [['w1', 228.5, 230, 36.5], ['w2', 220, 219, 53.5], ['w3', 212, 208, 70], ['badge', 302.5, 198.5, 124], ['light', 238.5, 245, 16.5], ['hand', 306, 508, 19.5], ['shackle', 563.5, 631, 26.5], ['lockbody', 547, 638, 59.5]],
  area: [['waves', 183, 480, 291], ['boat', 249, 511, 30], ['ring', 345, 494, 98], ['pinV', 264, 360, 86.5], ['pinM', 535, 415, 81.5], ['pinF', 431, 528, 72], ['pinK', 335, 392, 118]],
  shops: [['rider', 319, 483.5, 35], ['box', 312, 487, 30.5], ['head', 326, 468, 21], ['trolley', 302.5, 529, 72.5], ['tag1', 164, 279.5, 142.5], ['tag2', 292, 362.5, 138.5], ['tag3', 418.5, 419.5, 139], ['tag4', 548, 504.5, 132.5]],
  office: [['armo', 480.5, 495, 17.5], ['desk', 154.5, 463, 367], ['ui', 402.5, 475.5, 31.5], ['status', 503, 239, 158]],
  approved: [['bunting', 210.5, 355.5, 360.5], ['front', 297.5, 549, 302], ['torso', 342, 486.5, 32.5], ['arms', 337.5, 457, 41.5], ['head', 343.5, 464.5, 29.5], ['hands', 336.5, 452, 42.5], ['conf1', 264, 379, 233], ['conf2', 227, 341.5, 257.5], ['badge', 262, 236, 174]],
}
// Shop tags in the shops scene, left to right.
const SHOP_ORDER = ['fh', 'tm', 'rg', 'sp']

type Step = 0 | 1 | 2 | 3 | 4 | 5

const initials = (s: string) => s.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()

export default function App() {
  const [lang] = useState<Lang>('en')
  const t = useMemo(() => makeT(lang), [lang])
  const [view, setView] = useState<'onboarding' | 'loading' | 'dashboard'>(() => (/^#\/(dashboard|orders|messages|shops|payments|catalogue|stock|sales|settings|help|ai-design)/.test(location.hash) ? 'dashboard' : 'onboarding'))
  const [step, setStep] = useState<Step>(0)
  const [email, setEmail] = useState('')
  const [viaGoogle, setViaGoogle] = useState(false)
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

  useEffect(() => {
    const onHash = () => setView(/^#\/(dashboard|orders|messages|shops|payments|catalogue|stock|sales|settings|help|ai-design)/.test(location.hash) ? 'dashboard' : 'onboarding')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const openDashboard = () => { setView('loading'); window.scrollTo({ top: 0 }) }
  const loaded = useCallback(() => { history.pushState(null, '', '#/dashboard'); setView('dashboard') }, [])
  const restart = () => { history.pushState(null, '', location.pathname); setStep(0); setView('onboarding'); window.scrollTo({ top: 0 }) }

  const go = (s: Step) => {
    setStep(s)
    window.scrollTo({ top: 0 })
  }
  const signedInAs = viaGoogle ? 'ahnas.k@gmail.com' : email.trim().toLowerCase()
  const firstName = name.trim().split(/\s+/)[0] || name
  const pickedCount = shops.filter((s) => picked.has(s.id)).length

  const stepLabel = step <= 3 ? t('Step {n} of 4', { n: step + 1 }) : step === 4 ? t('All steps done') : t('Done')
  const activeBars = Math.min(step + 1, 4)

  if (view === 'loading') return <Loading name={name || 'Ahnas K'} onDone={loaded} />
  if (view === 'dashboard') return <Dashboard name={name || 'Ahnas K'} phone="98470 12345" prototypeUrl={PROTOTYPE_URL} onRestart={restart} />

  return (
    <div className="page" data-lang={lang}>
      <main className="left">
        <header className="topbar">
          <div className="brand">
            <Logo />
            <img src={wordmark} width={124} height={23} alt="Kuppayam" />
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
          {step === 0 && <StepSignIn t={t} email={email} setEmail={setEmail} onGoogle={() => { setViaGoogle(true); go(2) }} onNext={() => { setViaGoogle(false); go(1) }} />}
          {step === 1 && <StepCode t={t} email={signedInAs} onBack={() => go(0)} onNext={() => go(2)} />}
          {step === 2 && (
            <StepDetails
              t={t} name={name} setName={setName} area={area} setArea={setArea}
              onBack={() => go(viaGoogle ? 0 : 1)} onNext={() => go(3)}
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
              t={t} name={name} email={signedInAs} area={area} shopCount={pickedCount} onNext={() => go(5)}
            />
          )}
          {step === 5 && <StepApproved t={t} firstName={firstName} shopCount={pickedCount} onOpen={openDashboard} />}
        </section>

        <footer className="foot">
          <span />
          <HelpLink t={t} />
        </footer>
      </main>

      <Panel t={t} step={step} firstName={firstName} shopCount={pickedCount} shopNames={shops.filter((s) => picked.has(s.id)).map((s) => s.name)} shopIds={[...picked]} and={lang === 'ml' ? '' : 'and'} />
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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const GoogleG = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
  </svg>
)

function PrivacyNote({ t }: { t: T }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="privacy">
      <p>
        <Lock size={14} /> {t('We only use your email to sign you in.')}{' '}
        <button type="button" className="textlink u" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{t('Privacy')}</button>
      </p>
      {open && <p className="pmore">{t('Your email is only used to sign you in and to tell you when the office approves you. It is not shared with shops or anyone else.')}</p>}
    </div>
  )
}

function HelpLink({ t }: { t: T }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="helpwrap">
      {open && <p className="helppop" role="status">{t('Stuck? Ask the Kuppayam office to send your invite again. The same Google account or email logs you in next time.')}</p>}
      <button type="button" className="help" aria-expanded={open} onClick={() => setOpen((o) => !o)}><Help size={16} /> <span>{t('Need help?')}</span></button>
    </div>
  )
}

function StepSignIn({ t, email, setEmail, onGoogle, onNext }: { t: T; email: string; setEmail: (s: string) => void; onGoogle: () => void; onNext: () => void }) {
  const [touched, setTouched] = useState(false)
  const ok = EMAIL_RE.test(email.trim())
  const submit = () => (ok ? onNext() : setTouched(true))
  return (
    <>
      <Eyebrow icon={<Box size={14} />}>{t('Invited by Kuppayam office')}</Eyebrow>
      <Headline light={t('Welcome to the')} bold={t('Kuppayam team.')} />
      <p className="sub">{t('Sign in with Google or the email the office invited.')}</p>
      <button type="button" className="gbtn" onClick={onGoogle}><span className="gchip"><GoogleG /></span>{t('Continue with Google')}</button>
      <div className="ordiv"><span className="ln" />{t('or')}<span className="ln" /></div>
      <form className="field" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <label htmlFor="email">{t('Email')}</label>
        <input
          id="email" className={`input ${touched && !ok ? 'err' : ''}`} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false}
          value={email} placeholder={t('Enter your email')} aria-invalid={touched && !ok}
          onChange={(e) => setEmail(e.target.value.replace(/\s/g, ''))}
        />
        {touched && !ok && <small className="err">{t('Enter an email like name@gmail.com.')}</small>}
        <button type="submit" className="cta">{t('Email me a code')} <ArrowRight size={18} /></button>
      </form>
      <PrivacyNote t={t} />
    </>
  )
}

/* ---------- OB2 ---------- */

function StepCode({ t, email, onBack, onNext }: { t: T; email: string; onBack: () => void; onNext: () => void }) {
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
      <Eyebrow icon={<Message size={14} />}>{t('Code sent by email')}</Eyebrow>
      <Headline light={t('Enter the')} bold={t('6-digit code.')} />
      <p className="sub">{t("Type the code from the email we sent. Check spam if you don't see it.")}</p>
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
          {t('Sent to')} {email} ·{' '}
          <button type="button" className="textlink" onClick={onBack}>{t('Change email')}</button>
        </div>
        <div className="demo-hint">{t('Demo: type any 6 digits, like 482913.')}</div>
        <Cta onClick={() => full && onNext()} disabled={!full}>{t('Verify & continue')}</Cta>
      </form>
      <p className="note">
        {t("Didn't get the email?")}{' '}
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
  onBack: () => void; onNext: () => void
}) {
  const { t, name, setName, area, setArea, onBack, onNext } = props
  const [touched, setTouched] = useState(false)
  const nameOk = name.trim().length > 1
  const areaOk = area !== ''
  const ok = nameOk && areaOk
  return (
    <>
      <Eyebrow tone="green" icon={<Check size={14} />}>{t('Email verified')}</Eyebrow>
      <Headline light={t('Tell us')} bold={t('about you.')} />
      <p className="sub">{t('The office uses your name and district to match you with the right shops.')}</p>
      <div className="field">
        <label htmlFor="name">{t('Your name')}</label>
        <input id="name" className={`input ${touched && !nameOk ? 'err' : ''}`} value={name} placeholder={t('Type your full name')} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        {touched && !nameOk && <small className="err">{t('Please type your name.')}</small>}
      </div>
      <div className="field">
        <label htmlFor="area">{t('Your district')}</label>
        <div className="select">
          <select id="area" className={`input ${area ? '' : 'unset'} ${touched && !areaOk ? 'err' : ''}`} value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="" disabled>{t('Choose your district')}</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{t('{d} district', { d: t(d) })}</option>)}
          </select>
          <ChevronDown size={18} />
        </div>
        {touched && !areaOk
          ? <small className="err">{t('Please pick your district.')}</small>
          : <small>{t('Pick the district you look after.')}</small>}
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
      <Eyebrow tone="green" icon={<Check size={14} />}>{t('Matched to {area}', { area: t(area) })}</Eyebrow>
      <Headline light={t('Shops you')} bold={t('look after.')} />
      <p className="sub">{t("These shops are in your district. Untick any that aren't yours.")}</p>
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
      {shops.length > 0 && (
        <button className="textlink skip" onClick={() => { setPicked(new Set()); onNext() }}>{t('Skip for now, the office adds shops later')} →</button>
      )}
      <p className="note">{t('New shop? You can add it later from Shops.')}</p>
      <BackLink t={t} onClick={onBack} />
    </>
  )
}

/* ---------- OB5 ---------- */

function StepSent(props: { t: T; name: string; email: string; area: string; shopCount: number; onNext: () => void }) {
  const { t, name, email, area, shopCount, onNext } = props
  const [waiting, setWaiting] = useState(false)
  useEffect(() => {
    if (!waiting) return
    const id = setTimeout(onNext, 1600)
    return () => clearTimeout(id)
  }, [waiting, onNext])
  const rows: [string, string][] = [
    [t('Name'), name],
    [t('Email'), email],
    [t('Area'), t('{d} district', { d: t(area) })],
    [t('Shops'), shopCount === 0 ? t('Office adds later') : shopCount === 1 ? t('1 shop') : t('{n} shops', { n: shopCount })],
  ]
  return (
    <>
      <Eyebrow tone="amber" icon={<Hourglass size={14} />}>{t('Waiting for office OK')}</Eyebrow>
      <Headline light={t('Sent to ')} bold={t('the office.')} />
      <p className="sub">{t('The office will check your details and shops.')}</p>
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

function StepApproved({ t, firstName, shopCount, onOpen }: { t: T; firstName: string; shopCount: number; onOpen: () => void }) {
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
      <div className="perm"><Lock size={15} /> {shopCount === 0 ? t('You see orders, chats and payments once the office adds your shops.') : shopCount === 1 ? t('You see orders, chats and payments for your shop only.') : t('You see orders, chats and payments for your {n} shops only.', { n: shopCount })}</div>
      <Cta onClick={onOpen}>{t('Open dashboard')}</Cta>
      <button className="textlink first" onClick={onOpen}>{t('Or start with your first order')} →</button>
    </>
  )
}

/* ---------- Illustration panel ---------- */

function Panel({ t, step, firstName, shopCount, shopNames, shopIds, and }: { t: T; step: Step; firstName: string; shopCount: number; shopNames: string[]; shopIds: string[]; and: string }) {
  const hasShops = shopCount > 0
  const list = !and ? `${shopNames.join(', ')}.` : shopNames.length > 1
    ? `${shopNames.slice(0, -1).join(', ')} ${and} ${shopNames[shopNames.length - 1]}.`
    : `${shopNames[0] ?? ''}.`
  const copy: [string, string, string][] = [
    [t("WHOLESALE · MEN'S WEAR"), t("Men's wear for Kerala shops."), t('Sent to shops by courier, bus parcel or lorry.')],
    [t('KEEPS YOUR ACCOUNT SAFE'), t('Only your email can sign in.'), t('No password to remember. Each code works once.')],
    [t('WHY WE ASK'), t('One district, one shop list.'), t('Shops in other districts go to other staff.')],
    [
      t('YOUR SHOPS'),
      hasShops ? (shopCount === 1 ? t('One shop, all yours.') : t('{N} shops, all yours.', { N: ['Zero', 'One', 'Two', 'Three', 'Four', 'Five'][shopCount] ?? shopCount, n: shopCount })) : t('Your shops come later.'),
      hasShops ? t('Their orders come to you by phone or WhatsApp.') : t('The office adds them after approval.'),
    ],
    [t('WHAT HAPPENS NEXT'), t('Next, the office checks.'), t("You'll get an email once you're in. No need to call.")],
    [
      t('DAY ONE'),
      shopNames.length > 1 ? t('Your shops are ready.') : shopNames.length ? t('Your shop is ready.') : t("You're all set, {name}.", { name: firstName }),
      shopNames.length ? list : t('The office will add your shops soon.'),
    ],
  ]
  const [chip, head, sub] = copy[step]
  const stageRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 1, y: 0, narrow: false })
  useLayoutEffect(() => {
    const el = stageRef.current?.parentElement
    if (!el) return
    // Cover the panel, sit the picture on the bottom edge, but never let the drawing
    // (which starts ~190px down the scene) climb under the heading text.
    const measure = () => {
      const W = el.clientWidth, H = el.clientHeight
      const c = copyRef.current
      const textBottom = c ? c.offsetTop + c.offsetHeight + 16 : 0
      const cover = Math.max(W / 796, H / 868)
      // The drawing runs from ~190 to ~740 in the scene. Shrink a little (never below 85%)
      // if that is what it takes to show all of it under the heading.
      const scale = Math.max(Math.min(cover, (H - textBottom) / 550), cover * 0.85)
      const y = Math.max(H - 868 * scale, textBottom - 190 * scale)
      const narrow = 796 * scale < W - 1
      setFit(f => (Math.abs(f.scale - scale) < 1e-3 && Math.abs(f.y - y) < 0.5 && f.narrow === narrow ? f : { scale, y, narrow }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (copyRef.current) ro.observe(copyRef.current)
    return () => ro.disconnect()
  }, [step, sub])
  return (
    <aside className="panel" aria-label="Illustration">
      <div className={`stage${fit.narrow ? ' narrow' : ''}`} ref={stageRef} style={{ transform: `translate(-50%, ${fit.y}px) scale(${fit.scale})` }} aria-hidden="true">
        {SCENES.map((s, i) => (
          <div key={s} className={`sc sc-${s}${i === step ? ' on' : ''}`}>
            <img src={`/scenes/${s}.webp`} alt="" className="base" />
            {LAYERS[s].map(([name, x, y, w]) => {
              const tagIdx = s === 'shops' && name.startsWith('tag') ? Number(name[3]) - 1 : -1
              if (tagIdx >= 0 && !shopIds.includes(SHOP_ORDER[tagIdx])) return null
              return <img key={name} src={`/scenes/${s}/${name}.webp`} alt="" className={`ly ly-${name}`} style={{ left: x, top: y, width: w }} />
            })}
            {s === 'office' && (
              <>
                <span className="tick" />
                <span className="sdot"><i /></span>
                <div className="ucard ocard">
                  <b>{t('Checking your details')}</b>
                  <ul>
                    <li><i className="wait" />{t('Name')}</li>
                    <li><i className="wait" />{t('Area')}</li>
                    <li><i className="wait" />{t('Shops')}</li>
                  </ul>
                </div>
              </>
            )}
            {s === 'unit' && (
              <div className="ucard">
                <b>{t("Today's dispatch")}</b>
                <ul>
                  <li><i className="ok" />{t('T-shirts')}<em>{t('Packed')}</em></li>
                  <li><i className="ok" />{t('Shirts')}<em>{t('Packed')}</em></li>
                  <li><i className="go" />{t('Van')}<em className="now">{t('Loading')}</em></li>
                </ul>
              </div>
            )}
          </div>
        ))}
        <div className="clouds">
          <Cloud x={560} y={70} w={90} bump={41} dx={23} cls="c1" />
          <Cloud x={690} y={120} w={70} bump={32} dx={18} cls="c2" />
          <Cloud x={50} y={310} w={60} bump={27} dx={15} cls="c3" />
        </div>
      </div>
      <div className="panel-copy" key={step} ref={copyRef}>
        <span className="pchip">{chip}</span>
        <h2>{head}</h2>
        <p>{sub}</p>
      </div>
    </aside>
  )
}

function Cloud({ x, y, w, bump, dx, cls }: { x: number; y: number; w: number; bump: number; dx: number; cls: string }) {
  return (
    <span className={`cloud ${cls}`} style={{ left: x, top: y - 10, width: w }}>
      <i style={{ left: dx, width: bump }} />
      <b />
    </span>
  )
}
