# EPIC JOURNEY: Trails of Four Realms — Game Design

Status: **draft**. Sections marked ❓ are open decisions for Moon.

## 1. Overview
2–4 heroes travel a 40-tile loop through four realms. Each realm has its own traps,
items and shrine. Heroes use Power cards and Weapon cards, and can attack each other.
Win by collecting the four realm relics (current prototype rule) ❓ confirm win condition.

Board order (clockwise): Aztec (1–10) → Egypt (1–10) → Atlantis (α–κ) → Rome (I–X).

## 2. Heroes (from Moon's Canva design)

### The Fate Walker — Shai (Egypt)
> "In Egypt, I walk without fear. Beyond? Well... only fate has a hand in my path."
- Trap master / Gambler
- Cannot be trapped in Egypt
- In other realms, when trapped he gambles: roll 1–3 = take damage, 4–6 = safe
- Max hearts: 3

### The Wave Bender — Thera (Atlantis)
> "Be the current, not the stone. I move on purpose. The flow is decided by me."
- Master navigator / wave bender
- Moves fast in water: +2 (roll 6 → move 8)
- Slow on land: −1 (roll 2 → move 1)
- Max hearts: 3
- **Proposal (19 Dec):**
  - Atlantis: always +2 (all water)
  - Egypt: always −1 (desert) ❓ or river roll too (the Nile)
  - Aztec + Rome (rivers): after the move roll, roll the **current die**:
    4–6 = river, +1 tile · 1–3 = land, −1 tile (minimum move 1)
  - Balance note: river +1 / land −1 averages 0, so her real bonus is Atlantis only.
    If river were +2 she would be too strong.

### The Senator — Julius (Rome)
> "Leave luck to the children and the gods. I rely on mathematics."
- Master trader / planner
- Can hold up to 6 cards (others: 5)
- When he passes another player he can force a trade: takes a random card from them,
  gives back a card he doesn't want
- **Rome tax:** when any other player enters Rome, they discard 1 random card.
  Julius then draws 2 cards from the deck, keeps 1 (or swaps it with a card in his hand),
  returns the rest and the deck is shuffled.
- Max hearts: 3

### The Blood Priest — Xochitl (Aztec)
> "The gods hunger. Blood sustains the sun. Your suffering is my strength. The ritual demands it!"
- Healer / sacrificer
- **Playtest result:** too weak — she kept dying, no speed, the curse was too passive.
- **Rework proposal (19 Dec):**
  - *Blood Mark* (once per lap): mark one player. Whenever the marked player loses a
    heart (trap, attack, anything), Xochitl heals 1.
  - *Blood Ritual* (once per turn, optional): pay 1 heart to either move +3 or draw 2 cards.
  - *Sun's Blessing*: heal 1 every time she enters the Aztec realm.
  - *Lifesteal*: her attacks heal her 1 heart.
  - Max hearts: 3 (4 in the Aztec Realm — Sun Altar)
- Use "she" (the slide mixed he/she).
  - **Sun Altar (changed 29 Dec):** in the Aztec Realm her max hearts are **4** (3 elsewhere).
    When she leaves the Aztec Realm, a 4th heart fades. (Replaces the old "start with 2 cards" bonus.)

### General hero rules ❓
- What happens at 0 hearts? (prototype: back to realm start, full hearts, skip a turn)
- Can hearts go above max?

## 3. Cards (updated 19 Dec)
- **All heroes: 3 hearts max.**
- **Getting cards:** every turn, after rolling the die, draw 1 random card.
- **Hand limit:** 5 Power/Trap cards (Julius 6) **+ 2 Weapon slots** (separate).
- Over the limit → discard 1 to the **bottom of the deck** (proposal: faster than shuffling
  every time; when the deck runs out, shuffle the discard pile).
- Trap cards are placed face-down on a tile as surprise traps.

### Deck: 60 cards (proposal)
| Group | Count | Contents |
|-------|-------|----------|
| Legendary realm cards | 4 | 1 per realm (see below) |
| Weapons | 16 | 4 attack weapons × 3 copies (12) + 2 armour types × 2 (4) |
| Power | 20 | Heal ×5, Shield ×4, Move +2/+3 ×4, Cancel trap ×3, Swap places ×2, Draw 2 ×2 |
| Traps | 20 | −1 heart ×6, Stun (skip turn) ×4, Push back 2 ×3, Push back 2 + −1 heart ×3, Disaster ×4 |

### Legendary realm cards (Moon's ideas)
- **Rome — King's Decree:** for 2 turns the holder is King: ❓ commands other players'
  rolls ("roll!") and may steal 1 card from each player once per round.
- **Egypt — Gambler's Fate:** roll: 1 = −1 heart and back 2 · 2–3 = −1 heart ·
  4–5 = heal 1 · 6 = forward 3 and heal 1 ❓ (or something linked to the diamond)
- **Atlantis — Tide of Rebirth:** when you fall, revive where you fell (not at the start)
  with full hearts + ❓ an advantage (e.g. draw 2 cards).
- **Aztec ❓ — Sun Blink:** blink to the diamond, but only if you are in the same realm as it.

### Disaster traps (4) — ideas
- Sandstorm (Egypt): every hero in Egypt loses 1 heart
- Tsunami (Atlantis): every hero in Atlantis is pushed back 3
- Volcano (Aztec): every hero in Aztec loses 1 heart and 1 card
- Collapse (Rome): every hero in Rome is stunned 1 turn

### Turn structure — agreed 19 Dec
1. **Roll and move** (must).
2. **Draw 1 card.**
3. **Actions (all optional, player's choice):**
   - attack with 1 weapon (max 1 attack per turn)
   - play any number of Power cards (e.g. two Move +3 cards = +6) — agreed 19 Dec
   - place Trap cards face-down on the tile you reached
- **Defending:** when attacked, the defender may answer with a block card (Power or
  Weapon, e.g. Shield, Armour). Both used cards go to the bottom of the deck.
4. **End:** check limits — 5 Power/Trap cards (Julius 6) + 2 weapons. Discard extras.
- Used cards (weapons, powers, triggered traps) go to the **bottom of the deck**.

### Weapons (16) — draft, 19 Dec
Attack: play on your turn instead of / after moving ❓. Discard after use unless noted.
| Weapon | Copies | Range | Effect |
|--------|--------|-------|--------|
| Obsidian Dagger | 3 | same tile | −1 heart, then steal 1 card |
| Hunter's Bow | 3 | up to 3 tiles | −1 heart |
| Spear of the Legion | 3 | up to 1 tile | −1 heart and push target back 2 |
| War Hammer | 3 | same tile | −2 hearts (heavy, you skip your next move) |
| Bronze Armour | 2 | — | stays in a weapon slot: blocks the next 1 damage, then discard |
| Mirror Shield | 2 | — | stays in a weapon slot: reflects the next attack back, then discard |

## 3b. The Diamond
- First round: every hero must travel through all realms.
- When the first hero completes a lap, the **diamond appears** on a random tile
  (paper version: Shai's player picks a realm and draws a number card 1–10).
- A hero holding the diamond can be challenged to a **duel**; the winner takes it.
- **Win (agreed 19 Dec):** lap 1 = collect cards. When the diamond appears, grab it, reach
  the starting realm, then complete one **final lap** with it without dying or being robbed.
- If the carrier falls (or is robbed), the diamond drops on that tile / goes to the thief.
  The new carrier must also reach the starting realm and finish a final lap.
- **Starting realm (agreed 19 Dec):** all players roll; the highest roll chooses the starting
  realm for everyone (Shai → Egypt, Thera → Atlantis, Julius → Atlantis so everyone
  reaches Rome with cards and pays tax). The final lap also ends there.
- **Turn order (agreed 30 Dec):** the highest roller moves first, then the others in order of
  their rolls (ties roll again among themselves).
- One diamond (recommended; 4-diamond version = possible advanced mode later)
- The diamond **replaces the relics** from the prototype. Shrine tiles → remove or turn into
  "draw a card" tiles ❓

## 3c. Cards (old notes)
- Types:
  - **Power cards** — one-time effects (move, protect, heal, swap position, cancel a trap…)
  - **Trap cards** — place face-down on a tile; the next other player who lands there triggers it
  - **Weapon cards** — attack another hero ❓ (to add — playtest showed the game is boring
    without player interaction)

## 4. Combat — proposal (19 Dec)
- **Weapon cards** attack a hero within the weapon's range (e.g. dagger: same tile,
  bow: up to 3 tiles away). Damage 1 (heavy weapons 2).
- **Clash:** landing on a tile with another hero → both roll, lower roll loses 1 heart.
  No card needed, so there is always interaction.
- **Defence:** some Power cards block an attack (Shield, Dodge).
- **Reward for defeating a hero:** steal 1 relic or 2 cards from them. ❓
- Animation per hero when attacking (Phase 5).

## 5. Realms
| Realm | Trap | Item | Relic |
|-------|------|------|-------|
| Aztec | Jaguar Ambush | Jade Charm | Sun Stone |
| Egypt | Quicksand | Scarab Amulet | Eye of Ra |
| Atlantis | Whirlpool | Pearl of Tides | Poseidon's Trident |
| Rome | Arena Lions | Legion Shield | Golden Eagle |
(Prototype names — ❓ rename to match the lore.)

## 6. Lore ❓
- World story: why the four realms are connected, what the portals are, what the heroes seek
- One short backstory per hero (written by Moon, original — no copied characters)

## 6b. Round world board (agreed 20 Dec)
- The board is round: one slice per realm, crashing together at glowing cracks, the Compass
  vortex in the centre. The trail winds through every slice; each realm's first tile (gate)
  sits on the crack.
- **Now: 4 realms** (4 slices of 90°).
- **Later (5–6 players / expansions):** more realms, or swap a realm (e.g. Egypt → Dynasty).
  Physical version idea: 6 slots of 60°; empty slots get **Rift** slices (short path, chaos
  events). Every slice's path starts and ends at the same point, so realms can be swapped.
  ❓ Tiles per realm with 6 realms (60 tiles is long; maybe 8 per realm).

## 7. Future updates
- New realms: Shogun, Norse, Dynasty, Mystery (expansions, after the base game works).
- **Relic update idea** (from the first prototype): find relics hidden in the realms and
  escape again, e.g. a survival mode inside the pyramid / Sphinx in Egypt.
- Full card list: see `docs/CARDS.md`.

## 8. Playtest notes
(Add date, players, what was fun, what was boring, what changed.)
