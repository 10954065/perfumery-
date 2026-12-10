# ÉCORCE — Maison de Parfum, Accra

The storefront for ÉCORCE, a perfume house in Airport Residential Area, Accra: ten extraits made from Ghanaian materials (iroko, kola, cocoa, sobolo, prekese, shea), priced in Ghana cedis.

It is a scroll-driven site with one persistent WebGL scene. Procedural glass bottles move between the pages and sections and are drawn over the DOM.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Run every command from this folder, the one that contains `package.json`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build (all pages are static) and serve it |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next + React Compiler rules) |
| `npm test` / `npm run test:coverage` | Vitest unit tests |

## Pages

- `/`: the intro (press and hold to spray), then the collection carousel on the star seal. The seal and page colours follow the scent in the centre.
- `/extraits/[slug]`: one page per extrait. The bottle flies in from the carousel and stays on screen through the sections:
  1. Hero, with sizes, price and Add to bag
  2. Story
  3. Note marquee
  4. Other extraits arc
  5. Scent tunnel
  6. Composition (top, heart and base notes)
  7. Worn & wanted
  8. Contact
- `/maison`: the house, its materials, services, hours and the full collection.

## Buying

The bag is kept in `localStorage`, and the stored data is cleaned before it is used. Checkout is a concierge request: the bag opens an email to the maison listing the selection, the sizes and the GHS subtotal. The bag already tells customers that online payment by Mobile Money and card is coming.

## Where things live

```
src/
  app/                 routes, layout, global styles and tokens
  data/scents.ts       the ten extraits: notes, prices, bottle design, mood colours
  data/site.ts         brand copy, boutique address and hours, concierge email
  components/          intro, home, product sections, chrome (header, menu, bag, footer)
  three/               the WebGL layer: scene, procedural bottles, still life, materials
  motion/              one shared clock (Lenis → page tickers → render), mood colours
  lib/                 pure logic with unit tests: bag, prices, motion, geometry
  store/               zustand stores (scene anchors, UI, bag)
```

The DOM decides where 3D objects go. Each section registers an anchor that reports a screen position, size and pose every frame, and `three/Anchored.tsx` draws the bottle or plinth there. One world unit equals one CSS pixel.

## Before launch

- Replace the placeholder concierge email and the boutique details in `src/data/site.ts`.
- Check the prices, notes and copy in `src/data/scents.ts`.
- Connect payment (for example Paystack for Mobile Money and cards) to replace the email request.
