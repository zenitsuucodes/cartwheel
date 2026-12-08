import { items, type ItemKind } from './data'

export type Placed = { id: string; kind: ItemKind; x: number; y: number; z: number; rot: boolean; over: boolean }

/** Furniture first (front of the truck), then boxes in stacked columns. */
const ORDER: ItemKind[] = ['fridge', 'washer', 'mattress', 'bookshelf', 'dresser', 'sofa', 'bed', 'table', 'desk', 'armchair', 'tv', 'coffee', 'nightstand', 'chair', 'plant', 'boxL', 'boxM', 'boxS']

/**
 * A simple greedy packer, enough to look right: furniture fills rows across the
 * width from the cab wall back toward the door; boxes then fill 2 x 2 ft columns
 * stacked to the roof. Positions are footprint centres in feet, y = bottom.
 */
export function pack(counts: Record<ItemKind, number>, L: number, W: number, H: number): Placed[] {
  const out: Placed[] = []
  let rowX = L // front wall
  let rowDepth = 0
  let cursorZ = -W / 2
  let over = false

  const newRow = () => {
    rowX -= rowDepth + 0.15
    rowDepth = 0
    cursorZ = -W / 2
  }

  for (const kind of ORDER) {
    const it = items[kind]
    const n = counts[kind] ?? 0
    if (kind.startsWith('box') || it.stack) continue
    for (let i = 0; i < n; i++) {
      // stand the item so its widest side runs across the truck when it fits
      let fw = it.w
      let fd = it.d
      let rot = false
      if (fw > W) { [fw, fd] = [fd, fw]; rot = true }
      if (cursorZ + fw > W / 2 + 0.01) newRow()
      if (rowX - fd < 0) over = true
      rowDepth = Math.max(rowDepth, fd)
      out.push({ id: `${kind}-${i}`, kind, x: rowX - fd / 2, y: 0, z: cursorZ + fw / 2, rot, over })
      cursorZ += fw + 0.1
    }
  }
  if (rowDepth) newRow()

  // box columns
  const colW = 2.1
  const cols = Math.floor(W / colW)
  const colH: number[] = []
  const colPos: { x: number; z: number }[] = []
  let x = rowX
  const nextColumns = () => {
    for (let c = 0; c < cols; c++) {
      colH.push(0)
      colPos.push({ x: x - colW / 2, z: -W / 2 + colW * (c + 0.5) + (W - cols * colW) / 2 })
    }
    x -= colW + 0.05
  }
  let col = 0
  for (const kind of ['nightstand', 'chair', 'boxL', 'boxM', 'boxS'] as ItemKind[]) {
    const it = items[kind]
    for (let i = 0; i < (counts[kind] ?? 0); i++) {
      while (true) {
        if (col >= colH.length) nextColumns()
        if (colH[col] + it.h <= H) break
        col++
      }
      const p = colPos[col]
      out.push({ id: `${kind}-${i}`, kind, x: p.x, y: colH[col], z: p.z, rot: false, over: over || p.x - colW / 2 < 0 })
      colH[col] += it.h
    }
  }
  return out
}
