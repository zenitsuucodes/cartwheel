import { motion } from 'framer-motion'
import { places, placeById } from '../lib/data'
import { useMove } from '../lib/store'

/* A paper map of the GTA: lake, highways, service zones and the move's route. */

const W = 600
const H = 400
const px = (lat: number, lng: number): [number, number] => [((lng + 80.0) / 1.2) * W, ((43.98 - lat) / 0.78) * H]
const line = (pts: [number, number][]) => pts.map(([la, ln], i) => `${i ? 'L' : 'M'}${px(la, ln).map((v) => v.toFixed(1)).join(' ')}`).join(' ')

const shore: [number, number][] = [[43.27, -79.86], [43.32, -79.79], [43.39, -79.71], [43.44, -79.66], [43.5, -79.6], [43.55, -79.58], [43.59, -79.53], [43.63, -79.47], [43.635, -79.38], [43.66, -79.3], [43.7, -79.23], [43.76, -79.14], [43.81, -79.07], [43.84, -79.01], [43.86, -78.93], [43.87, -78.85], [43.87, -78.79]]
const hw401: [number, number][] = [[43.52, -79.95], [43.58, -79.75], [43.64, -79.62], [43.69, -79.55], [43.72, -79.45], [43.76, -79.33], [43.78, -79.22], [43.83, -79.08], [43.86, -78.95], [43.89, -78.82]]
const qew: [number, number][] = [[43.27, -79.83], [43.35, -79.77], [43.45, -79.69], [43.56, -79.6], [43.62, -79.5], [43.64, -79.4]]
const dvp: [number, number][] = [[43.65, -79.36], [43.72, -79.34], [43.8, -79.38], [43.95, -79.42]]
const hw407: [number, number][] = [[43.45, -79.85], [43.55, -79.72], [43.7, -79.65], [43.8, -79.53], [43.84, -79.4], [43.87, -79.25], [43.92, -79.0]]
const hw400: [number, number][] = [[43.72, -79.52], [43.82, -79.54], [43.98, -79.56]]

export function PaperMap() {
  const a = placeById(useMove((m) => m.from))
  const b = placeById(useMove((m) => m.to))
  const [dx, dy] = px(43.65, -79.38)
  const lake = `${line(shore)} L${W} ${px(43.87, -78.79)[1]} L${W} ${H} L0 ${H} L0 ${px(43.27, -79.86)[1]} Z`
  const A = a ? px(a.lat, a.lng) : null
  const Bp = b ? px(b.lat, b.lng) : null
  const mid = A && Bp ? [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2 - Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) * 0.28] : null

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="paper-map" role="img" aria-label={a && b ? `Map of the GTA with a route from ${a.name} to ${b.name}` : 'Map of the GTA service area'}>
      <defs>
        <pattern id="wave" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 8 q6 -6 12 0 t12 0" fill="none" stroke="#9BC1D2" strokeWidth="1.4" /></pattern>
      </defs>
      <rect width={W} height={H} fill="#EFE5D4" />
      {/* zones */}
      <ellipse cx={dx} cy={dy} rx="372" ry="276" fill="#E6D8C1" />
      <ellipse cx={dx} cy={dy} rx="186" ry="138" fill="#DDCBAE" />
      <g className="paper">
        <path d={lake} fill="#BFD9E6" />
        <path d={lake} fill="url(#wave)" opacity=".7" />
        <path d={line(shore)} fill="none" stroke="#FFFDF8" strokeWidth="4" />
      </g>
      {/* parks */}
      {[[43.646, -79.464, 10], [43.72, -79.18, 14], [43.79, -79.62, 12], [43.52, -79.8, 16]].map(([la, ln, r], i) => {
        const [x, y] = px(la, ln)
        return <circle key={i} cx={x} cy={y} r={r} fill="#B9C9A0" />
      })}
      {[hw407, hw401, qew, dvp, hw400].map((h, i) => (
        <g key={i}>
          <path d={line(h)} fill="none" stroke="#FFFDF8" strokeWidth={i === 1 ? 7 : 5} strokeLinecap="round" />
          <path d={line(h)} fill="none" stroke={i === 0 ? '#C9B89C' : '#B8A27F'} strokeWidth={i === 1 ? 2.5 : 1.6} strokeLinecap="round" strokeDasharray={i === 0 ? '6 5' : undefined} />
        </g>
      ))}
      {[['401', hw401[3]], ['QEW', qew[2]], ['404', dvp[2]], ['407', hw407[2]]].map(([label, pt]) => {
        const [x, y] = px((pt as [number, number])[0], (pt as [number, number])[1])
        return (
          <g key={label as string}>
            <rect x={x - 15} y={y - 9} width="30" height="18" rx="4" fill="#FFFDF8" stroke="#8E6B4E" strokeWidth="1.5" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#8E6B4E">{label as string}</text>
          </g>
        )
      })}
      {/* downtown marker */}
      <g>
        <path d={`M${dx} ${dy - 24} v24`} stroke="#2C2A26" strokeWidth="2" />
        <ellipse cx={dx} cy={dy - 16} rx="4" ry="2" fill="#2C2A26" />
      </g>
      <text x={dx + 186 - 6} y={dy - 6} textAnchor="end" fontSize="10" fill="#8E6B4E" fontWeight="700">FLAT $75 TRAVEL</text>
      <text x={W - 12} y={H - 12} textAnchor="end" fontSize="10" fill="#4F7F95" fontWeight="700">$2.20 / KM BEYOND 30 KM</text>
      {places.map((p) => {
        const [x, y] = px(p.lat, p.lng)
        return <circle key={p.id} cx={x} cy={y} r="2.5" fill="#8E6B4E" opacity=".6" />
      })}
      <text x={px(43.5, -79.3)[0]} y={px(43.5, -79.3)[1]} fontSize="14" fontStyle="italic" fill="#6E98AE" fontFamily="Fraunces, serif">Lake Ontario</text>

      {A && Bp && mid && (
        <motion.path key={`${a!.id}-${b!.id}`} d={`M${A[0]} ${A[1]} Q ${mid[0]} ${mid[1]} ${Bp[0]} ${Bp[1]}`} fill="none" stroke="#E8553D" strokeWidth="3.5" strokeDasharray="8 7" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }} />
      )}
      {[{ p: a, P: A, c: '#E8553D' }, { p: b, P: Bp, c: '#2C6E6A' }].map(({ p, P, c }, i) => p && P && (
        <motion.g key={`${i}-${p.id}`} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
          <path d={`M${P[0]} ${P[1]} c-10 -12 -10 -20 0 -24 c10 4 10 12 0 24z`} fill={c} stroke="#2C2A26" strokeWidth="2" />
          <circle cx={P[0]} cy={P[1] - 16} r="3.5" fill="#FFFDF8" />
          <rect x={P[0] - p.name.length * 3.4 - 8} y={P[1] - 50} width={p.name.length * 6.8 + 16} height="20" rx="10" fill="#FFFDF8" stroke="#2C2A26" strokeWidth="1.5" />
          <text x={P[0]} y={P[1] - 36} textAnchor="middle" fontSize="11" fontWeight="700" fill="#2C2A26">{p.name}</text>
        </motion.g>
      ))}
    </svg>
  )
}
