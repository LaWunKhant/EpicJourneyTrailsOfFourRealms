// ============================================================
//  EPIC JOURNEY — the 60-card deck (v1, 19 Dec 2026)
//  Same list as docs/CARDS.md. Used by the game AND the print sheets.
//  type: 'legendary' | 'weapon' | 'armour' | 'power' | 'trap' | 'disaster'
//  effect: a keyword handled in store.js
// ============================================================

export const CARD_TYPES = {
  legendary: { label: 'Legendary', color: '#e9b44c' },
  weapon: { label: 'Weapon', color: '#d9534f' },
  armour: { label: 'Armour', color: '#9aa7b8' },
  power: { label: 'Power', color: '#4aa3df' },
  trap: { label: 'Trap', color: '#9b59b6' },
  disaster: { label: 'Disaster', color: '#e67e22' },
}

export const CARDS = [
  // ---------- Legendary (4) ----------
  { id: 'kings-decree', name: "King's Decree", type: 'legendary', realm: 'rome', icon: '👑', copies: 1, effect: 'king',
    text: 'For 2 rounds you are King. Once per round, force any hero to re-roll their move.' },
  { id: 'gamblers-fate', name: "Gambler's Fate", type: 'legendary', realm: 'egypt', icon: '🎲', copies: 1, effect: 'gamble',
    text: 'Roll: 1 = −1 heart & back 2 · 2–3 = −1 heart · 4–5 = heal 1 · 6 = forward 3 & heal 1.' },
  { id: 'tide-of-rebirth', name: 'Tide of Rebirth', type: 'legendary', realm: 'atlantis', icon: '🔱', copies: 1, effect: 'rebirth', reaction: true,
    text: 'When you would fall: revive on the same tile with full hearts and draw 2 cards.' },
  { id: 'sun-blink', name: 'Sun Blink', type: 'legendary', realm: 'aztec', icon: '☀️', copies: 1, effect: 'blink',
    text: 'Teleport to the diamond if it is in your realm. Free diamond = take it. Held = duel.' },

  // ---------- Weapons (12) + Armour (4) ----------
  { id: 'obsidian-dagger', name: 'Obsidian Dagger', type: 'weapon', icon: '🗡️', copies: 3, range: 0, damage: 1, effect: 'dagger',
    text: 'Same tile. −1 heart, then steal 1 random card.' },
  { id: 'hunters-bow', name: "Hunter's Bow", type: 'weapon', icon: '🏹', copies: 3, range: 3, damage: 1, effect: 'bow',
    text: 'Up to 3 tiles away. −1 heart.' },
  { id: 'legion-spear', name: 'Legion Spear', type: 'weapon', icon: '⚔️', copies: 3, range: 1, damage: 1, effect: 'spear',
    text: 'Up to 1 tile away. −1 heart and push the target back 2.' },
  { id: 'war-hammer', name: 'War Hammer', type: 'weapon', icon: '🔨', copies: 3, range: 0, damage: 2, effect: 'hammer',
    text: 'Same tile. −2 hearts, but you skip your next turn.' },
  { id: 'bronze-armour', name: 'Bronze Armour', type: 'armour', icon: '🥉', copies: 2, effect: 'armour', reaction: true,
    text: 'Stays in a weapon slot. Blocks 1 damage from the next attack, then discard.' },
  { id: 'mirror-shield', name: 'Mirror Shield', type: 'armour', icon: '🪞', copies: 2, effect: 'mirror', reaction: true,
    text: 'Stays in a weapon slot. Reflects the next attack back to the attacker, then discard.' },

  // ---------- Power (20) ----------
  { id: 'healing-herbs', name: 'Healing Herbs', type: 'power', icon: '🌿', copies: 3, effect: 'heal1', text: 'Heal 1 heart.' },
  { id: 'elixir-of-life', name: 'Elixir of Life', type: 'power', icon: '🧪', copies: 2, effect: 'heal2', text: 'Heal 2 hearts (max 3).' },
  { id: 'shield-of-faith', name: 'Shield of Faith', type: 'power', icon: '🛡️', copies: 4, effect: 'shield', reaction: true,
    text: 'Reaction: block one attack or one trap.' },
  { id: 'swift-wind', name: 'Swift Wind', type: 'power', icon: '💨', copies: 2, effect: 'move2', text: 'Move +2 tiles.' },
  { id: 'war-chariot', name: 'War Chariot', type: 'power', icon: '🐎', copies: 2, effect: 'move3', text: 'Move +3 tiles.' },
  { id: 'fortune-coin', name: 'Fortune Coin', type: 'power', icon: '🪙', copies: 2, effect: 'reroll', reaction: true,
    text: 'Right after your roll: re-roll your movement die.' },
  { id: 'trap-breaker', name: 'Trap Breaker', type: 'power', icon: '🔧', copies: 2, effect: 'breaker', reaction: true,
    text: 'Cancel a trap that hits you, or remove hidden traps within 3 tiles.' },
  { id: 'shadow-swap', name: 'Shadow Swap', type: 'power', icon: '🌀', copies: 1, effect: 'swap', text: 'Swap places with any hero within 5 tiles.' },
  { id: 'ancient-insight', name: 'Ancient Insight', type: 'power', icon: '📜', copies: 2, effect: 'draw2', text: 'Draw 2 cards.' },

  // ---------- Traps (16) — placed face-down on your tile ----------
  { id: 'spike-pit', name: 'Spike Pit', type: 'trap', icon: '📌', copies: 3, effect: 'trap', trap: { damage: 1 }, text: 'Hidden trap: −1 heart.' },
  { id: 'cursed-arrow', name: 'Cursed Arrow', type: 'trap', icon: '🎯', copies: 3, effect: 'trap', trap: { damage: 1 }, text: 'Hidden trap: −1 heart.' },
  { id: 'hunters-net', name: "Hunter's Net", type: 'trap', icon: '🕸️', copies: 4, effect: 'trap', trap: { stun: 1 }, text: 'Hidden trap: skip your next turn.' },
  { id: 'rockslide', name: 'Rockslide', type: 'trap', icon: '🪨', copies: 3, effect: 'trap', trap: { back: 2 }, text: 'Hidden trap: pushed back 2 tiles.' },
  { id: 'collapsing-floor', name: 'Collapsing Floor', type: 'trap', icon: '🕳️', copies: 3, effect: 'trap', trap: { back: 2, damage: 1 },
    text: 'Hidden trap: pushed back 2 tiles and −1 heart.' },

  // ---------- Disasters (4) — play while in that realm ----------
  { id: 'sandstorm', name: 'Sandstorm', type: 'disaster', realm: 'egypt', icon: '🌪️', copies: 1, effect: 'disaster', trap: { damage: 1 },
    text: 'Play in Egypt: every other hero in Egypt loses 1 heart.' },
  { id: 'tsunami', name: 'Tsunami', type: 'disaster', realm: 'atlantis', icon: '🌊', copies: 1, effect: 'disaster', trap: { back: 3 },
    text: 'Play in Atlantis: every other hero in Atlantis is pushed back 3.' },
  { id: 'volcano', name: 'Volcano', type: 'disaster', realm: 'aztec', icon: '🌋', copies: 1, effect: 'disaster', trap: { damage: 1, discard: 1 },
    text: 'Play in Aztec: every other hero there loses 1 heart and 1 card.' },
  { id: 'colosseum-collapse', name: 'Colosseum Collapse', type: 'disaster', realm: 'rome', icon: '🏟️', copies: 1, effect: 'disaster', trap: { stun: 1 },
    text: 'Play in Rome: every other hero in Rome skips their next turn.' },
]

export const cardById = Object.fromEntries(CARDS.map((c) => [c.id, c]))

export const DECK_SIZE = CARDS.reduce((n, c) => n + c.copies, 0) // 60

/** All 60 cards as a flat list (one entry per physical card). */
export function fullDeckList() {
  return CARDS.flatMap((c) => Array.from({ length: c.copies }, () => c))
}
