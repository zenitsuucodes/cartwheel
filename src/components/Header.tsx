import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useState } from 'react'
import { company } from '../lib/data'

export function Wheel({ spin = false }: { spin?: boolean }) {
  return (
    <motion.svg viewBox="0 0 40 40" className="wheel" aria-hidden="true" animate={spin ? { rotate: 360 } : undefined} transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}>
      <circle cx="20" cy="20" r="17" fill="#FFFDF8" stroke="#2C2A26" strokeWidth="3" />
      <circle cx="20" cy="20" r="4" fill="#E8553D" stroke="#2C2A26" strokeWidth="2" />
      {[0, 45, 90, 135].map((a) => <path key={a} d="M20 5 V35" stroke="#2C2A26" strokeWidth="2.2" transform={`rotate(${a} 20 20)`} />)}
    </motion.svg>
  )
}

const links = [['#truck', 'Fill the truck'], ['#quote', 'Quote'], ['#day', 'Moving day'], ['#rates', 'Rates'], ['#faq', 'FAQ']]

export function Header() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => setSolid(v > 30))
  return (
    <header className={`header ${solid ? 'solid' : ''}`}>
      <div className="wrap header-row">
        <a href="#top" className="logo" aria-label="Cartwheel Moving Co., back to top">
          <Wheel spin={solid} />
          <span>Cartwheel<small>Moving Co.</small></span>
        </a>
        <nav className="nav" aria-label="Main">{links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav>
        <a className="phone" href={`tel:${company.phoneHref}`}>{company.phone}</a>
        <a className="btn red small" href="#quote">Get a quote</a>
        <button className="menu-btn" type="button" aria-expanded={open} aria-controls="mnav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}><i /><i /></button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mnav" className="mobile-nav" aria-label="Mobile" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {links.map(([h, t]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
            <a href={`tel:${company.phoneHref}`}>{company.phone}</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export function Strip() {
  const t = ['Blanket-wrapped furniture', 'No stair fees', 'Weekday saver: 10% off', 'Fully insured crews', 'Beds rebuilt on arrival', 'Live truck tracking']
  return (
    <div className="strip" aria-hidden="true">
      <div className="strip-track">{[...t, ...t].map((x, i) => <span key={i}>{x}<Wheel /></span>)}</div>
    </div>
  )
}
