import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

/* Moving day as a paper road: the truck drives through five stops as you scroll. */

const I = '#2C2A26'
const s = { stroke: I, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const PATH = 'M60 520 C 220 520, 260 300, 420 300 S 640 520, 800 500 S 1000 220, 1160 240 S 1380 480, 1540 420'
const stops = [
  { t: 0.04, when: 'Two weeks before', title: 'A ten-minute video call', text: 'Walk us around with your phone. We list everything, spot the tricky bits and lock the quote.' },
  { t: 0.27, when: 'The day before', title: 'Packing day, if you want it', text: 'Two packers arrive with boxes, paper and tape. Kitchens take about two hours.' },
  { t: 0.5, when: '8:00 on the day', title: 'Wrap, protect, load', text: 'Floor runners down, door jambs padded, every piece blanket-wrapped and strapped in the truck.' },
  { t: 0.73, when: 'Mid-morning', title: 'On the road', text: 'You get a text with the crew lead and a live link to the truck. We meet you at the new place.' },
  { t: 0.96, when: 'Early afternoon', title: 'Unloaded and set up', text: 'Beds rebuilt, boxes in the rooms they are labelled for, blankets and rubbish taken away.' },
]

function Vignette({ i }: { i: number }) {
  return (
    <g>
      {i === 0 && (
        <g>
          <rect x="-34" y="-110" width="68" height="120" rx="12" fill="#FFFDF8" {...s} />
          <rect x="-26" y="-98" width="52" height="80" rx="4" fill="#BFD9E6" />
          <path d="M-20 -34 h18 v-22 h-18z" fill="#E8553D" /><path d="M2 -40 h16 v-12 h-16z" fill="#CFA46E" /><path d="M-8 -86 a10 10 0 1 1 0.1 0" fill="#F6C964" />
          <circle cx="0" cy="-4" r="4" fill={I} />
          <motion.circle cx="22" cy="-92" r="5" fill="#E8553D" animate={{ opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 1.2 }} />
        </g>
      )}
      {i === 1 && (
        <g>
          <path d="M-60 0 h56 v-44 h-56z" fill="#CFA46E" {...s} /><path d="M-60 -44 l8 -12 h40 l8 12" fill="#D9B27C" {...s} />
          <path d="M-4 0 h48 v-60 h-48z" fill="#CFA46E" {...s} /><path d="M14 -60 h12 v18 h-12z" fill="#E9DCC0" />
          <path d="M-50 -20 h20" stroke="#E8553D" strokeWidth="3" />
          <text x="20" y="-18" textAnchor="middle" fontSize="11" fontWeight="800" fill={I}>KITCHEN</text>
          <motion.g animate={{ rotate: [-6, 6, -6] }} transition={{ repeat: Infinity, duration: 1.4 }} style={{ originX: '60px', originY: '-80px' }}>
            <path d="M44 -96 h34 v16 h-34z" fill="#E8553D" {...s} /><circle cx="54" cy="-88" r="10" fill="#E9DCC0" {...s} /><path d="M70 -80 v22" {...s} />
          </motion.g>
        </g>
      )}
      {i === 2 && (
        <g>
          <path d="M-70 0 h100 v-40 h-100z" fill="#3D4E7A" {...s} />
          <path d="M-70 -40 c20 -30 80 -30 100 0" fill="#3D4E7A" {...s} />
          <path d="M-62 -20 h84 M-50 -40 v40 M10 -40 v40" stroke="#5E6FA0" strokeWidth="3" />
          <path d="M-30 -48 h40" stroke="#F2B544" strokeWidth="6" />
          <g transform="translate(52 0)">
            <path d="M0 0 v-70 M0 -70 h10" {...s} /><path d="M-6 0 h30" {...s} /><circle cx="6" cy="2" r="6" fill={I} /><circle cx="22" cy="2" r="6" fill={I} />
          </g>
          <path d="M-90 4 h170" stroke="#CDB594" strokeWidth="6" />
        </g>
      )}
      {i === 3 && (
        <g>
          <rect x="-50" y="-100" width="100" height="70" rx="10" fill="#FFFDF8" {...s} />
          <path d="M-36 -50 C -20 -80, 10 -50, 34 -84" stroke="#E8553D" strokeWidth="4" fill="none" strokeDasharray="6 5" />
          <circle cx="-36" cy="-50" r="5" fill="#E8553D" /><circle cx="34" cy="-84" r="5" fill="#2C6E6A" />
          <path d="M-20 -30 l20 18 l20 -18" fill="#FFFDF8" {...s} />
          <text x="0" y="-108" textAnchor="middle" fontSize="12" fontWeight="800" fill={I}>ETA 11:42</text>
        </g>
      )}
      {i === 4 && (
        <g>
          <path d="M-70 0 v-60 l50 -36 l50 36 v60z" fill="#E9E1D3" {...s} />
          <rect x="-10" y="-34" width="22" height="34" fill="#F2B544" {...s} />
          <rect x="-56" y="-50" width="28" height="22" fill="#BFD9E6" {...s} />
          <path d="M40 0 h60 v-16 h-60z" fill="#C99A66" {...s} /><path d="M40 -16 v-14 M100 -16 v-6" {...s} /><path d="M44 -22 h18 v6 h-18z" fill="#FFFDF8" {...s} />
          <g transform="translate(26 -70)"><circle r="8" fill="none" stroke="#F2B544" strokeWidth="4" /><path d="M8 0 h20 M22 0 v8 M28 0 v6" stroke="#F2B544" strokeWidth="4" strokeLinecap="round" /></g>
        </g>
      )}
    </g>
  )
}

export function Timeline() {
  const ref = useRef<HTMLElement>(null)
  const path = useRef<SVGPathElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 })
  const [pts, setPts] = useState<{ x: number; y: number }[]>([])
  const [truck, setTruck] = useState({ x: 60, y: 520, a: 0 })
  const [active, setActive] = useState(0)
  const drawn = useTransform(p, [0, 1], [0, 1])

  useEffect(() => {
    const el = path.current
    if (!el) return
    const L = el.getTotalLength()
    setPts(stops.map((st) => { const q = el.getPointAtLength(L * st.t); return { x: q.x, y: q.y } }))
  }, [])
  useMotionValueEvent(p, 'change', (v) => {
    const el = path.current
    if (!el) return
    const L = el.getTotalLength()
    const t = Math.min(1, Math.max(0, v)) * 0.96 + 0.02
    const q = el.getPointAtLength(L * t)
    const q2 = el.getPointAtLength(Math.min(L, L * t + 4))
    setTruck({ x: q.x, y: q.y, a: (Math.atan2(q2.y - q.y, q2.x - q.x) * 180) / Math.PI })
    let k = 0
    stops.forEach((st, i) => { if (t >= st.t - 0.08) k = i })
    setActive(k)
  })

  return (
    <section ref={ref} className="dayline" id="day" aria-labelledby="day-title">
      <div className="day-sticky">
        <div className="wrap day-head">
          <span className="eyebrow"><i /> Moving day</span>
          <h2 id="day-title" className="h2">How the day <em>actually goes.</em></h2>
        </div>
        <div className="day-stage">
          <svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid meet" className="day-svg" aria-hidden="true">
            <path d={PATH} fill="none" stroke="#CDB594" strokeWidth="64" strokeLinecap="round" />
            <path d={PATH} fill="none" stroke="#6D6052" strokeWidth="52" strokeLinecap="round" />
            <path ref={path} d={PATH} fill="none" stroke="#F4ECE0" strokeWidth="3" strokeDasharray="18 16" />
            <motion.path d={PATH} fill="none" stroke="#E8553D" strokeWidth="5" strokeLinecap="round" style={{ pathLength: drawn }} opacity=".9" />
            {[[150, 400], [560, 200], [700, 640], [1020, 380], [1300, 160], [1450, 620], [300, 640]].map(([x, y], k) => (
              <g key={k}><rect x={x - 3} y={y} width="6" height="22" fill="#9C7B57" /><circle cx={x} cy={y - 8} r={18 + (k % 3) * 5} fill={k % 2 ? '#8FAF7A' : '#A3BF8A'} /></g>
            ))}
            {pts.map((pt, i) => (
              <g key={i} transform={`translate(${pt.x} ${pt.y - 44})`} className={`stop ${i <= active ? 'on' : ''}`}>
                <circle cx="0" cy="44" r="16" fill={i <= active ? '#E8553D' : '#FFFDF8'} stroke={I} strokeWidth="3" />
                <text x="0" y="49" textAnchor="middle" fontSize="15" fontWeight="800" fill={i <= active ? '#FFFDF8' : I}>{i + 1}</text>
                <motion.g animate={{ scale: i === active ? 1.55 : 1.25, opacity: i <= active ? 1 : 0.55 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }}>
                  <Vignette i={i} />
                </motion.g>
              </g>
            ))}
            <g transform={`translate(${truck.x} ${truck.y}) rotate(${truck.a})`}>
              <g transform="translate(-40 -30)">
                <rect x="0" y="0" width="52" height="32" rx="3" fill="#FFFDF8" stroke={I} strokeWidth="3" />
                <path d="M52 10 h14 l10 10 v12 h-24z" fill="#E8553D" stroke={I} strokeWidth="3" strokeLinejoin="round" />
                <circle cx="14" cy="34" r="7" fill={I} /><circle cx="62" cy="34" r="7" fill={I} />
              </g>
            </g>
          </svg>
          <div className="day-card" aria-live="polite">
            <motion.div key={active} initial={{ opacity: 0, y: 12, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: -1 }} transition={{ duration: 0.35 }}>
              <span className="when">{stops[active].when}</span>
              <h3>{stops[active].title}</h3>
              <p>{stops[active].text}</p>
            </motion.div>
          </div>
        </div>
        <ol className="visually-hidden">
          {stops.map((st) => <li key={st.title}>{st.when}: {st.title}. {st.text}</li>)}
        </ol>
      </div>
    </section>
  )
}
