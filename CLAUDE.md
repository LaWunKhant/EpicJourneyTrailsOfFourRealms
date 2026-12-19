# CLAUDE.md — EPIC JOURNEY: Trails of Four Realms

Instructions for Claude Code when working in this repository.

## What this project is
A digital prototype of Moon's board game **EPIC JOURNEY: Trails of Four Realms**.
2–4 heroes travel a loop through four realms (Aztec, Egypt, Atlantis, Rome), using
cards, avoiding traps and fighting each other. Long-term: playable on itch.io, later
a physical edition and expansions (Shogun, Norse, Dynasty, Mystery realms).

## Source of truth
- **`docs/GAME_DESIGN.md`** holds the rules, heroes, cards and lore. When the code and
  the design doc disagree, the design doc wins. Ask Moon before inventing new rules.
- **`TODO.md`** holds the plan. Work on the current phase only. Tick items when done.

## Where we are (update this at the end of every session)
- 19 Dec 2026: the world map board (v3, `src/world/`) is the default view. The square board
  (`src/components/GameBoard.vue`) stays behind the "Classic board" toggle. Keep both working.
- Start at "Continue here" at the top of `TODO.md`. Next up: Moon's playtest, then sound.

## World map notes
- `TILE_POS` in `src/world/layout.js` says where each tile is drawn. Tile order and rules stay in `game/`.
- The world is always 1600 x 1000 units; the camera in `WorldBoard.vue` scales it to the window.
- `terrain.js` paints once and is cached. Reload the page after changing it.
- `attackFx` in `store.js` lasts about 0.5 s, so attack animations must fit in that time.
- On desktop (over 1100 px wide) everything must fit in one window without page scroll.

## Tech stack
- Vue 3 (`<script setup>`, Composition API) + Vite. Plain JavaScript, no TypeScript.
- No backend, no database, no login. Everything runs in the browser.
- No UI framework. Styles live in `src/style.css` (and scoped styles if a component needs them).

## Commands
```bash
npm install      # first time
npm run dev      # local dev server (http://localhost:5173)
npm run build    # production build into dist/ — run this to check nothing is broken
```

## Structure
```
src/game/data.js     # rules numbers, realms, board layout, heroes
src/game/cards.js    # the 60-card deck (same as docs/CARDS.md)
src/game/store.js    # game logic: turn flow, movement, traps, cards, abilities, CPU
src/components/      # Vue screens (board, panels, dice, modals, setup, win)
src/world/           # world map board (looks only, no rules): trail, terrain, scenery, pawns, die
public/assets/       # images (map, emblem, hero portraits)
docs/GAME_DESIGN.md  # the design document (rules/lore) — read before changing gameplay
```

## Coding rules
- Keep **content in `data.js`** and **logic in `store.js`**. Components only display state
  and call store actions. No game rules inside components.
- Hero abilities: implement each one as a small, clearly named function or hook in
  `store.js`, with a comment that quotes the ability text from GAME_DESIGN.md.
- New cards: add them to the card list in `cards.js` with `id`, `name`, `type`, `text`,
  `effect`. Effects are handled by name in `store.js`.
- Keep the CPU player working whenever you add a decision (cards, trades, attacks).
- Small steps: one feature per change, `npm run build` must pass after each step.
- Keep code readable for a learner: short functions, comments in plain English.
- Image paths in templates: use `:src="'./assets/x.png'"` (bound string) so Vite does not
  try to import them.

## Art and assets
- Current art is AI-assisted placeholder art. Don't add copyrighted characters or logos.
- Board, tiles and cards should be drawn in code (HTML/CSS/SVG) where possible, so they
  can change without new images.

## Ask Moon first
- Before changing a hero's ability, hearts or any rule that is written in GAME_DESIGN.md.
- Before adding a library (npm package).
- Before deleting files.
