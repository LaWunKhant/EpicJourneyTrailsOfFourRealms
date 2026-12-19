// ============================================================
//  EPIC JOURNEY — game content (v2 rules, 19 Dec 2026)
//  Rules live in docs/GAME_DESIGN.md. Cards live in cards.js.
// ============================================================

export const RULES = {
  maxHearts: 3,
  handLimit: 5, // Power + Trap cards (Julius: 6)
  weaponSlots: 2,
  tilesPerRealm: 10,
  stepDelayMs: 240,
  lapsToSpawnDiamond: 1, // diamond appears when the first hero finishes this many laps
}

// Board order (clockwise). On the square board: Aztec = left side,
// Egypt = top, Atlantis = right side, Rome = bottom.
export const REALMS = [
  { id: 'aztec', name: 'Aztec Jungle', short: 'Aztec', color: '#3ddc84', dark: '#0f3d24', labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], icon: '🌿' },
  { id: 'egypt', name: 'Egyptian Desert', short: 'Egypt', color: '#f5b93a', dark: '#4a3209', labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], icon: '🏜️' },
  { id: 'atlantis', name: 'Atlantis Depths', short: 'Atlantis', color: '#39c6f0', dark: '#0b3446', labels: ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ'], icon: '🌊' },
  { id: 'rome', name: 'Roman Empire', short: 'Rome', color: '#e5483f', dark: '#4a1210', labels: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], icon: '🏛️' },
]

export const BOARD_SIZE = REALMS.length * RULES.tilesPerRealm // 40

// Square board: 11 x 11 grid, tiles on the outer ring (40 cells).
// Tile 0 = bottom-left corner, going up the left side (Aztec),
// then along the top (Egypt), down the right side (Atlantis),
// and back along the bottom (Rome).
function gridPos(i) {
  if (i < 10) return { row: 10 - i, col: 0 } // Aztec, left side going up
  if (i < 20) return { row: 0, col: i - 10 } // Egypt, top going right
  if (i < 30) return { row: i - 20, col: 10 } // Atlantis, right side going down
  return { row: 10, col: 10 - (i - 30) } // Rome, bottom going left
}

export const TILES = Array.from({ length: BOARD_SIZE }, (_, i) => {
  const realmIndex = Math.floor(i / 10)
  const realm = REALMS[realmIndex]
  return {
    index: i,
    realmIndex,
    realm: realm.id,
    label: realm.labels[i % 10],
    gate: i % 10 === 0, // first tile of each realm (corner)
    ...gridPos(i),
  }
})

// Heroes (from Moon's Canva design + changes agreed on 19 Dec)
export const HEROES = [
  {
    id: 'shai',
    name: 'Shai',
    title: 'The Fate Walker',
    home: 'egypt',
    image: './assets/shai.jpg',
    quote: '"In Egypt, I walk without fear. Beyond? Well... only fate has a hand in my path."',
    abilities: [
      'Cannot be trapped in Egypt (traps and Sandstorm).',
      'In other realms, when a trap hits him he gambles: 1–3 it hits, 4–6 he is safe.',
    ],
  },
  {
    id: 'thera',
    name: 'Thera',
    title: 'The Wave Bender',
    home: 'atlantis',
    image: './assets/thera.jpg',
    quote: '"Be the current, not the stone. I move on purpose. The flow is decided by me."',
    abilities: [
      'Atlantis (water): every move +2.',
      'Egypt (desert): every move −1 (min 1).',
      'Aztec & Rome (rivers): rolls the current die — 4–6 river +1, 1–3 land −1.',
    ],
  },
  {
    id: 'julius',
    name: 'Julius',
    title: 'The Senator',
    home: 'rome',
    image: './assets/julius.jpg',
    quote: '"Leave luck to the children and the gods. I rely on mathematics."',
    handLimit: 6,
    abilities: [
      'Holds 6 cards (others 5).',
      'Rome tax: when another hero enters Rome they lose 1 random card; Julius draws 2 and keeps 1.',
      'When he passes a hero he may force a trade: takes a random card, gives back one he chooses.',
    ],
  },
  {
    id: 'xochitl',
    name: 'Xochitl',
    title: 'The Blood Priest',
    home: 'aztec',
    image: './assets/xochitl.jpg',
    quote: '"The gods hunger. Blood sustains the sun. Your suffering is my strength."',
    abilities: [
      'Blood Mark (once per lap): mark a hero. Traps hit them for +1, and she heals 1 whenever they lose hearts.',
      'Blood Ritual (once per turn): pay 1 heart to move +3 or draw 2 cards.',
      "Sun's Blessing: heals 1 when she enters the Aztec realm. Her attacks heal her 1.",
      'Sun Altar: if the journey starts in the Aztec realm, she starts with 2 cards.',
    ],
  },
]
