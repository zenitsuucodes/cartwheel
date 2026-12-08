import { AnimatePresence, motion, useSpring, useTransform } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { extras, homes, items, placeById, type HomeKey, type ItemKind } from '../lib/data'
import { estimate, money, store, useMove, type Access } from '../lib/store'
import { Combo } from './Combo'
import { ItemIcon } from './ItemIcon'
import { PaperMap } from './PaperMap'

const steps = ['Route', 'Stairs', 'Inventory', 'Extras', 'You'] as const

function Num({ v }: { v: number }) {
  const s = useSpring(v, { stiffness: 120, damping: 20 })
  useEffect(() => s.set(v), [s, v])
  const t = useTransform(s, (n) => money(Math.round(n / 10) * 10))
  return <motion.span>{t}</motion.span>
}

function useDays() {
  return useMemo(() => {
    const out: { key: string; dow: string; d: number; mon: string; saver: boolean; busy: boolean }[] = []
    const d = new Date()
    d.setHours(12, 0, 0, 0)
    for (let i = 2; out.length < 21; i++) {
      const x = new Date(d)
      x.setDate(d.getDate() + i)
      if (x.getDay() === 0) continue
      const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()
      out.push({
        key: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`,
        dow: x.toLocaleDateString('en-CA', { weekday: 'short' }),
        d: x.getDate(),
        mon: x.toLocaleDateString('en-CA', { month: 'short' }),
        saver: x.getDay() >= 1 && x.getDay() <= 4,
        busy: x.getDate() >= last - 2 || x.getDate() === 1,
      })
    }
    return out
  }, [])
}

/** A little building that grows with the floor number and shows the elevator. */
function Building({ a, tint }: { a: Access; tint: string }) {
  const floors = Math.min(a.floor, 12)
  const fh = Math.max(8, Math.min(18, 150 / Math.max(floors, 1)))
  return (
    <svg viewBox="0 0 120 190" className="bldg" aria-hidden="true">
      <rect x="0" y="182" width="120" height="8" fill="#CDB594" />
      {Array.from({ length: floors }, (_, i) => {
        const y = 182 - (i + 1) * fh
        const mine = i === floors - 1
        return (
          <motion.g key={i} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <rect x="22" y={y} width="76" height={fh - 1} fill={mine ? tint : '#E2CFB3'} stroke="#2C2A26" strokeWidth="1.5" />
            {[30, 48, 66, 84].map((x) => <rect key={x} x={x - 4} y={y + fh * 0.25} width="8" height={fh * 0.45} fill={mine ? '#F6C964' : '#F7F1E6'} />)}
          </motion.g>
        )
      })}
      {a.elevator ? (
        <g>
          <rect x="100" y={182 - floors * fh} width="12" height={floors * fh} fill="#BFD9E6" stroke="#2C2A26" strokeWidth="1.5" />
          <motion.rect x="102" width="8" height={Math.max(6, fh - 4)} fill="#E8553D" animate={{ y: [180 - fh, 184 - floors * fh, 180 - fh] }} transition={{ repeat: Infinity, duration: 3 + floors * 0.2, ease: 'easeInOut' }} />
        </g>
      ) : (
        <path d={Array.from({ length: Math.min(floors * 2, 20) }, (_, i) => `M${100 + (i % 2) * 6} ${182 - i * (fh / 2)} h6 v${-fh / 2}`).join(' ')} stroke="#2C2A26" strokeWidth="2" fill="none" />
      )}
      <rect x="50" y="166" width="16" height="16" fill="#2C6E6A" />
      {a.walk === 'long' && <path d="M2 182 h18" stroke="#E8553D" strokeWidth="3" strokeDasharray="4 3" />}
    </svg>
  )
}

function AccessCard({ side }: { side: 'from' | 'to' }) {
  const a = useMove((m) => m.access[side])
  const p = placeById(useMove((m) => m[side]))
  return (
    <div className={`access-card ${side}`}>
      <Building a={a} tint={side === 'from' ? '#F2A08F' : '#9CC8C3'} />
      <div className="access-fields">
        <h4>{side === 'from' ? 'Moving out of' : 'Moving into'} {p ? p.name : ''}</h4>
        <div className="ctrl">
          <span>Floor</span>
          <span className="stepper big">
            <button type="button" aria-label="Lower floor" onClick={() => store.access(side, { floor: Math.max(1, a.floor - 1) })}>−</button>
            <b>{a.floor === 1 ? 'Ground' : a.floor}</b>
            <button type="button" aria-label="Higher floor" onClick={() => store.access(side, { floor: Math.min(40, a.floor + 1) })}>+</button>
          </span>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={a.elevator} onChange={(e) => store.access(side, { elevator: e.target.checked })} />
          <i aria-hidden="true" /> Elevator we can use
        </label>
        <label className="toggle">
          <input type="checkbox" checked={a.walk === 'long'} onChange={(e) => store.access(side, { walk: e.target.checked ? 'long' : 'short' })} />
          <i aria-hidden="true" /> Truck parks more than 30 m away
        </label>
      </div>
    </div>
  )
}

const contact = z.object({
  name: z.string().trim().min(2, 'Enter your name.'),
  phone: z.string().trim().regex(/^[\d\s()+-]{10,}$/, 'Enter a phone number we can call or text.'),
  email: z.string().trim().email('Enter a valid email.'),
  notes: z.string().max(600).optional(),
})
type Contact = z.infer<typeof contact>

export function Quote() {
  const m = useMove((x) => x)
  const e = estimate(m)
  const days = useDays()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [routeErr, setRouteErr] = useState('')
  const [c, setC] = useState<Contact>({ name: '', phone: '', email: '', notes: '' })
  const [err, setErr] = useState<Partial<Record<keyof Contact, string>>>({})
  const [done, setDone] = useState<string | null>(null)
  const a = placeById(m.from)
  const b = placeById(m.to)
  const listed = (Object.keys(items) as ItemKind[]).filter((k) => m.counts[k] > 0)

  const go = (n: number) => {
    if (n > step && step === 0) {
      if (!a || !b) return setRouteErr('Choose where you are moving from and to.')
      if (a.id === b.id) return setRouteErr('Pick two different places.')
      if (!m.date) return setRouteErr('Pick a moving day.')
    }
    setRouteErr('')
    setDir(n > step ? 1 : -1)
    setStep(n)
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    const r = contact.safeParse(c)
    if (!r.success) {
      const out: Partial<Record<keyof Contact, string>> = {}
      for (const i of r.error.issues) out[i.path[0] as keyof Contact] ??= i.message
      setErr(out)
      document.getElementById(`q-${Object.keys(out)[0]}`)?.focus()
      return
    }
    setDone('CW-' + Math.random().toString(36).slice(2, 6).toUpperCase())
  }

  const day = days.find((d) => d.key === m.date)

  return (
    <section className="section quote" id="quote" aria-labelledby="quote-title">
      <div className="wrap">
        <div className="section-head split">
          <div>
            <span className="eyebrow"><i /> Your quote</span>
            <h2 id="quote-title" className="h2">Five short steps. <em>A real number.</em></h2>
          </div>
          <p>The estimate on the right updates as you go. A coordinator checks it and sends a written quote, usually the same day.</p>
        </div>

        <div className="quote-grid">
          <div className="quote-main">
            <ol className="stepper-bar" aria-label="Quote steps">
              {steps.map((s, i) => (
                <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}>
                  <button type="button" onClick={() => (i < step || done) && go(i)} disabled={i > step} aria-current={i === step ? 'step' : undefined}>
                    <b>{i < step ? '✓' : i + 1}</b><span>{s}</span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="step-body">
              <AnimatePresence mode="wait" custom={dir}>
                {done ? (
                  <motion.div key="done" className="ticket" initial={{ opacity: 0, y: 30, rotate: -3 }} animate={{ opacity: 1, y: 0, rotate: -1 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
                    <span className="tape" aria-hidden="true" />
                    <span className="stamp" aria-hidden="true">Requested</span>
                    <p className="ticket-k">Moving request {done}</p>
                    <h3>{a?.name} → {b?.name}</h3>
                    <dl>
                      <div><dt>Day</dt><dd>{day ? `${day.dow} ${day.mon} ${day.d}` : '—'}</dd></div>
                      <div><dt>Crew and truck</dt><dd>{e.crew} movers, {e.truck.label}</dd></div>
                      <div><dt>Estimate</dt><dd>{money(e.low)} to {money(e.high)}</dd></div>
                      <div><dt>We will call</dt><dd>{c.phone}</dd></div>
                    </dl>
                    <p>A coordinator will call within one business day to confirm your inventory and send a written quote. Nothing is booked or charged yet.</p>
                    <button type="button" className="btn ghost" onClick={() => { setDone(null); setStep(0) }}>Start another quote</button>
                  </motion.div>
                ) : (
                  <motion.div key={step} custom={dir} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -40 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                    {step === 0 && (
                      <div className="s-route">
                        <div className="route-fields wide">
                          <Combo label="From" pin="from" value={m.from} placeholder="Choose a neighbourhood" onChange={(id) => { store.set({ from: id }); setRouteErr('') }} />
                          <Combo label="To" pin="to" value={m.to} placeholder="Choose a neighbourhood" onChange={(id) => { store.set({ to: id }); setRouteErr('') }} />
                        </div>
                        <div className="map-wrap"><PaperMap /></div>
                        <h4>Moving day</h4>
                        <div className="days" role="radiogroup" aria-label="Moving day">
                          {days.map((d) => (
                            <button key={d.key} type="button" role="radio" aria-checked={m.date === d.key} className="day" onClick={() => { store.set({ date: d.key }); setRouteErr('') }}>
                              <small>{d.dow}</small><b>{d.d}</b><small>{d.mon}</small>
                              {d.saver && <span className="saver">−10%</span>}
                              {d.busy && <span className="busy" title="Month-end, books up fast">Busy</span>}
                            </button>
                          ))}
                        </div>
                        <p className="legend"><span className="saver">−10%</span> Monday to Thursday saver <span className="busy">Busy</span> month-end, book early</p>
                      </div>
                    )}
                    {step === 1 && (
                      <div className="s-access">
                        <AccessCard side="from" />
                        <AccessCard side="to" />
                        <p className="note">Stairs and elevator waits are counted as time, never as surprise fees.</p>
                      </div>
                    )}
                    {step === 2 && (
                      <div className="s-inv">
                        <div className="homes small" role="radiogroup" aria-label="Home size">
                          {(Object.keys(homes) as HomeKey[]).map((h) => (
                            <button key={h} type="button" role="radio" aria-checked={m.home === h} onClick={() => store.setHome(h)}>{homes[h].label}</button>
                          ))}
                        </div>
                        <ul className="inv-list">
                          {listed.map((k) => (
                            <li key={k}>
                              <ItemIcon k={k} />
                              <span>{items[k].name}</span>
                              <span className="stepper">
                                <button type="button" aria-label={`Remove one ${items[k].name.toLowerCase()}`} onClick={() => store.add(k, -1)}>−</button>
                                <b>{m.counts[k]}</b>
                                <button type="button" aria-label={`Add one ${items[k].name.toLowerCase()}`} onClick={() => store.add(k, 1)}>+</button>
                              </span>
                            </li>
                          ))}
                        </ul>
                        <a className="link" href="#truck">Add more things in the truck above</a>
                      </div>
                    )}
                    {step === 3 && (
                      <div className="s-extras">
                        {extras.map((x) => {
                          const on = m.extras[x.key]
                          const line = e.extraLines.find((l) => l.label === x.label)
                          return (
                            <button key={x.key} type="button" className={`extra ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => store.toggleExtra(x.key)}>
                              <span className="check" aria-hidden="true">{on ? '✓' : '+'}</span>
                              <span className="extra-t"><strong>{x.label}</strong><small>{x.note}</small></span>
                              <b>{x.key === 'packing' ? (on && line ? money(line.price) : 'priced by boxes') : x.key === 'mattressBags' ? `${money(x.price)} each` : money(x.price)}</b>
                            </button>
                          )
                        })}
                      </div>
                    )}
                    {step === 4 && (
                      <form className="s-you" onSubmit={submit} noValidate id="quote-form">
                        <div className="row3">
                          {(['name', 'phone', 'email'] as const).map((k) => (
                            <label key={k} className={`field ${err[k] ? 'bad' : ''}`}>
                              <span>{k === 'name' ? 'Name' : k === 'phone' ? 'Phone' : 'Email'}</span>
                              <input id={`q-${k}`} type={k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'} autoComplete={k === 'phone' ? 'tel' : k} value={c[k]} placeholder={k === 'phone' ? '416 555 0123' : k === 'email' ? 'you@example.com' : ''}
                                onChange={(ev) => { setC({ ...c, [k]: ev.target.value }); setErr({ ...err, [k]: undefined }) }} aria-invalid={!!err[k]} aria-describedby={err[k] ? `q-${k}-err` : undefined} />
                              {err[k] && <em id={`q-${k}-err`}>{err[k]}</em>}
                            </label>
                          ))}
                        </div>
                        <label className="field">
                          <span>Anything tricky? (optional)</span>
                          <textarea rows={3} value={c.notes} onChange={(ev) => setC({ ...c, notes: ev.target.value })} placeholder="Piano, narrow staircase, a very heavy safe…" />
                        </label>
                      </form>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!done && (
              <div className="step-nav">
                {routeErr && <p className="err" role="alert">{routeErr}</p>}
                {step > 0 && <button type="button" className="btn ghost" onClick={() => go(step - 1)}>Back</button>}
                {step < 4 ? (
                  <button type="button" className="btn red" onClick={() => go(step + 1)}>Next: {steps[step + 1]} <span aria-hidden="true">→</span></button>
                ) : (
                  <button type="submit" form="quote-form" className="btn red">Send my quote request</button>
                )}
              </div>
            )}
          </div>

          <aside className="receipt" aria-label="Your estimate">
            <div className="receipt-paper">
              <p className="r-head">Estimate</p>
              <p className="r-range">{a && b ? <><Num v={e.low} /> – <Num v={e.high} /></> : <span className="r-wait">Add your route</span>}</p>
              <p className="r-sub">{e.crew} movers · {e.truck.label} · about {e.hours} hours</p>
              <div className="r-route">
                <span className="dot from" />{a ? a.name : 'From'}
                <i />
                <span className="dot to" />{b ? b.name : 'To'}
              </div>
              <ul>
                <li><span>{e.crew} movers × {e.hours} h at {money(e.rate)}/h</span><b>{money(e.labour)}</b></li>
                <li><span>Travel{e.km ? ` (${e.km} km)` : ''}</span><b>{money(e.travel)}</b></li>
                {e.extraLines.map((l) => <li key={l.label}><span>{l.label}</span><b>{money(l.price)}</b></li>)}
                {e.discount > 0 && <li className="save"><span>Weekday saver</span><b>−{money(e.discount)}</b></li>}
              </ul>
              <p className="r-foot">{e.vol} cu ft · {Object.values(m.counts).reduce((x, y) => x + y, 0)} items · HST extra</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
