import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { company, faqs, rates } from '../lib/data'

const I = '#2C2A26'
const s = { stroke: I, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

function Mover({ x, c }: { x: number; c: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <circle cx="0" cy="18" r="9" fill="#5B4636" />
      <path d="M-9 14 a9 9 0 0 1 18 0 h-18z" fill={c} />
      <path d="M-11 30 h22 l3 30 h-28z" fill={c} {...s} />
      <path d="M-6 60 v18 M6 60 v18" stroke={I} strokeWidth="5" strokeLinecap="round" />
      <path d="M-5 36 h10" stroke="#FFFDF8" strokeWidth="2" />
    </g>
  )
}

export function Rates() {
  const colors = ['#E8553D', '#2C6E6A', '#3D4E7A', '#F2B544']
  return (
    <section className="section rates" id="rates" aria-labelledby="rates-title">
      <div className="wrap">
        <div className="section-head split">
          <div>
            <span className="eyebrow"><i /> Hourly rates</span>
            <h2 id="rates-title" className="h2">Flat hourly rates. <em>Everything included.</em></h2>
          </div>
          <p>The clock starts when we arrive and stops when the last box is in. No fuel surcharges, no stair fees, no minimum beyond three hours.</p>
        </div>
        <div className="tickets">
          {rates.map((r, i) => (
            <motion.article key={r.crew} className={`rate-ticket t${i}`} initial={{ opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }} whileInView={{ opacity: 1, y: 0, rotate: i === 1 ? 1 : -1 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.08, type: 'spring', stiffness: 90, damping: 14 }} whileHover={{ rotate: 0, y: -6 }}>
              <svg viewBox={`0 0 ${r.crew * 34 + 10} 82`} className="crew" aria-hidden="true">
                {Array.from({ length: r.crew }, (_, k) => <Mover key={k} x={20 + k * 34} c={colors[k]} />)}
              </svg>
              <span className="r-crew">{r.crew} movers + {r.truck}</span>
              <p className="r-rate"><b>${r.rate}</b><span>/hour</span></p>
              <span className="r-fits">{r.fits}</span>
              <span className="punch" aria-hidden="true" />
            </motion.article>
          ))}
        </div>
        <ul className="included">
          {[
            ['Moving blankets', 'M6 30 h36 v-14 h-36z M6 23 h36'],
            ['Shrink wrap', 'M10 12 h28 v24 h-28z M10 18 l28 6 M10 26 l28 6'],
            ['Dollies and straps', 'M14 8 v28 h18 M14 36 a5 5 0 1 0 0.1 0 M30 36 a5 5 0 1 0 0.1 0'],
            ['Floor runners', 'M4 34 h40 M8 28 h32 v6 h-32z'],
            ['Door jamb pads', 'M14 6 v34 M34 6 v34 M14 6 h20 M10 14 h8 v20 h-8z'],
            ['Tool kit for furniture', 'M10 36 l18 -18 M24 10 l8 -4 l6 6 l-4 8 z'],
          ].map(([t, d]) => (
            <li key={t}><svg viewBox="0 0 48 44" aria-hidden="true"><path d={d} fill="none" {...s} /></svg>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section className="section faq" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <div>
          <span className="eyebrow"><i /> Questions</span>
          <h2 id="faq-title" className="h2">Good to <em>know.</em></h2>
          <svg viewBox="0 0 240 200" className="faq-art" aria-hidden="true">
            <path d="M30 180 h180" {...s} />
            <path d="M40 180 v-70 h80 v70z" fill="#CFA46E" {...s} /><path d="M40 110 l12 -18 h56 l12 18" fill="#D9B27C" {...s} />
            <path d="M74 110 h12 v24 h-12z" fill="#E9DCC0" />
            <text x="80" y="160" textAnchor="middle" fontSize="13" fontWeight="800" fill={I}>?</text>
            <path d="M130 180 v-48 h64 v48z" fill="#CFA46E" {...s} /><path d="M130 132 l10 -14 h44 l10 14" fill="#D9B27C" {...s} />
            <motion.g animate={{ y: [0, -8, 0], rotate: [-4, 4, -4] }} transition={{ repeat: Infinity, duration: 3 }} style={{ originX: '160px', originY: '70px' }}>
              <path d="M136 50 h48 a10 10 0 0 1 10 10 v20 a10 10 0 0 1 -10 10 h-26 l-12 12 v-12 h-10 a10 10 0 0 1 -10 -10 v-20 a10 10 0 0 1 10 -10z" fill="#FFFDF8" {...s} />
              <circle cx="146" cy="70" r="3" fill={I} /><circle cx="160" cy="70" r="3" fill={I} /><circle cx="174" cy="70" r="3" fill={I} />
            </motion.g>
          </svg>
        </div>
        <div className="faq-list">
          {faqs.map(([q, a], i) => (
            <div key={q} className={`faq-item ${open === i ? 'open' : ''}`}>
              <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                <span>{q}</span>
                <motion.i animate={{ rotate: open === i ? 45 : 0 }} aria-hidden="true">+</motion.i>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div id={`faq-${i}`} className="faq-a" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                    <p>{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const wins = Array.from({ length: 90 }, (_, i) => i)
  return (
    <footer className="footer">
      <svg viewBox="0 0 1600 360" preserveAspectRatio="xMidYMax slice" className="night" aria-hidden="true">
        <rect width="1600" height="360" fill="#23304F" />
        <circle cx="1260" cy="90" r="38" fill="#F7F1E6" /><circle cx="1276" cy="80" r="34" fill="#23304F" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} className="star" cx={(i * 397) % 1600} cy={(i * 131) % 200} r={1 + (i % 3) * 0.6} fill="#F7F1E6" style={{ animationDelay: `${(i % 7) * 0.4}s` }} />)}
        <path d="M1080 360 L1088 120 L1096 120 L1104 360 Z" fill="#1A2440" /><ellipse cx="1092" cy="160" rx="28" ry="12" fill="#1A2440" /><rect x="1090" y="40" width="4" height="84" fill="#1A2440" />
        <motion.circle cx="1092" cy="42" r="4" fill="#E8553D" animate={{ opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} />
        {wins.map((i) => {
          const x = (i % 30) * 54
          const h = 120 + ((i * 37) % 140)
          if (i >= 30) return null
          return (
            <g key={i}>
              <rect x={x} y={360 - h} width="50" height={h} fill={i % 2 ? '#2D3B5E' : '#33436A'} />
              {Array.from({ length: Math.floor(h / 22) }, (_, r) => [0, 1, 2].map((c) => (
                <rect key={`${r}-${c}`} x={x + 8 + c * 14} y={360 - h + 10 + r * 22} width="8" height="10" fill={(i * 7 + r * 3 + c) % 5 === 0 ? '#F6C964' : '#3E4E78'} />
              )))}
            </g>
          )
        })}
      </svg>
      <div className="wrap foot-inner">
        <div className="foot-cta">
          <h2 className="h2">Moving soon? <em>Call the crew.</em></h2>
          <a className="btn red" href={`tel:${company.phoneHref}`}>{company.phone}</a>
        </div>
        <div className="foot-grid">
          <div><p className="foot-logo">Cartwheel Moving Co.</p><p>{company.area}</p></div>
          <div><small>Phones open</small><p>{company.hours}</p></div>
          <div><small>On this page</small><p><a href="#truck">Fill the truck</a><br /><a href="#quote">Get a quote</a><br /><a href="#rates">Rates</a></p></div>
        </div>
        <div className="foot-base">
          <span>© {new Date().getFullYear()} Cartwheel Moving Co.</span>
          <a href={company.credit.href} target="_blank" rel="noreferrer">{company.credit.label}</a>
        </div>
      </div>
    </footer>
  )
}
