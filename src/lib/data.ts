export const company = {
  name: 'Cartwheel',
  full: 'Cartwheel Moving Co.',
  phone: '(416) 555-0162',
  phoneHref: '+14165550162',
  hours: 'Mon to Sat, 7:00 to 7:00',
  area: 'Toronto and the GTA, from Hamilton to Oshawa',
  credit: { label: 'Website by Dhanush', href: 'https://builtbydhanush.com' },
}

/* Approximate centres of neighbourhoods and towns, for distance and the map. */
export type Place = { id: string; name: string; area: string; lat: number; lng: number }
export const places: Place[] = [
  { id: 'leslieville', name: 'Leslieville', area: 'Toronto', lat: 43.662, lng: -79.333 },
  { id: 'annex', name: 'The Annex', area: 'Toronto', lat: 43.670, lng: -79.405 },
  { id: 'liberty', name: 'Liberty Village', area: 'Toronto', lat: 43.638, lng: -79.420 },
  { id: 'junction', name: 'The Junction', area: 'Toronto', lat: 43.665, lng: -79.470 },
  { id: 'danforth', name: 'The Danforth', area: 'Toronto', lat: 43.680, lng: -79.350 },
  { id: 'yorkville', name: 'Yorkville', area: 'Toronto', lat: 43.671, lng: -79.392 },
  { id: 'highpark', name: 'High Park', area: 'Toronto', lat: 43.646, lng: -79.464 },
  { id: 'beaches', name: 'The Beaches', area: 'Toronto', lat: 43.671, lng: -79.296 },
  { id: 'cityplace', name: 'CityPlace', area: 'Toronto', lat: 43.641, lng: -79.394 },
  { id: 'northyork', name: 'North York Centre', area: 'Toronto', lat: 43.768, lng: -79.413 },
  { id: 'scarborough', name: 'Scarborough Centre', area: 'Toronto', lat: 43.775, lng: -79.258 },
  { id: 'etobicoke', name: 'Etobicoke', area: 'Toronto', lat: 43.645, lng: -79.525 },
  { id: 'mississauga', name: 'Mississauga City Centre', area: 'Mississauga', lat: 43.593, lng: -79.642 },
  { id: 'portcredit', name: 'Port Credit', area: 'Mississauga', lat: 43.551, lng: -79.586 },
  { id: 'oakville', name: 'Oakville', area: 'Halton', lat: 43.447, lng: -79.666 },
  { id: 'milton', name: 'Milton', area: 'Halton', lat: 43.518, lng: -79.877 },
  { id: 'burlington', name: 'Burlington', area: 'Halton', lat: 43.325, lng: -79.799 },
  { id: 'hamilton', name: 'Hamilton', area: 'Hamilton', lat: 43.256, lng: -79.869 },
  { id: 'brampton', name: 'Brampton', area: 'Peel', lat: 43.685, lng: -79.760 },
  { id: 'vaughan', name: 'Vaughan', area: 'York', lat: 43.837, lng: -79.508 },
  { id: 'richmondhill', name: 'Richmond Hill', area: 'York', lat: 43.887, lng: -79.437 },
  { id: 'markham', name: 'Markham', area: 'York', lat: 43.856, lng: -79.337 },
  { id: 'pickering', name: 'Pickering', area: 'Durham', lat: 43.838, lng: -79.087 },
  { id: 'ajax', name: 'Ajax', area: 'Durham', lat: 43.850, lng: -79.020 },
  { id: 'oshawa', name: 'Oshawa', area: 'Durham', lat: 43.897, lng: -78.865 },
]
export const placeById = (id: string) => places.find((p) => p.id === id)

/** Straight-line distance times a road factor, in km. */
export function roadKm(a: Place, b: Place) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  const km = 2 * R * Math.asin(Math.sqrt(h))
  return Math.max(2, Math.round(km * 1.3))
}
export const driveMinutes = (km: number) => Math.round(8 + km * (km > 25 ? 1.05 : 1.6))

/* Inventory: footprint in feet (w across, d deep, h tall) and volume in cubic feet. */
export type ItemKind = 'sofa' | 'armchair' | 'tv' | 'bookshelf' | 'coffee' | 'bed' | 'dresser' | 'nightstand' | 'fridge' | 'washer' | 'table' | 'chair' | 'desk' | 'boxS' | 'boxM' | 'boxL' | 'plant' | 'mattress'
export type Item = { kind: ItemKind; name: string; room: RoomKey; w: number; d: number; h: number; stack?: boolean }
export type RoomKey = 'living' | 'bedroom' | 'kitchen' | 'office' | 'boxes'
export const rooms: { key: RoomKey; label: string }[] = [
  { key: 'living', label: 'Living room' },
  { key: 'bedroom', label: 'Bedrooms' },
  { key: 'kitchen', label: 'Kitchen and dining' },
  { key: 'office', label: 'Office' },
  { key: 'boxes', label: 'Boxes' },
]
export const items: Record<ItemKind, Item> = {
  sofa: { kind: 'sofa', name: 'Sofa', room: 'living', w: 7, d: 3, h: 3 },
  armchair: { kind: 'armchair', name: 'Armchair', room: 'living', w: 3, d: 3, h: 3 },
  tv: { kind: 'tv', name: 'TV and stand', room: 'living', w: 5, d: 1.5, h: 2.5 },
  bookshelf: { kind: 'bookshelf', name: 'Bookshelf', room: 'living', w: 3, d: 1.2, h: 6 },
  coffee: { kind: 'coffee', name: 'Coffee table', room: 'living', w: 4, d: 2, h: 1.5 },
  plant: { kind: 'plant', name: 'Big plant', room: 'living', w: 1.5, d: 1.5, h: 4 },
  bed: { kind: 'bed', name: 'Bed frame', room: 'bedroom', w: 5, d: 0.9, h: 6.7 },
  mattress: { kind: 'mattress', name: 'Mattress', room: 'bedroom', w: 5, d: 1, h: 6.7 },
  dresser: { kind: 'dresser', name: 'Dresser', room: 'bedroom', w: 5, d: 1.7, h: 3 },
  nightstand: { kind: 'nightstand', name: 'Nightstand', room: 'bedroom', w: 1.7, d: 1.5, h: 2, stack: true },
  fridge: { kind: 'fridge', name: 'Fridge', room: 'kitchen', w: 3, d: 2.8, h: 6 },
  washer: { kind: 'washer', name: 'Washer or dryer', room: 'kitchen', w: 2.4, d: 2.4, h: 3.2 },
  table: { kind: 'table', name: 'Dining table', room: 'kitchen', w: 6, d: 0.8, h: 3.2 },
  chair: { kind: 'chair', name: 'Dining chair', room: 'kitchen', w: 1.6, d: 1.6, h: 3, stack: true },
  desk: { kind: 'desk', name: 'Desk', room: 'office', w: 5, d: 2.3, h: 2.5 },
  boxS: { kind: 'boxS', name: 'Small box', room: 'boxes', w: 1.4, d: 1.2, h: 1.1, stack: true },
  boxM: { kind: 'boxM', name: 'Medium box', room: 'boxes', w: 1.8, d: 1.5, h: 1.5, stack: true },
  boxL: { kind: 'boxL', name: 'Large box', room: 'boxes', w: 2, d: 1.8, h: 2, stack: true },
}
export const volume = (k: ItemKind) => {
  const i = items[k]
  return i.w * i.d * i.h
}

export const trucks = [
  { ft: 16, label: '16 ft truck', L: 15, W: 7.5, H: 7, max: 790 },
  { ft: 20, label: '20 ft truck', L: 19.5, W: 7.6, H: 7.2, max: 1060 },
  { ft: 26, label: '26 ft truck', L: 26, W: 8, H: 8, max: 1660 },
] as const

export type HomeKey = 'studio' | 'one' | 'two' | 'three' | 'house'
export const homes: Record<HomeKey, { label: string; preset: Partial<Record<ItemKind, number>> }> = {
  studio: { label: 'Studio', preset: { sofa: 1, tv: 1, bed: 1, mattress: 1, dresser: 1, table: 1, chair: 2, boxM: 10, boxS: 6 } },
  one: { label: '1 bedroom', preset: { sofa: 1, armchair: 1, tv: 1, coffee: 1, bed: 1, mattress: 1, dresser: 1, nightstand: 2, table: 1, chair: 4, boxM: 16, boxS: 8, boxL: 4 } },
  two: { label: '2 bedrooms', preset: { sofa: 1, armchair: 1, tv: 1, coffee: 1, bookshelf: 1, bed: 2, mattress: 2, dresser: 2, nightstand: 3, table: 1, chair: 4, desk: 1, boxM: 24, boxS: 12, boxL: 8, plant: 1 } },
  three: { label: '3 bedrooms', preset: { sofa: 1, armchair: 2, tv: 1, coffee: 1, bookshelf: 2, bed: 3, mattress: 3, dresser: 3, nightstand: 4, table: 1, chair: 6, desk: 1, washer: 2, boxM: 34, boxS: 16, boxL: 12, plant: 2 } },
  house: { label: 'Whole house', preset: { sofa: 2, armchair: 2, tv: 2, coffee: 1, bookshelf: 3, bed: 4, mattress: 4, dresser: 4, nightstand: 5, fridge: 1, table: 1, chair: 8, desk: 2, washer: 2, boxM: 44, boxS: 20, boxL: 18, plant: 3 } },
}

export const extras = [
  { key: 'packing', label: 'We pack everything', note: 'Our crew packs the day before, boxes included', price: 0 },
  { key: 'assembly', label: 'Take apart and rebuild furniture', note: 'Beds, tables and wardrobes', price: 89 },
  { key: 'mattressBags', label: 'Mattress bags', note: 'Sealed against dust and damp', price: 25 },
  { key: 'tvBox', label: 'TV crate', note: 'Foam-lined crate for screens up to 75 inches', price: 59 },
  { key: 'storage', label: 'One month of storage', note: 'Heated storage, picked up and delivered', price: 199 },
] as const
export type ExtraKey = (typeof extras)[number]['key']

export const rates = [
  { crew: 2, truck: '16 ft truck', rate: 139, fits: 'Studios and 1 bedrooms' },
  { crew: 3, truck: '20 ft truck', rate: 179, fits: '2 and 3 bedrooms' },
  { crew: 4, truck: '26 ft truck', rate: 219, fits: 'Houses and big families' },
]

export const faqs = [
  ['How accurate is the online estimate?', 'It uses the same numbers we quote with: your inventory, stairs, distance and crew. A coordinator reviews it, may ask for a quick video walkthrough, and then sends a written quote that only changes if your inventory does.'],
  ['Do you charge for stairs or long walks?', 'We do not add surprise fees. Stairs and elevator waits are already in the estimate as extra time, and you can see them change when you set your floors.'],
  ['What is the travel fee?', 'Moves within 30 km of downtown have a flat $75 travel fee. Beyond that it is $2.20 per km, shown before you book.'],
  ['What if something gets damaged?', 'Everything is blanket-wrapped and strapped, and every move includes basic coverage at $0.60 per pound per item. Full replacement coverage is available, and we will explain the options on your quote call.'],
  ['Do I need to book the elevator?', 'Yes, if your building has one. Book it for our arrival time plus the estimated load time. We will send you a reminder with the exact window.'],
  ['When do I pay?', 'A $100 deposit holds your date. The rest is paid at the end of the move by card or e-transfer, after you have checked everything is in.'],
] as const
