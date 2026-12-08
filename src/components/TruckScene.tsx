import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Edges, RoundedBox } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { items, type ItemKind } from '../lib/data'
import { pack, type Placed } from '../lib/pack'

/*
 * A cut-away moving truck (near wall and roof removed) that fills with the
 * inventory. Units are feet. Items drop in from above and settle into place.
 */

const C = {
  paper: '#F4ECE0',
  red: '#E8553D',
  teal: '#2C6E6A',
  mustard: '#F2B544',
  ink: '#2C2A26',
  wood: '#C99A66',
  woodDark: '#9C7B57',
  card: '#CFA46E',
  cardDark: '#B98C55',
  white: '#FFFDF8',
  grey: '#B9B3A8',
  navy: '#3D4E7A',
  sky: '#BFD9E6',
  green: '#7E9B6B',
}

function B({ s, p, c, e = false, r = 0 }: { s: [number, number, number]; p: [number, number, number]; c: string; e?: boolean; r?: number }) {
  return (
    <mesh position={p} rotation-y={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={0.9} />
      {e && <Edges color={C.ink} threshold={20} />}
    </mesh>
  )
}

/** Each kind as a small papercraft model, origin at the bottom centre. */
function Model({ kind, tint }: { kind: ItemKind; tint: number }) {
  const it = items[kind]
  const { w, d, h } = it
  switch (kind) {
    case 'sofa':
      return (
        <group>
          <B s={[w, 1.4, d]} p={[0, 0.7, 0]} c={C.red} e />
          <B s={[w, 1.6, 0.7]} p={[0, 2.2, -d / 2 + 0.35]} c={C.red} e />
          <B s={[0.6, 1.0, d]} p={[-w / 2 + 0.3, 1.9, 0]} c="#D24A33" />
          <B s={[0.6, 1.0, d]} p={[w / 2 - 0.3, 1.9, 0]} c="#D24A33" />
          {[-1.6, 0, 1.6].map((x) => <B key={x} s={[1.9, 0.35, d - 0.9]} p={[x * 0.95, 1.55, 0.25]} c="#F07A62" />)}
          <B s={[1.0, 0.9, 0.3]} p={[-2.2, 2.0, -0.6]} c={C.mustard} r={0.2} />
        </group>
      )
    case 'armchair':
      return (
        <group>
          <B s={[w, 1.4, d]} p={[0, 0.7, 0]} c={C.mustard} e />
          <B s={[w, 1.5, 0.6]} p={[0, 2.15, -d / 2 + 0.3]} c={C.mustard} />
          <B s={[0.5, 0.9, d]} p={[-w / 2 + 0.25, 1.85, 0]} c="#E0A23A" />
          <B s={[0.5, 0.9, d]} p={[w / 2 - 0.25, 1.85, 0]} c="#E0A23A" />
        </group>
      )
    case 'tv':
      return (
        <group>
          <B s={[w, 1.6, d]} p={[0, 0.8, 0]} c={C.woodDark} e />
          <B s={[w - 0.6, 0.06, 0.05]} p={[0, 1.0, d / 2 + 0.01]} c={C.ink} />
          <B s={[4.2, 2.4, 0.25]} p={[0, 1.6 + 1.2, 0]} c="#1E2024" e />
        </group>
      )
    case 'bookshelf':
      return (
        <group>
          <B s={[w, h, d]} p={[0, h / 2, 0]} c={C.wood} e />
          {[1.3, 2.6, 3.9, 5.2].map((y, i) => (
            <group key={y}>
              <B s={[w - 0.3, 0.12, d - 0.1]} p={[0, y, 0.05]} c={C.woodDark} />
              {Array.from({ length: 5 }, (_, k) => <B key={k} s={[0.32, 0.9, d - 0.3]} p={[-1.1 + k * 0.45 + (i % 2) * 0.1, y + 0.5, 0.1]} c={[C.red, C.teal, C.mustard, C.navy, C.white][(k + i) % 5]} />)}
            </group>
          ))}
        </group>
      )
    case 'coffee':
      return (
        <group>
          <B s={[w, 0.25, d]} p={[0, h - 0.12, 0]} c={C.wood} e />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <B key={i} s={[0.2, h - 0.25, 0.2]} p={[a * (w / 2 - 0.25), (h - 0.25) / 2, b * (d / 2 - 0.25)]} c={C.woodDark} />)}
        </group>
      )
    case 'plant':
      return (
        <group>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.7, 0.55, 1.2, 16]} />
            <meshStandardMaterial color={C.white} roughness={0.9} />
          </mesh>
          {[[0, 2.2, 0, 0.9], [0.4, 3.0, 0.2, 0.6], [-0.4, 2.8, -0.2, 0.65]].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} castShadow>
              <icosahedronGeometry args={[r, 0]} />
              <meshStandardMaterial color={i ? '#8FAF7A' : C.green} roughness={0.9} flatShading />
            </mesh>
          ))}
        </group>
      )
    case 'bed':
      return (
        <group>
          <B s={[w, h * 0.55, 0.3]} p={[0, h * 0.28, -0.25]} c={C.wood} e />
          <B s={[w, 0.4, 0.25]} p={[0, h * 0.58, -0.25]} c={C.woodDark} />
          {[-1.6, 1.6].map((x) => <B key={x} s={[0.35, h, 0.3]} p={[x, h / 2, 0.15]} c={C.woodDark} e />)}
          {Array.from({ length: 5 }, (_, i) => <B key={i} s={[w - 0.8, 0.1, 0.12]} p={[0, 0.8 + i * 1.2, 0.35]} c={C.wood} />)}
          <B s={[w + 0.1, 0.25, d + 0.1]} p={[0, h * 0.75, 0]} c={C.navy} />
        </group>
      )
    case 'mattress':
      return (
        <group>
          <RoundedBox args={[w, h, d]} radius={0.3} smoothness={3} position={[0, h / 2, 0]} castShadow>
            <meshStandardMaterial color="#EEF3F6" roughness={0.6} transparent opacity={0.92} />
          </RoundedBox>
          <B s={[w + 0.02, 0.15, d + 0.02]} p={[0, 0.6, 0]} c={C.navy} />
          <B s={[w + 0.02, 0.15, d + 0.02]} p={[0, h - 0.6, 0]} c={C.navy} />
        </group>
      )
    case 'dresser':
      return (
        <group>
          <B s={[w, h, d]} p={[0, h / 2, 0]} c={C.wood} e />
          {[0.6, 1.4, 2.2].map((y) => (
            <group key={y}>
              <B s={[w - 0.3, 0.05, 0.05]} p={[0, y + 0.35, d / 2 + 0.01]} c={C.woodDark} />
              <B s={[0.5, 0.12, 0.1]} p={[-1.1, y, d / 2 + 0.03]} c={C.mustard} />
              <B s={[0.5, 0.12, 0.1]} p={[1.1, y, d / 2 + 0.03]} c={C.mustard} />
            </group>
          ))}
        </group>
      )
    case 'nightstand':
      return (
        <group>
          <B s={[w, h, d]} p={[0, h / 2, 0]} c={C.woodDark} e />
          <B s={[0.4, 0.1, 0.08]} p={[0, h * 0.65, d / 2 + 0.03]} c={C.mustard} />
        </group>
      )
    case 'fridge':
      return (
        <group>
          <B s={[w, h, d]} p={[0, h / 2, 0]} c={C.white} e />
          <B s={[w, 0.05, 0.04]} p={[0, h * 0.68, d / 2 + 0.01]} c={C.grey} />
          <B s={[0.1, 1.2, 0.15]} p={[w / 2 - 0.35, h * 0.82, d / 2 + 0.07]} c={C.grey} />
          <B s={[0.1, 1.6, 0.15]} p={[w / 2 - 0.35, h * 0.4, d / 2 + 0.07]} c={C.grey} />
        </group>
      )
    case 'washer':
      return (
        <group>
          <B s={[w, h, d]} p={[0, h / 2, 0]} c={C.white} e />
          <mesh position={[0, h * 0.45, d / 2 + 0.02]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.75, 0.75, 0.06, 28]} />
            <meshStandardMaterial color={C.sky} />
          </mesh>
          <B s={[w - 0.3, 0.3, 0.05]} p={[0, h - 0.3, d / 2 + 0.01]} c={C.grey} />
        </group>
      )
    case 'table':
      return (
        <group>
          <B s={[w, h, 0.2]} p={[0, h / 2, -0.2]} c={C.wood} e />
          {[-2, -0.7, 0.7, 2].map((x) => <B key={x} s={[0.25, 0.25, 2.4]} p={[x, 0.15 + Math.abs(x) * 0.02, 0.15]} c={C.woodDark} r={0} />)}
          <B s={[w + 0.1, 0.2, 0.32]} p={[0, h * 0.6, -0.2]} c={C.navy} />
        </group>
      )
    case 'chair':
      return (
        <group>
          <B s={[w, 0.15, d]} p={[0, 1.5, 0]} c={C.teal} e />
          <B s={[w, 1.4, 0.15]} p={[0, 2.25, -d / 2 + 0.08]} c={C.teal} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <B key={i} s={[0.12, 1.45, 0.12]} p={[a * (w / 2 - 0.12), 0.72, b * (d / 2 - 0.12)]} c={C.ink} />)}
        </group>
      )
    case 'desk':
      return (
        <group>
          <B s={[w, 0.2, d]} p={[0, h - 0.1, 0]} c={C.white} e />
          <B s={[0.15, h - 0.2, d]} p={[-w / 2 + 0.1, (h - 0.2) / 2, 0]} c={C.white} />
          <B s={[1.4, h - 0.2, d]} p={[w / 2 - 0.7, (h - 0.2) / 2, 0]} c={C.navy} />
          <B s={[0.5, 0.1, 0.08]} p={[w / 2 - 0.7, h * 0.6, d / 2 + 0.03]} c={C.mustard} />
        </group>
      )
    default: {
      // cardboard boxes with tape and a label
      const cardC = ['#CFA46E', '#C99A62', '#D6AE78'][tint % 3]
      return (
        <group>
          <B s={[w - 0.06, h - 0.04, d - 0.06]} p={[0, h / 2, 0]} c={cardC} />
          <B s={[w - 0.05, 0.02, 0.35]} p={[0, h - 0.02, 0]} c="#E9DCC0" />
          <B s={[0.5, 0.35, 0.02]} p={[w * 0.15, h * 0.55, d / 2 - 0.02]} c={C.white} />
          <B s={[0.3, 0.04, 0.02]} p={[w * 0.15, h * 0.6, d / 2 - 0.01]} c={C.red} />
        </group>
      )
    }
  }
}

function Dropping({ p, onPick }: { p: Placed; onPick: (k: ItemKind) => void }) {
  const g = useRef<THREE.Group>(null)
  const born = useRef(true)
  useFrame((_, dt) => {
    if (!g.current) return
    if (born.current) {
      g.current.position.set(p.x, p.y + 9, p.z)
      born.current = false
    }
    const k = 1 - Math.exp(-dt * 7)
    g.current.position.x += (p.x - g.current.position.x) * k
    g.current.position.z += (p.z - g.current.position.z) * k
    const dy = p.y - g.current.position.y
    g.current.position.y += dy * Math.min(1, dt * 9)
  })
  const tint = parseInt(p.id.split('-')[1] ?? '0', 10)
  return (
    <group
      ref={g}
      rotation-y={p.rot ? Math.PI / 2 : 0}
      onClick={(e) => { e.stopPropagation(); onPick(p.kind) }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <Model kind={p.kind} tint={tint} />
      {p.over && (
        <mesh position={[0, items[p.kind].h + 0.6, 0]}>
          <sphereGeometry args={[0.25, 12, 8]} />
          <meshBasicMaterial color={C.red} />
        </mesh>
      )}
    </group>
  )
}

function decalTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#FFFDF8'
  g.fillRect(0, 0, 1024, 256)
  g.fillStyle = '#E8553D'
  g.font = '700 128px Fraunces, Georgia, serif'
  g.textBaseline = 'middle'
  g.fillText('Cartwheel', 210, 120)
  g.font = '600 40px "Instrument Sans", system-ui, sans-serif'
  g.fillStyle = '#2C2A26'
  g.fillText('MOVING CO.  ·  (416) 555-0162', 214, 210)
  g.strokeStyle = '#2C2A26'
  g.lineWidth = 10
  g.beginPath()
  g.arc(110, 128, 72, 0, Math.PI * 2)
  g.stroke()
  for (let k = 0; k < 8; k++) {
    g.beginPath()
    g.moveTo(110, 128)
    g.lineTo(110 + Math.cos((k * Math.PI) / 4) * 72, 128 + Math.sin((k * Math.PI) / 4) * 72)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function Truck({ L, W, H }: { L: number; W: number; H: number }) {
  const len = useRef(L)
  const box = useRef<THREE.Group>(null)
  const cab = useRef<THREE.Group>(null)
  const decal = useMemo(() => decalTexture(), [])
  useFrame((_, dt) => {
    len.current += (L - len.current) * (1 - Math.exp(-dt * 5))
    if (box.current) box.current.scale.x = len.current / 20
    if (cab.current) cab.current.position.x = len.current
  })
  const t = 0.25
  return (
    <group>
      {/* chassis, stretched with the box */}
      <group ref={box} position={[0, 0, 0]}>
        <group scale={[1, 1, 1]}>
          <B s={[20, 0.3, W + 2 * t]} p={[10, -0.15, 0]} c="#D9CDB9" />
          {/* plywood floor */}
          <B s={[20, 0.05, W]} p={[10, 0.02, 0]} c={C.wood} />
          {Array.from({ length: 10 }, (_, i) => <B key={i} s={[0.04, 0.06, W]} p={[i * 2 + 1, 0.04, 0]} c={C.woodDark} />)}
          {/* far wall with e-track rails */}
          <B s={[20, H, t]} p={[10, H / 2, -W / 2 - t / 2]} c={C.white} e />
          {[2.2, 4.6].map((y) => <B key={y} s={[20, 0.3, 0.06]} p={[10, y, -W / 2 + 0.03]} c="#8C8579" />)}
          {/* front wall and roof rails */}
          <B s={[t, H, W + 2 * t]} p={[20 + t / 2, H / 2, 0]} c={C.white} e />
          <B s={[20, 0.3, 0.3]} p={[10, H, -W / 2 - t / 2]} c={C.white} />
          <B s={[20, 0.3, 0.3]} p={[10, H, W / 2 + t / 2]} c={C.white} />
          <B s={[20, 0.35, 0.3]} p={[10, 0.15, W / 2 + t / 2]} c={C.white} e />
        </group>
      </group>
      {/* rear: door frame, roll-up door, ramp */}
      <B s={[t, 0.4, W + 2 * t]} p={[-t / 2, H - 0.2, 0]} c={C.white} e />
      <B s={[0.12, H, 0.3]} p={[-0.06, H / 2, -W / 2 - 0.1]} c={C.grey} />
      <B s={[0.12, H, 0.3]} p={[-0.06, H / 2, W / 2 + 0.1]} c={C.grey} />
      <group position={[-0.1, H + 0.5, 0]}>
        <B s={[0.9, 0.9, W]} p={[0, 0, 0]} c="#EDE5D7" e />
      </group>
      <group position={[-3.7, -0.75, W / 2 - 1.4]} rotation-z={0.2}>
        <B s={[7.6, 0.12, 2.4]} p={[0, 0, 0]} c="#A9B0B5" e />
        {Array.from({ length: 9 }, (_, i) => <B key={i} s={[0.06, 0.06, 2.3]} p={[-3.4 + i * 0.85, 0.08, 0]} c="#7E858A" />)}
      </group>
      {/* cab */}
      <group ref={cab}>
        <group position={[0.4, -1.5, 0]}>
          <RoundedBox args={[5.4, 6.4, W + 0.4]} radius={0.5} smoothness={3} position={[2.7, 3.2 + 0.2, 0]} castShadow>
            <meshStandardMaterial color={C.red} roughness={0.7} />
          </RoundedBox>
          <B s={[2.6, 2.4, W + 0.5]} p={[3.4, 5.0, 0]} c={C.sky} />
          <B s={[0.3, 2.2, W - 1.2]} p={[5.45, 4.9, 0]} c={C.sky} />
          <B s={[0.3, 1.6, W - 1.8]} p={[5.5, 1.6, 0]} c="#C2432E" />
          {[-1, 1].map((s) => <B key={s} s={[0.3, 0.6, 1.1]} p={[5.5, 1.9, s * (W / 2 - 0.4)]} c={C.mustard} />)}
          <B s={[0.5, 1.2, 0.2]} p={[1.6, 5.2, W / 2 + 0.6]} c={C.ink} />
          <B s={[0.5, 1.2, 0.2]} p={[1.6, 5.2, -W / 2 - 0.6]} c={C.ink} />
          <B s={[1.6, 0.12, 0.05]} p={[2.6, 3.6, W / 2 + 0.24]} c="#C2432E" />
          <mesh position={[2.9, 2.6, W / 2 + 0.215]}>
            <planeGeometry args={[3.6, 0.9]} />
            <meshBasicMaterial map={decal} toneMapped={false} />
          </mesh>
        </group>
      </group>
      {/* wheels */}
      <Wheels L={L} W={W} />
    </group>
  )
}

function Wheels({ L, W }: { L: number; W: number }) {
  const rear = useRef<THREE.Group>(null)
  const front = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (front.current) front.current.position.x += (L + 3.6 - front.current.position.x) * (1 - Math.exp(-dt * 5))
    if (rear.current) rear.current.position.x += (L * 0.22 - rear.current.position.x) * (1 - Math.exp(-dt * 5))
  })
  const wheel = (z: number) => (
    <group position={[0, -0.15, z]} rotation-x={Math.PI / 2}>
      <mesh castShadow>
        <cylinderGeometry args={[1.35, 1.35, 0.9, 24]} />
        <meshStandardMaterial color={C.ink} roughness={0.9} />
      </mesh>
      <mesh position={[0, z > 0 ? 0.46 : -0.46, 0]}>
        <cylinderGeometry args={[0.65, 0.65, 0.05, 20]} />
        <meshStandardMaterial color="#C9C2B6" metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  )
  return (
    <>
      <group ref={rear} position={[L * 0.22, 0, 0]}>{wheel(W / 2 + 0.1)}{wheel(-W / 2 - 0.1)}</group>
      <group ref={front} position={[L + 3.6, 0, 0]}>{wheel(W / 2 + 0.1)}{wheel(-W / 2 - 0.1)}</group>
    </>
  )
}

function Rig({ L }: { L: number }) {
  const { camera, size } = useThree()
  const z = useRef(1)
  useFrame((_, dt) => {
    const cam = camera as THREE.OrthographicCamera
    const span = L + 14
    const target = Math.min(size.width / (span * 1.08), size.height / 17)
    z.current += (target - z.current) * (1 - Math.exp(-dt * 4))
    cam.zoom = z.current
    cam.position.set(L / 2 + 2 - 22, 22, 30)
    cam.lookAt(L / 2 + 2, 1.5, 0)
    cam.updateProjectionMatrix()
  })
  return null
}

export default function TruckScene({ counts, truck, onPick }: { counts: Record<ItemKind, number>; truck: { L: number; W: number; H: number }; onPick: (k: ItemKind) => void }) {
  const placed = useMemo(() => pack(counts, truck.L, truck.W, truck.H), [counts, truck])
  return (
    <Canvas shadows orthographic dpr={[1, 2]} camera={{ position: [-10, 22, 30], zoom: 20, near: -200, far: 400 }} gl={{ antialias: true, alpha: true }}>
      <Rig L={truck.L} />
      <hemisphereLight args={['#fffaf0', '#cdb594', 1.4]} />
      <directionalLight position={[-12, 30, 22]} intensity={1.8} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
      <group position={[0, 1.5, 0]}>
        <Truck L={truck.L} W={truck.W} H={truck.H} />
        {placed.map((p) => <Dropping key={p.id} p={p} onPick={onPick} />)}
      </group>
      <ContactShadows position={[truck.L / 2 + 2, 0, 0]} scale={60} opacity={0.35} blur={2.4} far={12} />
    </Canvas>
  )
}
