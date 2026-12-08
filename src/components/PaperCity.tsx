import { animate, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useMemo } from 'react'
import { placeById, roadKm } from '../lib/data'
import { useMove } from '../lib/store'

/*
 * The hero's paper-cut Toronto: sky, far towers, a mid row of houses and shops,
 * and a near street with the two homes of the move. Each layer drifts at its own
 * depth with the pointer and the scroll, and a paper truck drives the route.
 */

const INK = '#2C2A26'
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function FarSkyline() {
  const towers = useMemo(() => {
    const r = rng(11)
    const out: { x: number; w: number; h: number; c: string; crown: number; crane: boolean }[] = []
    let x = -40
    while (x < 1640) {
      const w = 46 + r() * 70
      const h = 150 + r() * (x > 700 && x < 1300 ? 300 : 190)
      out.push({ x, w, h, c: ['#E8DAC4', '#E1D0B6', '#EADFCD', '#DCC9AC'][Math.floor(r() * 4)], crown: Math.floor(r() * 3), crane: r() > 0.9 })
      x += w + 6 + r() * 26
    }
    return out
  }, [])
  const base = 640
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="layer-svg">
      <g className="paper soft">
        {/* CN Tower */}
        <g fill="#E3D3BC">
          <path d="M1076 640 L1084 260 L1092 260 L1100 640 Z" />
          <ellipse cx="1088" cy="300" rx="30" ry="13" />
          <ellipse cx="1088" cy="292" rx="22" ry="8" fill="#EADFCD" />
          <rect x="1083" y="218" width="10" height="46" />
          <ellipse cx="1088" cy="232" rx="9" ry="5" fill="#EADFCD" />
          <rect x="1086" y="120" width="4" height="100" />
        </g>
        {towers.map((t, i) => (
          <g key={i}>
            <rect x={t.x} y={base - t.h} width={t.w} height={t.h} fill={t.c} />
            {t.crown === 1 && <path d={`M${t.x} ${base - t.h} l${t.w / 2} -22 l${t.w / 2} 22 z`} fill={t.c} />}
            {t.crown === 2 && <rect x={t.x + t.w * 0.25} y={base - t.h - 16} width={t.w * 0.5} height="16" fill={t.c} />}
            {Array.from({ length: Math.floor(t.h / 22) }, (_, row) => (
              <rect key={row} x={t.x + 6} y={base - t.h + 12 + row * 22} width={t.w - 12} height="5" fill="#fff" opacity=".35" />
            ))}
            {t.crane && (
              <g stroke="#CDB594" strokeWidth="3" fill="none">
                <path d={`M${t.x + t.w / 2} ${base - t.h} v-90 M${t.x + t.w / 2 - 70} ${base - t.h - 86} h140 M${t.x + t.w / 2 + 50} ${base - t.h - 86} v40`} />
              </g>
            )}
          </g>
        ))}
      </g>
    </svg>
  )
}

function House({ x, base, w, h, body, roof, door, kind, seed }: { x: number; base: number; w: number; h: number; body: string; roof: string; door: string; kind: number; seed: number }) {
  const r = rng(seed)
  const floors = Math.max(2, Math.round(h / 70))
  const lit = () => (r() > 0.6 ? '#F6C964' : '#F7F1E6')
  return (
    <g>
      {kind === 0 && <path d={`M${x - 8} ${base - h} L${x + w / 2} ${base - h - w * 0.42} L${x + w + 8} ${base - h} Z`} fill={roof} />}
      {kind === 0 && <path d={`M${x + w / 2 - 12} ${base - h - w * 0.2} h24 v18 h-24z`} fill="#F7F1E6" />}
      {kind === 1 && <rect x={x - 6} y={base - h - 12} width={w + 12} height="12" fill={roof} />}
      {kind === 2 && <path d={`M${x} ${base - h} h${w} l-${w * 0.18} -26 h-${w * 0.64} z`} fill={roof} />}
      {r() > 0.5 && <rect x={x + w * 0.7} y={base - h - (kind === 0 ? 40 : 26)} width="12" height="30" fill={roof} />}
      <rect x={x} y={base - h} width={w} height={h} fill={body} />
      {Array.from({ length: floors }, (_, f) => (
        <g key={f}>
          {Array.from({ length: Math.max(1, Math.floor(w / 46)) }, (_, c) => {
            const cols = Math.max(1, Math.floor(w / 46))
            const wx = x + (w / cols) * (c + 0.5) - 11
            const wy = base - h + 16 + f * (h / floors)
            if (f === floors - 1 && c === 0) return null
            return (
              <g key={c}>
                <rect x={wx - 3} y={wy - 3} width="28" height="36" fill="#F7F1E6" opacity=".55" />
                <rect x={wx} y={wy} width="22" height="30" fill={lit()} />
                <path d={`M${wx + 11} ${wy} v30 M${wx} ${wy + 15} h22`} stroke={body} strokeWidth="2" />
                <rect x={wx - 4} y={wy + 30} width="30" height="5" fill={roof} />
              </g>
            )
          })}
        </g>
      ))}
      <rect x={x + 10} y={base - 50} width="26" height="50" fill={door} />
      <circle cx={x + 31} cy={base - 25} r="2" fill="#F6C964" />
      <rect x={x + 6} y={base - 54} width="34" height="5" fill={roof} />
      {kind === 1 && (
        <g>
          <path d={`M${x + 44} ${base - 62} h${w - 50} l8 18 h-${w - 34} z`} fill="#E8553D" />
          {Array.from({ length: Math.floor((w - 50) / 14) }, (_, i) => (
            <path key={i} d={`M${x + 50 + i * 14} ${base - 62} h7 l3 18 h-7 z`} fill="#F7F1E6" />
          ))}
          <rect x={x + 48} y={base - 40} width={w - 56} height="40" fill="#BFD9E6" opacity=".8" />
        </g>
      )}
    </g>
  )
}

function Tree({ x, base, s = 1, c = '#8FAF7A' }: { x: number; base: number; s?: number; c?: string }) {
  return (
    <g>
      <rect x={x - 4 * s} y={base - 46 * s} width={8 * s} height={46 * s} fill="#9C7B57" />
      <circle cx={x} cy={base - 66 * s} r={30 * s} fill={c} />
      <circle cx={x - 20 * s} cy={base - 50 * s} r={20 * s} fill={c} />
      <circle cx={x + 20 * s} cy={base - 52 * s} r={22 * s} fill={c} />
      <circle cx={x - 8 * s} cy={base - 76 * s} r={10 * s} fill="#fff" opacity=".18" />
    </g>
  )
}

function MidRow() {
  const row = useMemo(() => {
    const r = rng(29)
    const out: { x: number; w: number; h: number; kind: number; body: string; roof: string; door: string; seed: number; tree: boolean }[] = []
    let x = -20
    while (x < 1620) {
      const kind = Math.floor(r() * 3)
      const w = kind === 1 ? 110 + r() * 60 : 80 + r() * 50
      out.push({ x, w, h: 110 + r() * 110, kind, body: ['#D9C2A0', '#CDAE86', '#E2CFB3', '#C9A77D', '#D7B994'][Math.floor(r() * 5)], roof: ['#8E6B4E', '#6F5A48', '#A35F45'][Math.floor(r() * 3)], door: ['#2C6E6A', '#E8553D', '#F2B544', '#3D4E7A'][Math.floor(r() * 4)], seed: Math.floor(r() * 1e6), tree: r() > 0.55 })
      x += w + 4
    }
    return out
  }, [])
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="layer-svg">
      <g className="paper">
        {row.map((b, i) => <House key={i} x={b.x} base={760} w={b.w} h={b.h} kind={b.kind} body={b.body} roof={b.roof} door={b.door} seed={b.seed} />)}
        {row.filter((b) => b.tree).map((b, i) => <Tree key={i} x={b.x + b.w + 2} base={766} s={0.9 + (i % 3) * 0.12} c={i % 2 ? '#8FAF7A' : '#A3BF8A'} />)}
        <rect x="0" y="758" width="1600" height="14" fill="#BFA78A" />
      </g>
    </svg>
  )
}

function Person({ x, base, carry, c }: { x: number; base: number; carry?: boolean; c: string }) {
  return (
    <g>
      <circle cx={x} cy={base - 58} r="8" fill="#5B4636" />
      <path d={`M${x - 9} ${base - 48} h18 l3 28 h-24z`} fill={c} />
      <path d={`M${x - 6} ${base - 20} l-2 20 M${x + 6} ${base - 20} l2 20`} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      {carry && <rect x={x - 14} y={base - 52} width="28" height="22" fill="#CDA36B" stroke="#8E6B4E" strokeWidth="2" />}
    </g>
  )
}

function Pin({ x, y, label, color, on }: { x: number; y: number; label: string; color: string; on: boolean }) {
  const w = Math.max(90, label.length * 11 + 28)
  return (
    <motion.g animate={{ y: on ? 0 : -14, opacity: on ? 1 : 0.55 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
      <motion.g animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
        <rect x={x - w / 2} y={y - 96} width={w} height="34" rx="17" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" />
        <text x={x} y={y - 74} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK} fontFamily="Instrument Sans, sans-serif">{label}</text>
        <path d={`M${x} ${y} c-22 -26 -22 -44 0 -52 c22 8 22 26 0 52z`} fill={color} stroke={INK} strokeWidth="2.5" />
        <circle cx={x} cy={y - 36} r="7" fill="#FFFDF8" />
      </motion.g>
    </motion.g>
  )
}

function PaperTruck({ x }: { x: MotionValue<number> }) {
  return (
    <motion.g style={{ x }}>
      <g transform="translate(0 0)">
        <ellipse cx="80" cy="862" rx="96" ry="8" fill="#000" opacity=".18" />
        {/* box */}
        <rect x="0" y="760" width="122" height="84" rx="6" fill="#FFFDF8" stroke={INK} strokeWidth="3" />
        <path d="M8 772 h106" stroke="#E9DFCF" strokeWidth="4" />
        <text x="61" y="810" textAnchor="middle" fontSize="19" fontWeight="800" fill="#E8553D" fontFamily="Fraunces, serif">Cartwheel</text>
        <g transform="translate(61 826)"><circle r="8" fill="none" stroke={INK} strokeWidth="2.4" /><path d="M-8 0h16M0 -8v16M-5.6 -5.6l11.2 11.2M5.6 -5.6l-11.2 11.2" stroke={INK} strokeWidth="1.6" /></g>
        {/* cab */}
        <path d="M122 786 h34 l22 24 v34 h-56 z" fill="#E8553D" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M130 792 h22 l14 16 h-36 z" fill="#BFD9E6" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="170" y="826" width="10" height="7" rx="2" fill="#F6C964" />
        <rect x="-4" y="836" width="186" height="8" rx="3" fill={INK} />
        {[34, 146].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="848" r="15" fill={INK} />
            <motion.g animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.6, ease: 'linear' }} style={{ originX: `${cx}px`, originY: '848px' }}>
              <circle cx={cx} cy="848" r="6" fill="#CDB594" />
              <path d={`M${cx - 6} 848 h12`} stroke={INK} strokeWidth="2" />
            </motion.g>
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <motion.circle key={i} cx={-10} cy={836} r={5 + i * 2} fill="#EDE3D2" stroke="#CDB594" strokeWidth="1.5" animate={{ x: [0, -26 - i * 8], y: [0, -10 - i * 4], opacity: [0.9, 0] }} transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.3 }} />
        ))}
      </g>
    </motion.g>
  )
}

function Street({ fromLabel, toLabel, hasFrom, hasTo, km }: { fromLabel: string; toLabel: string; hasFrom: boolean; hasTo: boolean; km: number }) {
  const tx = useMotionValue(330)
  useEffect(() => {
    let alive = true
    let ctrl: ReturnType<typeof animate> | null = null
    const dur = Math.min(7, Math.max(3, km / 6))
    const run = async () => {
      while (alive) {
        tx.set(330)
        ctrl = animate(tx, 1050, { duration: dur, ease: [0.45, 0, 0.3, 1] })
        await ctrl
        await new Promise((r) => setTimeout(r, 1600))
      }
    }
    run()
    return () => { alive = false; ctrl?.stop() }
  }, [km, tx])

  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="layer-svg">
      <g className="paper">
        <rect x="0" y="796" width="1600" height="40" fill="#E2D2BA" />
        <path d="M0 796 h1600" stroke="#CDB594" strokeWidth="4" />
        {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${i * 42} 798 v36`} stroke="#D3C0A2" strokeWidth="2" />)}
        <rect x="0" y="836" width="1600" height="64" fill="#6D6052" />
        <path d="M0 868 h1600" stroke="#F4ECE0" strokeWidth="4" strokeDasharray="34 26" />
        <path d="M0 838 h1600" stroke="#5A4F43" strokeWidth="4" />
      </g>
      {/* route line along the curb */}
      <motion.path d="M330 830 H1260" stroke="#E8553D" strokeWidth="4" strokeDasharray="10 10" fill="none" animate={{ strokeDashoffset: [0, -40] }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }} opacity={hasFrom && hasTo ? 1 : 0.35} />

      <g className="paper">
        {/* FROM house: brick semi with porch */}
        <g transform="translate(90 0)">
          <path d="M70 560 L170 480 L270 560 Z" fill="#8E4B3A" />
          <rect x="84" y="560" width="172" height="236" fill="#B8664E" />
          {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M84 ${576 + i * 20} h172`} stroke="#A55A45" strokeWidth="2" />)}
          <rect x="104" y="590" width="50" height="62" fill="#F6C964" stroke="#F7F1E6" strokeWidth="6" />
          <rect x="186" y="590" width="50" height="62" fill="#F7F1E6" stroke="#F7F1E6" strokeWidth="6" />
          <path d="M129 590 v62 M104 621 h50 M211 590 v62 M186 621 h50" stroke="#B8664E" strokeWidth="3" />
          <path d="M160 520 a14 14 0 1 1 20 0 z" fill="#F6C964" />
          <rect x="74" y="680" width="192" height="10" fill="#F7F1E6" />
          <path d="M84 690 v106 M256 690 v106" stroke="#F7F1E6" strokeWidth="6" />
          <rect x="146" y="704" width="44" height="92" fill="#2C6E6A" />
          <circle cx="182" cy="752" r="3" fill="#F6C964" />
          <rect x="196" y="712" width="44" height="40" fill="#F7F1E6" />
          <rect x="198" y="752" width="40" height="10" fill="#8FAF7A" />
          {[202, 214, 226].map((cx, i) => <circle key={i} cx={cx} cy="750" r="5" fill={['#E8553D', '#F2B544', '#E8553D'][i]} />)}
          <rect x="130" y="784" width="76" height="12" fill="#D9C6AA" />
          <text x="168" y="700" textAnchor="middle" fontSize="12" fill="#2C2A26" fontWeight="700">12</text>
        </g>
        {/* TO house: modern box with big glass */}
        <g transform="translate(-100 0)">
          <rect x="1336" y="520" width="214" height="276" fill="#E9E1D3" />
          <rect x="1326" y="510" width="234" height="16" fill="#4D4A44" />
          <rect x="1356" y="548" width="96" height="104" fill="#BFD9E6" stroke="#4D4A44" strokeWidth="5" />
          <path d="M1404 548 v104" stroke="#4D4A44" strokeWidth="3" />
          <path d="M1366 560 l30 40" stroke="#fff" strokeWidth="6" opacity=".6" />
          <rect x="1470" y="548" width="60" height="140" fill="#B08458" />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${1474 + i * 7.5} 548 v140`} stroke="#8E6B4E" strokeWidth="2" />)}
          <rect x="1356" y="690" width="52" height="106" fill="#F2B544" />
          <circle cx="1400" cy="744" r="3" fill={INK} />
          <rect x="1420" y="700" width="110" height="70" fill="#BFD9E6" stroke="#4D4A44" strokeWidth="5" />
          <rect x="1336" y="784" width="214" height="12" fill="#CFC3B0" />
          <path d="M1540 796 c0 -40 20 -60 30 -60 c10 0 18 30 18 60z" fill="#7E9B6B" />
        </g>
        {/* street furniture and people */}
        <g>
          {[420, 980].map((x) => (
            <g key={x}>
              <rect x={x} y="660" width="7" height="136" fill="#4D4A44" />
              <path d={`M${x + 3} 662 q 0 -20 24 -20`} stroke="#4D4A44" strokeWidth="7" fill="none" />
              <path d={`M${x + 16} 640 h24 l-4 12 h-16 z`} fill="#4D4A44" />
              <ellipse cx={x + 28} cy="654" rx="10" ry="4" fill="#F6C964" />
            </g>
          ))}
          <rect x="560" y="752" width="34" height="44" rx="4" fill="#E8553D" />
          <rect x="566" y="760" width="22" height="5" fill="#2C2A26" />
          <path d="M700 796 v-22 a10 10 0 0 1 20 0 v22 z M694 776 h32" fill="#F2B544" stroke="#C48D2A" strokeWidth="2" />
          <g>
            <rect x="1140" y="770" width="80" height="8" fill="#8E6B4E" />
            <rect x="1140" y="752" width="80" height="8" fill="#8E6B4E" />
            <path d="M1146 778 v18 M1214 778 v18" stroke="#4D4A44" strokeWidth="5" />
          </g>
          <Person x={800} base={796} c="#3D4E7A" carry />
          <Person x={846} base={796} c="#E8553D" carry />
          <Person x={1260} base={796} c="#2C6E6A" />
          <path d="M1278 760 q 30 6 34 24" stroke={INK} strokeWidth="2" fill="none" />
          <path d="M1300 780 h22 a6 6 0 0 1 6 6 v4 h-30z M1302 790 v6 M1322 790 v6" fill="#9C7B57" stroke="#9C7B57" strokeWidth="3" />
          <Tree x={620} base={796} s={1.25} c="#7E9B6B" />
          <Tree x={1080} base={796} s={1.1} c="#A3BF8A" />
        </g>
      </g>
      <PaperTruck x={tx} />
      <Pin x={260} y={604} label={fromLabel} color="#E8553D" on={hasFrom} />
      <Pin x={1343} y={604} label={toLabel} color="#2C6E6A" on={hasTo} />
    </svg>
  )
}

function Sky() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="layer-svg">
      <circle cx="1310" cy="200" r="70" fill="#F6C964" />
      <circle cx="1310" cy="200" r="94" fill="#F6C964" opacity=".25" />
      {[[160, 150, 1], [620, 90, 0.8], [980, 180, 1.1], [1460, 330, 0.7]].map(([x, y, s], i) => (
        <g key={i} className={`cloud cl${i}`} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0 40 c0 -22 22 -30 36 -22 c6 -22 44 -26 54 0 c20 -8 40 6 36 22 z" fill="#FFFDF8" />
          <path d="M8 40 h112" stroke="#E9DFCF" strokeWidth="5" />
        </g>
      ))}
      {[[760, 120], [786, 106], [810, 126]].map(([x, y], i) => (
        <path key={i} className="bird" d={`M${x} ${y} q 8 -8 16 0 q 8 -8 16 0`} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      ))}
    </svg>
  )
}

export function PaperCity() {
  const fromId = useMove((m) => m.from)
  const toId = useMove((m) => m.to)
  const a = placeById(fromId)
  const b = placeById(toId)
  const km = a && b ? roadKm(a, b) : 18

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const { scrollY } = useScroll()
  const depth = (d: number) => ({
    x: useTransform(sx, (v) => v * d * -24), // eslint-disable-line react-hooks/rules-of-hooks
    y: useTransform(() => sy.get() * d * -10 + (window.innerWidth < 760 ? 0 : scrollY.get() * d * 0.18)), // eslint-disable-line react-hooks/rules-of-hooks
  })
  const l0 = depth(0.15)
  const l1 = depth(0.35)
  const l2 = depth(0.6)
  const l3 = depth(1)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mx, my])

  return (
    <div className="city" aria-hidden="true">
      <motion.div className="layer" style={l0}><Sky /></motion.div>
      <motion.div className="layer" style={l1}><FarSkyline /></motion.div>
      <motion.div className="layer" style={l2}><MidRow /></motion.div>
      <motion.div className="layer" style={l3}>
        <Street fromLabel={a ? a.name : 'Moving from'} toLabel={b ? b.name : 'Moving to'} hasFrom={!!a} hasTo={!!b} km={km} />
      </motion.div>
      <div className="grain" />
    </div>
  )
}
