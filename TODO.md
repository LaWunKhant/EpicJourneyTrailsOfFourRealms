# TODO — EPIC JOURNEY

Work top to bottom. Finish a phase before starting the next one.

## ▶ Continue here (last session: 19 Dec 2026)
Done: world map board (v3), tested with a bot: full 4-hero game, 30 rounds, no errors (Chrome, Windows).
Next, in this order:
1. [ ] Moon plays one real game on the new map and notes what feels good or bad
2. [ ] Sound: dice, hops, card play, hits, one theme per realm + Moon's music, with a mute button
       (ask Moon for the music files first)
3. [ ] Games are long (~30 rounds): decide whether the diamond should appear earlier
4. [ ] Check the game once on a Mac (Safari and Chrome)

## Phase 0 — Before Canva Pro ends (deadline: before 18 Jan 2027)
- [ ] Export every design that uses Pro elements at the highest quality (PNG, and PDF for print)
- [ ] Export: logo (with + without text, transparent), X header, map, hero card designs, card backs
- [ ] Save all exports in `art/` (outside `public/` until they are used in the game)
- [ ] Check Canva's licence for Pro elements before using them in a product you sell
- [ ] Cancel the trial before 18 Jan 2027 if not keeping it (otherwise ¥1,180/month)

## Phase 1 — Design on paper (no code)
- [ ] Finalise the 4 heroes in `docs/GAME_DESIGN.md` (hearts, ability, weakness)
- [ ] Decide the card system: hand size, how you draw cards, card types
- [ ] Write the first 12 Power cards and 6 Weapon cards
- [ ] Decide combat: when you can attack, how damage works
- [ ] Paper playtest 3 times (print board, coins, handwritten cards). Write notes in GAME_DESIGN.md

## Phase 2 — New board (code) ✅ v2, 19 Dec
- [x] Monopoly-style square board drawn in code (40 tiles, one realm per side, gates on corners, map in centre)
- [x] Tokens, hidden traps (❓) and the diamond shown on tiles
- [x] Tile tooltips with more detail
- [x] World map board (v3): winding trail through four landscapes drawn in code, hopping pawns,
      3D die, follow camera, one-window desktop layout. Classic square board kept behind a toggle

## Phase 3 — Heroes as designed ✅ v2, 19 Dec
- [x] Shai, Thera, Julius, Xochitl abilities (see GAME_DESIGN.md)
- [x] 3 hearts, falling, diamond drop
- [ ] Real Julius portrait (currently placeholder art)

## Phase 4 — Cards ✅ v2, 19 Dec
- [x] 60-card deck in src/game/cards.js (same as docs/CARDS.md)
- [x] Draw / play / discard, hand limit, 2 weapon slots, reactions (block, reflect, rebirth)
- [x] Julius trade + Rome tax, King's Decree, diamond + duels
- [x] Printable sheets (?print) and card gallery (?gallery)
- [ ] CPU players (for solo testing)
- [ ] Playtest: games are long (~30 rounds in bot tests) — try spawning the diamond earlier

## Phase 5 — Combat and animations
- [ ] Attack rules from GAME_DESIGN.md
- [x] Weapon flies from attacker to target on the world map
- [ ] Attack animations per hero (CSS/SVG first: slash, wave, fire, coin flip)
- [x] Floating hearts when a hero is hurt or healed
- [ ] Screen shake, card-play effects
- [ ] Sound effects + Moon's music

## Phase 6 — Share it
- [ ] Short gameplay clip for X
- [ ] Upload to itch.io (free / pay-what-you-want)
- [ ] Collect feedback, update GAME_DESIGN.md

## Phase 2b — Epic look (20 Dec)
- [x] Epic card frame (gold bevel, ribbon name, type gem, art window) — art slots ready
- [x] Carved-stone tiles with gold rims and realm runes; gate arches with crystals
- [x] Painted world map support: drop `public/assets/world/world-map.jpg` in and it replaces the drawn landscape
- [x] Round world board: realm slices, glowing cracks, floating rocks, starry void, winding trail (20 Dec)
- [ ] Paint the 4 realm pictures in Gemini (docs/ART_PROMPTS.md §1) → public/assets/realms/
- [ ] Use Moon's Canva cards as the card faces (export PNGs named by card id)
- [ ] Realm entry: camera zoom + anime-style realm title card
- [ ] Later: realm picker + 5–6 realms / Rift slices
- [ ] Make the 28 card pictures (docs/ART_PROMPTS.md §2)
- [ ] Julius portrait + matching hero set (§3)
- [ ] Finish the lore (docs/LORE.md ✏️ items)
