import { AnimatePresence, motion } from 'framer-motion'
import { placeById } from '../lib/data'
import { estimate, money, store, useMove } from '../lib/store'
import { Combo } from './Combo'
import { PaperCity } from './PaperCity'

export function Hero() {
  const m = useMove((x) => x)
  const e = estimate(m)
  const a = placeById(m.from)
  const b = placeById(m.to)
  const ready = !!a && !!b && a.id !== b.id

  return (
    <section className="hero" id="top">
      <PaperCity />
      <div className="wrap hero-inner">
        <motion.span className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <i /> Toronto and GTA movers since 2014
        </motion.span>
        <h1 className="display">
          {['Here to there,', 'in one careful day.'].map((l, i) => (
            <span className="line" key={l}>
              <motion.span initial={{ y: '110%', rotate: 3 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: 0.1 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
                {i === 1 ? <>in one <em>careful</em> day.</> : l}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div className="route-card" initial={{ opacity: 0, y: 30, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: -1 }} transition={{ delay: 0.45, type: 'spring', stiffness: 90, damping: 14 }}>
          <span className="tape" aria-hidden="true" />
          <p className="route-q">Where are you moving?</p>
          <div className="route-fields">
            <Combo label="From" pin="from" value={m.from} placeholder="Leslieville" onChange={(id) => store.set({ from: id })} />
            <button type="button" className="swap" aria-label="Swap from and to" onClick={() => store.set({ from: m.to, to: m.from })}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v14M7 18l-3-3M7 18l3-3M17 20V6M17 6l-3 3M17 6l3 3" /></svg>
            </button>
            <Combo label="To" pin="to" value={m.to} placeholder="Oakville" onChange={(id) => store.set({ to: id })} />
          </div>
          <AnimatePresence mode="wait">
            {ready ? (
              <motion.div key="r" className="route-read" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <span><b>{e.km} km</b> · ~{Math.round(e.drive * 60)} min</span>
                <span><b>{money(e.low)}–{money(e.high)}</b> {m.home === 'house' ? 'house' : m.home === 'studio' ? 'studio' : `${m.home === 'one' ? '1' : m.home === 'two' ? '2' : '3'}-bed`}</span>
              </motion.div>
            ) : (
              <motion.p key="h" className="route-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Pick both ends and watch the truck take the route.
              </motion.p>
            )}
          </AnimatePresence>
          <div className="route-actions">
            <a className="btn red" href="#quote">{ready ? 'Build my full quote' : 'Get a quote'}<span aria-hidden="true">→</span></a>
            <a className="link" href="#truck">Fill a truck first</a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
