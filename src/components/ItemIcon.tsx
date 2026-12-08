import type { ItemKind } from '../lib/data'

/* Small paper-cut icons for each inventory item (48 x 40). */
const I = '#2C2A26'
const p = { stroke: I, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

export function ItemIcon({ k }: { k: ItemKind }) {
  return (
    <svg viewBox="0 0 48 40" className="item-icon" aria-hidden="true">
      {k === 'sofa' && <g><path d="M6 18 h36 v14 h-36z" fill="#E8553D" {...p} /><path d="M10 10 h28 v8 h-28z" fill="#E8553D" {...p} /><path d="M3 16 h6 v16 h-6z M39 16 h6 v16 h-6z" fill="#D24A33" {...p} /><path d="M9 36 v-4 M39 36 v-4" {...p} /><path d="M24 18 v8" stroke="#F07A62" strokeWidth="2" /></g>}
      {k === 'armchair' && <g><path d="M12 18 h24 v14 h-24z" fill="#F2B544" {...p} /><path d="M14 8 h20 v10 h-20z" fill="#F2B544" {...p} /><path d="M8 16 h6 v16 h-6z M34 16 h6 v16 h-6z" fill="#E0A23A" {...p} /></g>}
      {k === 'tv' && <g><path d="M8 6 h32 v18 h-32z" fill="#2C2A26" {...p} /><path d="M12 10 l8 10" stroke="#fff" strokeOpacity=".4" strokeWidth="2" /><path d="M10 26 h28 v8 h-28z" fill="#9C7B57" {...p} /></g>}
      {k === 'bookshelf' && <g><path d="M12 3 h24 v34 h-24z" fill="#C99A66" {...p} /><path d="M12 14 h24 M12 25 h24" {...p} />{[15, 19, 23, 27].map((x, i) => <path key={x} d={`M${x} 6 v7`} stroke={['#E8553D', '#2C6E6A', '#F2B544', '#3D4E7A'][i]} strokeWidth="3" />)}{[16, 21, 26].map((x, i) => <path key={x} d={`M${x} 17 v7`} stroke={['#3D4E7A', '#E8553D', '#2C6E6A'][i]} strokeWidth="3" />)}</g>}
      {k === 'coffee' && <g><path d="M6 18 h36 v4 h-36z" fill="#C99A66" {...p} /><path d="M10 22 v12 M38 22 v12" {...p} /><path d="M18 14 h10 v4 h-10z" fill="#3D4E7A" {...p} /></g>}
      {k === 'plant' && <g><path d="M17 26 h14 l-2 10 h-10z" fill="#FFFDF8" {...p} /><path d="M24 26 c-10 -4 -12 -14 -8 -20 c4 4 8 10 8 20 c0 -10 6 -16 10 -18 c2 8 -2 14 -10 18" fill="#7E9B6B" {...p} /></g>}
      {k === 'bed' && <g><path d="M4 20 h40 v10 h-40z" fill="#C99A66" {...p} /><path d="M4 12 v24 M44 20 v16" {...p} /><path d="M8 16 h10 v4 h-10z" fill="#FFFDF8" {...p} /><path d="M18 18 h24 v2 h-24z" fill="#2C6E6A" {...p} /></g>}
      {k === 'mattress' && <g><rect x="10" y="4" width="28" height="32" rx="4" fill="#EEF3F6" {...p} /><path d="M10 12 h28 M10 28 h28" stroke="#3D4E7A" strokeWidth="2" /><path d="M16 18 h2 M24 18 h2 M32 18 h2 M20 22 h2 M28 22 h2" {...p} /></g>}
      {k === 'dresser' && <g><path d="M8 6 h32 v28 h-32z" fill="#C99A66" {...p} /><path d="M8 15 h32 M8 24 h32" {...p} /><path d="M20 10 h8 M20 19 h8 M20 28 h8" stroke="#F2B544" strokeWidth="3" /><path d="M10 34 v3 M38 34 v3" {...p} /></g>}
      {k === 'nightstand' && <g><path d="M14 12 h20 v20 h-20z" fill="#9C7B57" {...p} /><path d="M14 22 h20" {...p} /><path d="M22 17 h4" stroke="#F2B544" strokeWidth="3" /><path d="M20 4 h8 l2 6 h-12z" fill="#F2B544" {...p} /><path d="M24 10 v2" {...p} /></g>}
      {k === 'fridge' && <g><path d="M13 2 h22 v36 h-22z" fill="#FFFDF8" {...p} /><path d="M13 14 h22" {...p} /><path d="M30 6 v5 M30 18 v8" stroke={I} strokeWidth="2.6" /><rect x="17" y="20" width="6" height="5" fill="#E8553D" /></g>}
      {k === 'washer' && <g><path d="M10 4 h28 v32 h-28z" fill="#FFFDF8" {...p} /><circle cx="24" cy="22" r="8" fill="#BFD9E6" {...p} /><path d="M14 9 h10" {...p} /><circle cx="33" cy="9" r="1.6" fill={I} /></g>}
      {k === 'table' && <g><path d="M4 14 h40 v4 h-40z" fill="#C99A66" {...p} /><path d="M8 18 v18 M40 18 v18 M14 18 v14 M34 18 v14" {...p} /></g>}
      {k === 'chair' && <g><path d="M16 4 h16 v16 h-16z" fill="#2C6E6A" {...p} /><path d="M14 20 h20 v4 h-20z" fill="#2C6E6A" {...p} /><path d="M16 24 v12 M32 24 v12" {...p} /></g>}
      {k === 'desk' && <g><path d="M4 14 h40 v4 h-40z" fill="#FFFDF8" {...p} /><path d="M30 18 h12 v18 h-12z" fill="#3D4E7A" {...p} /><path d="M6 18 v18" {...p} /><path d="M14 4 h12 v8 h-12z" fill="#2C2A26" {...p} /><path d="M20 12 v2" {...p} /></g>}
      {(k === 'boxS' || k === 'boxM' || k === 'boxL') && (() => {
        const s = k === 'boxS' ? 0.62 : k === 'boxM' ? 0.8 : 1
        return (
          <g transform={`translate(24 38) scale(${s}) translate(-24 -38)`}>
            <path d="M6 14 h36 v24 h-36z" fill="#CFA46E" {...p} />
            <path d="M6 14 l6 -8 h24 l6 8" fill="#D9B27C" {...p} />
            <path d="M20 14 h8 v10 h-8z" fill="#E9DCC0" />
            <path d="M10 28 h10" stroke="#E8553D" strokeWidth="2.4" />
          </g>
        )
      })()}
    </svg>
  )
}
