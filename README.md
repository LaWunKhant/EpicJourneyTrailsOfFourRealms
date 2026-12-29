# EPIC JOURNEY: Trails of Four Realms

> *The Gods are watching. The Godstone awaits.*

A fantasy board game where 2–4 champions from different Earths of the multiverse race,
trap and fight their way around a world made of colliding realms — Egypt, Atlantis, Rome
and the Aztec Empire. Grab the **Godstone**, carry it home, and survive the **Final Lap**.

Playable laptop prototype (Vue 3 + Vite). A real-world board game edition is planned.

![Title screen](docs/screenshots/title.jpg)

| The round world board | Realm Atlas |
|---|---|
| ![Board](docs/screenshots/board.jpg) | ![Realm Atlas](docs/screenshots/atlas.jpg) |
| **Realm page** | **The story** |
| ![Egypt Realm](docs/screenshots/realm-egypt.jpg) | ![Story](docs/screenshots/story.jpg) |

**Features:** round "colliding realms" board · 4 heroes with unique powers · 60-card deck
(weapons, traps, disasters, legendary cards) · hidden traps, duels and the Godstone chase ·
realm music that changes as you travel · intro story, Realm Atlas and printable cards.

**Coming soon:** new champions for every realm · new Earths (Shogun, Norse, Dynasty, ???) ·
real board game edition.

---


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
| `src/world/` | The round world board: layout (`layout.js`), realm slices and cracks (`RoundWorld.vue`), tiles, pawns, die |
| `src/game/lore.js` | Story, Realm Atlas text, how to win, coming-soon realms |
| `src/game/audio.js` | Music and sound effects (files go in `public/assets/audio/`) |
| `src/components/` | Screens: setup, board, hand, player panels, prompts, print sheets |
| `docs/` | Design documents (the source of truth) |

## Easy changes
- Board art: `public/assets/board.jpg` · realm pictures for the Atlas: `public/assets/realms/atlas/<realm>.jpg`
- Diamond (Godstone) appears earlier/later: `lapsToSpawnDiamond` in data.js
- Card numbers/effects: `cards.js` (effects are handled by keyword in store.js)
- Bend the trail: move the points in `src/world/layout.js` (looks only, the rules don't change)
- Token speed: `stepDelayMs` in data.js

Prototype art is AI-assisted placeholder art.

Prototype art and music are AI-assisted (Gemini, Suno) and will be replaced or remade before release.

Made by **MoonLa** — devlog on X: [@MoonLa_gamedev](https://x.com/MoonLa_gamedev)
