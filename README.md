# EPIC JOURNEY: Trails of Four Realms — laptop prototype (v2)

2–4 players on one laptop (pass it around). Square board, 4 heroes, 60-card deck,
hidden traps, weapons, the diamond and duels. Rules: `docs/GAME_DESIGN.md`. Cards: `docs/CARDS.md`.

## Run it
You need **Node.js 20+**.

```bash
npm install     # first time, and again after updates (new packages: fonts)
npm run dev     # then open http://localhost:5173
```

- Printable card sheets: http://localhost:5173/?print → Print → Save as PDF (A4, 100% scale)
- All cards on one page (for sharing): http://localhost:5173/?gallery

Build for itch.io / friends: `npm run build` → upload the `dist/` folder (zip it).

## Files
| File | What it does |
|------|--------------|
| `src/game/data.js` | Rules numbers, realms, square board layout, heroes |
| `src/game/cards.js` | The 60 cards (name, type, copies, effect text) |
| `src/game/store.js` | All game logic: turns, movement, cards, attacks, abilities, diamond |
| `src/world/` | The world map board: trail shape (`layout.js`), landscape (`terrain.js`), buildings and plants (`scenery.js`), pawns, die |
| `src/components/` | Screens: setup, board, hand, player panels, prompts, print sheets |
| `docs/` | Design documents (the source of truth) |

## Easy changes
- Diamond appears earlier/later: `lapsToSpawnDiamond` in data.js
- Card numbers/effects: `cards.js` (effects are handled by keyword in store.js)
- Bend the trail: move the points in `src/world/layout.js` (looks only, the rules don't change)
- Token speed: `stepDelayMs` in data.js

Prototype art is AI-assisted placeholder art.
# EpicJourneyTrailsOfFourRealms
