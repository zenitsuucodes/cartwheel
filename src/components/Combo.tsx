import { AnimatePresence, motion } from 'framer-motion'
import { useId, useMemo, useRef, useState } from 'react'
import { places, placeById } from '../lib/data'

/** Place picker: type to filter, arrows to move, Enter to choose. */
export function Combo({ label, value, onChange, pin, placeholder }: { label: string; value: string; onChange: (id: string) => void; pin: 'from' | 'to'; placeholder: string }) {
  const id = useId()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const chosen = placeById(value)
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return places.filter((p) => !s || p.name.toLowerCase().includes(s) || p.area.toLowerCase().includes(s)).slice(0, 7)
  }, [q])

  const pick = (pid: string) => {
    onChange(pid)
    setQ('')
    setOpen(false)
  }

  return (
    <div className={`combo pin-${pin}`}>
      <label htmlFor={id}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.6" /></svg>
        {label}
      </label>
      <input
        ref={input}
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && list[hi] ? `${id}-${list[hi].id}` : undefined}
        autoComplete="off"
        placeholder={chosen ? chosen.name : placeholder}
        value={open ? q : chosen ? chosen.name : ''}
        onFocus={() => { setOpen(true); setHi(0) }}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((h) => Math.min(list.length - 1, h + 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)) }
          if (e.key === 'Enter' && open && list[hi]) { e.preventDefault(); pick(list[hi].id); input.current?.blur() }
          if (e.key === 'Escape') setOpen(false)
        }}
      />
      <AnimatePresence>
        {open && list.length > 0 && (
          <motion.ul id={`${id}-list`} role="listbox" className="combo-list" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
            {list.map((p, i) => (
              <li key={p.id} id={`${id}-${p.id}`} role="option" aria-selected={i === hi} className={i === hi ? 'hi' : ''} onMouseDown={(e) => { e.preventDefault(); pick(p.id) }} onMouseEnter={() => setHi(i)}>
                <strong>{p.name}</strong><span>{p.area}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
