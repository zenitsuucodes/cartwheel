# Cartwheel Moving Co.

Website for a Toronto and GTA moving company, built around a multi-step quote with distance and inventory.

**Live:** https://cartwheel-moving.vercel.app

## What's on the page

- **Paper city hero (2D).** A paper-cut Toronto in four parallax layers: sky, far towers with the CN Tower and cranes, a row of houses and shops, and the street. Pick where you're moving from and to in the hero card, pins drop over the two homes, and a paper truck drives the route while the distance, drive time and price range appear.
- **Fill the truck (3D).** A cut-away moving truck in React Three Fiber. Start from a home size, then add or remove things, drag an item onto the truck, or click something inside to take it out. Items drop in and pack themselves: furniture in rows from the cab wall, then small furniture and boxes in stacked columns. The truck grows from 16 to 20 to 26 ft as it fills.
- **Five-step quote.** Route (with a paper map of the GTA showing the lake, highways, travel-fee zones and your route) and moving day (Monday to Thursday saver, month-end days marked busy), stairs and elevators (a little building grows with the floor number), inventory, extras, and contact details validated with zod. A receipt-style estimate updates as you go: crew, truck, hours, labour, travel, extras and discounts. Nothing is sent anywhere.
- **Moving day (2D, scroll).** A paper road with five illustrated stops; the truck drives along it as you scroll.
- **Rates, FAQ and a night-time city footer.**

One shared store (`useSyncExternalStore`) connects the hero route, the 3D truck and the quote.

## Stack

Vite, React 19, TypeScript, Framer Motion, React Three Fiber and drei, Lenis, zod.

```bash
npm install
npm run dev
```

## Credits

Fonts: Fraunces and Instrument Sans from Google Fonts (SIL Open Font License). All illustrations, 3D models and code are original.

Website by [Dhanush](https://builtbydhanush.com).
