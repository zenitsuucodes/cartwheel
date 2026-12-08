import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { homes, items, rooms, trucks, type HomeKey, type ItemKind, type RoomKey } from '../lib/data'
import { estimate, store, useMove } from '../lib/store'
import { ItemIcon } from './ItemIcon'

const TruckScene = lazy(() => import('./TruckScene'))

function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: '400px' })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return [ref, seen] as const
}

export function TruckSection() {
  const m = useMove((x) => x)
  const e = estimate(m)
  const [room, setRoom] = useState<RoomKey>('living')
  const [over, setOver] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [ref, seen] = useInView<HTMLDivElement>()
  const t = trucks.find((x) => x.ft === e.truck.ft)!

  const add = (k: ItemKind, n = 1) => {
    store.add(k, n)
    setToast(`${items[k].name} ${n > 0 ? 'added' : 'taken out'}`)
  }
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 1400)
    return () => clearTimeout(id)
  }, [toast])

  const list = (Object.keys(items) as ItemKind[]).filter((k) => items[k].room === room)
  const count = (Object.values(m.counts) as number[]).reduce((a, b) => a + b, 0)

  return (
    <section className="section truck-sec" id="truck" aria-labelledby="truck-title">
      <div className="wrap">
        <div className="section-head split">
          <div>
            <span className="eyebrow"><i /> Fill the truck</span>
            <h2 id="truck-title" className="h2">Load it up. <em>We will pick the size.</em></h2>
          </div>
          <p>Start from your home size, then add or remove things. Drag an item onto the truck or tap it. Click anything inside to take it back out.</p>
        </div>

        <div className="homes" role="radiogroup" aria-label="Home size">
          {(Object.keys(homes) as HomeKey[]).map((h) => (
            <button key={h} type="button" role="radio" aria-checked={m.home === h} onClick={() => store.setHome(h)}>
              <span>{homes[h].label}</span>
            </button>
          ))}
        </div>

        <div className="truck-grid">
          <div
            ref={ref}
            className={`truck-stage ${over ? 'drop' : ''}`}
            onDragOver={(ev) => { ev.preventDefault(); setOver(true) }}
            onDragLeave={() => setOver(false)}
            onDrop={(ev) => {
              ev.preventDefault()
              setOver(false)
              const k = ev.dataTransfer.getData('text/plain') as ItemKind
              if (items[k]) add(k)
            }}
          >
            <div className="stage-paper" aria-hidden="true" />
            {seen && (
              <Suspense fallback={null}>
                <TruckScene counts={m.counts} truck={{ L: t.L, W: t.W, H: t.H }} onPick={(k) => add(k, -1)} />
              </Suspense>
            )}
            <div className="truck-badges">
              {trucks.map((x) => (
                <span key={x.ft} className={x.ft === t.ft ? 'on' : ''}>
                  <svg viewBox="0 0 60 26" aria-hidden="true"><rect x="1" y="2" width={x.ft === 16 ? 30 : x.ft === 20 ? 36 : 42} height="16" rx="2" /><path d={`M${x.ft === 16 ? 31 : x.ft === 20 ? 37 : 43} 8 h8 l5 6 v4 h-13z`} /><circle cx="9" cy="21" r="3.5" /><circle cx={x.ft === 16 ? 40 : x.ft === 20 ? 46 : 52} cy="21" r="3.5" /></svg>
                  {x.label}
                </span>
              ))}
            </div>
            <AnimatePresence>
              {toast && <motion.span className="toast" initial={{ opacity: 0, y: 10, rotate: -3 }} animate={{ opacity: 1, y: 0, rotate: -2 }} exit={{ opacity: 0, y: -10 }}>{toast}</motion.span>}
            </AnimatePresence>
            {over && <span className="drop-hint">Drop it in</span>}
          </div>

          <aside className="loadout">
            <div className="fill">
              <div className="fill-top"><span>Truck filled</span><b>{Math.round(e.fill * 100)}%</b></div>
              <div className="fill-bar"><motion.i animate={{ width: `${Math.round(e.fill * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} className={e.fill > 0.88 ? 'hot' : ''} /></div>
              <dl>
                <div><dt>Truck</dt><dd>{t.label}</dd></div>
                <div><dt>Crew</dt><dd>{e.crew} movers</dd></div>
                <div><dt>Volume</dt><dd>{e.vol} cu ft</dd></div>
                <div><dt>Items</dt><dd>{count}</dd></div>
              </dl>
              {e.trips > 1 && <p className="warn">That is more than one 26 ft truck. We will send two trucks or plan a second trip.</p>}
            </div>

            <div className="room-tabs" role="tablist" aria-label="Rooms">
              {rooms.map((r) => (
                <button key={r.key} type="button" role="tab" aria-selected={room === r.key} onClick={() => setRoom(r.key)}>{r.label}</button>
              ))}
            </div>
            <ul className="chips" role="tabpanel">
              {list.map((k) => (
                <li key={k} className="chip-item" draggable onDragStart={(ev) => ev.dataTransfer.setData('text/plain', k)}>
                  <ItemIcon k={k} />
                  <span className="chip-name">{items[k].name}</span>
                  <span className="stepper">
                    <button type="button" aria-label={`Remove one ${items[k].name.toLowerCase()}`} onClick={() => add(k, -1)} disabled={!m.counts[k]}>−</button>
                    <b aria-live="polite">{m.counts[k]}</b>
                    <button type="button" aria-label={`Add one ${items[k].name.toLowerCase()}`} onClick={() => add(k, 1)}>+</button>
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  )
}
