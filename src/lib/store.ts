import { useSyncExternalStore } from 'react'
import { driveMinutes, extras, homes, items, placeById, rates, roadKm, trucks, volume, type ExtraKey, type HomeKey, type ItemKind } from './data'

/* One move plan shared by the hero, the 3D truck and the quote builder. */
export type Access = { floor: number; elevator: boolean; walk: 'short' | 'long' }
export type Move = {
  from: string
  to: string
  date: string
  home: HomeKey
  access: { from: Access; to: Access }
  counts: Record<ItemKind, number>
  extras: Record<ExtraKey, boolean>
  last: ItemKind | null
}

const empty = Object.fromEntries(Object.keys(items).map((k) => [k, 0])) as Record<ItemKind, number>
const presetCounts = (h: HomeKey) => ({ ...empty, ...homes[h].preset }) as Record<ItemKind, number>

let move: Move = {
  from: '',
  to: '',
  date: '',
  home: 'one',
  access: { from: { floor: 3, elevator: true, walk: 'short' }, to: { floor: 1, elevator: false, walk: 'short' } },
  counts: presetCounts('one'),
  extras: { packing: false, assembly: false, mattressBags: false, tvBox: false, storage: false },
  last: null,
}
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

export const store = {
  get: () => move,
  subscribe: (f: () => void) => {
    subs.add(f)
    return () => subs.delete(f)
  },
  set: (patch: Partial<Move>) => {
    move = { ...move, ...patch }
    emit()
  },
  setHome: (h: HomeKey) => {
    move = { ...move, home: h, counts: presetCounts(h), last: null }
    emit()
  },
  add: (k: ItemKind, n = 1) => {
    const v = Math.max(0, Math.min(80, move.counts[k] + n))
    move = { ...move, counts: { ...move.counts, [k]: v }, last: n > 0 ? k : move.last }
    emit()
  },
  access: (side: 'from' | 'to', patch: Partial<Access>) => {
    move = { ...move, access: { ...move.access, [side]: { ...move.access[side], ...patch } } }
    emit()
  },
  toggleExtra: (k: ExtraKey) => {
    move = { ...move, extras: { ...move.extras, [k]: !move.extras[k] } }
    emit()
  },
}

export function useMove<T>(pick: (m: Move) => T): T {
  return useSyncExternalStore(store.subscribe, () => pick(store.get()), () => pick(store.get()))
}

export const money = (n: number) => '$' + Math.round(n).toLocaleString('en-CA')

export function totalVolume(counts: Record<ItemKind, number>) {
  return (Object.keys(counts) as ItemKind[]).reduce((s, k) => s + counts[k] * volume(k), 0)
}

export function pickTruck(vol: number) {
  return trucks.find((t) => vol <= t.max * 0.88) ?? trucks[trucks.length - 1]
}

/** The estimate: crew and truck from volume, hours from load, stairs and drive. */
export function estimate(m: Move) {
  const vol = totalVolume(m.counts)
  const truck = pickTruck(vol)
  const crew = vol < 330 ? 2 : vol < 760 ? 3 : 4
  const rate = rates.find((r) => r.crew === crew)!.rate
  const trips = Math.max(1, Math.ceil(vol / (trucks[trucks.length - 1].max * 0.9)))
  const a = placeById(m.from)
  const b = placeById(m.to)
  const km = a && b ? roadKm(a, b) : 0
  const drive = a && b ? driveMinutes(km) / 60 : 0
  const handling = (side: 'from' | 'to') => {
    const s = m.access[side]
    const flights = s.elevator ? 0 : Math.max(0, s.floor - 1)
    return (vol / (crew * 95)) * (1 + flights * 0.12 + (s.elevator && s.floor > 1 ? 0.15 : 0) + (s.walk === 'long' ? 0.12 : 0))
  }
  const load = handling('from')
  const unload = handling('to') * 0.8
  const hours = Math.max(3, Math.round((load + unload + drive * trips + 0.35) * 4) / 4)
  const travel = !km ? 75 : km <= 30 ? 75 : 75 + (km - 30) * 2.2
  const boxes = m.counts.boxS + m.counts.boxM + m.counts.boxL
  const extraLines = extras.filter((e) => m.extras[e.key]).map((e) => {
    if (e.key === 'packing') return { label: e.label, price: Math.round(boxes * 7.5 + 140) }
    if (e.key === 'mattressBags') return { label: e.label, price: e.price * Math.max(1, m.counts.mattress) }
    return { label: e.label, price: e.price }
  })
  const extrasTotal = extraLines.reduce((s, e) => s + e.price, 0)
  const day = m.date ? new Date(m.date + 'T12:00:00') : null
  const weekday = day ? day.getDay() >= 1 && day.getDay() <= 4 : false
  const labour = hours * rate
  const discount = weekday ? Math.round(labour * 0.1) : 0
  const total = labour + travel + extrasTotal - discount
  return {
    vol: Math.round(vol), truck, crew, rate, km, drive, hours, labour, travel: Math.round(travel), extraLines, extrasTotal, discount, weekday, trips,
    low: Math.round((total * 0.92) / 10) * 10,
    high: Math.round((total * 1.08) / 10) * 10,
    mid: Math.round(total / 5) * 5,
    fill: Math.min(1, vol / truck.max),
  }
}
