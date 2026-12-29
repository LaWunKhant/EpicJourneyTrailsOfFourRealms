// ============================================================
//  EPIC JOURNEY — story text shown in the game (intro, realm atlas, how to win).
//  Based on Moon's Canva "Game Lore" pages + the colliding-realms idea (29 Dec 2026).
//  Edit the words here freely. docs/LORE.md has the longer notes.
// ============================================================

/** The prize everyone races for. Rename it here and it changes in the intro screens. */
export const PRIZE = { name: 'Godstone', icon: '💎' }

/** Story pages (the "Story" button and the intro). */
export const LORE_PAGES = [
  {
    title: 'The Age of Gods',
    text: [
      'In the dawn of a forgotten age, when Man was but a fleeting idea, there lived mighty beings known as Gods.',
      'The Gods, with their nigh-omnipotent power and wisdom, saw mankind as frail and without purpose — so they sought to give them direction.',
      'Each God chose their own part of Humanity and carved apart the world for them: each with their own blessings for their chosen… and curses for those not of their own.',
    ],
  },
  {
    title: 'The Four Realms',
    realms: true,
    text: [],
  },
  {
    title: 'The Sacred Treasures',
    text: [
      'The Gods left behind Ten Sacred Treasures, hidden across the realms. When united, they grant dominion over the World of Realms — and perhaps godhood itself.',
      `The greatest of them all is the ${PRIZE.name}: a diamond that holds a spark of every God.`,
      'Each realm was carved on a different Earth of the multiverse — worlds that were never meant to meet.',
      `When the ${PRIZE.name} awoke, its power tore down the walls between those Earths. Now the realms are crashing together into one world, more will be pulled in, and only one ruler can hold it.`,
    ],
  },
  {
    title: 'The Champions',
    text: [
      'Chosen champions rise — each a product of their homeland, each bound by destiny to race, battle, and outwit the others.',
      'From their thrones in the sky, the Gods watch… and cheer for their own.',
      `Only the mightiest traveler will carry the ${PRIZE.name} through the Final Lap — and claim the throne of the new world.`,
    ],
  },
]

/** One entry per realm for the Realm Atlas. `quarter` = where it is on the board picture. */
export const REALM_INFO = {
  egypt: {
    earth: 'An Earth where the gods of Egypt never left.',
    god: 'Ra, the Sun',
    tagline: 'Land of eternal sand and secrets',
    text: 'Egypt, land of eternal sand and secrets, home to those who carry the blood of Gods — the Pharaohs.',
    quarter: [1, 0],
  },
  atlantis: {
    earth: 'An Earth where Atlantis never sank beneath the sea.',
    god: 'Thalassa, Mother of the Deep',
    tagline: 'The kingdom beneath the waves',
    text: 'Atlantis, the mythical kingdom beneath the waves, wields the tides and ancient technology.',
    quarter: [1, 1],
  },
  rome: {
    earth: 'An Earth where Rome never fell.',
    god: 'Mars, God of War',
    tagline: 'Order, strategy and ambition',
    text: 'Rome, founded by a son of Mars, values strategy and ambition, and thrives on order and dominance.',
    quarter: [0, 1],
  },
  aztec: {
    earth: 'An Earth where the Sun Empire still rules the jungle.',
    god: 'The Sun Serpent',
    tagline: 'Blood, life and sacrifice',
    text: 'The Aztec Empire, a realm that pulses with the rhythm of blood and life. Divine favours are exchanged through sacrifice.',
    quarter: [0, 0],
  },
}

/** Order of the realms in the Realm Atlas (same order as the lore). */
export const ATLAS_ORDER = ['egypt', 'atlantis', 'rome', 'aztec']

/** Realms from other Earths that will join in future updates (and the real board game). */
export const FUTURE_REALMS = [
  { id: 'shogun', name: 'Shogun Realm', icon: '🌸', color: '#ff8fb1', tagline: 'Samurai, shrines and cherry blossoms', earth: 'An Earth where the samurai age never ended.' },
  { id: 'norse', name: 'Norse Realm', icon: '❄️', color: '#9fd8ff', tagline: 'Ice, longships and the northern lights', earth: 'An Earth where the old gods of the North still walk.' },
  { id: 'dynasty', name: 'Dynasty Realm', icon: '🐉', color: '#e8c25a', tagline: 'The empire of the jade dragon', earth: 'An Earth ruled forever by the Dragon Throne.' },
  { id: 'mystery', name: '??? Realm', icon: '❓', color: '#8b7bd8', tagline: 'No one knows which Earth comes next…', earth: 'Its world has not yet been pulled in.' },
]

/** "How to win" steps. */
export const HOW_TO_WIN = [
  { icon: '🎲', title: 'Roll and travel', text: 'Each turn: roll the die, move around the four realms, draw a card, then play cards, hide traps or attack.' },
  { icon: '🃏', title: 'Lap 1 — prepare', text: 'Collect Power cards, weapons and traps. Hide traps for your rivals. Use your hero’s powers.' },
  { icon: PRIZE.icon, title: `The ${PRIZE.name} appears`, text: `When the first hero completes a lap, the ${PRIZE.name} appears somewhere on the trail.` },
  { icon: '🏃', title: 'Grab it and run', text: 'Land on it to take it. Carry it back to the starting realm — then the Final Lap begins.' },
  { icon: '⚔️', title: 'Everyone hunts you', text: 'Rivals can duel you on your tile, attack you with weapons, or trap you. If you fall, it drops where you fell.' },
  { icon: '👑', title: 'Win', text: `Survive one full Final Lap with the ${PRIZE.name} and you rule the new world.` },
]

/** Short tips shown on the loading screen. */
export const TIPS = [
  'Hide traps on tiles your rivals must cross.',
  'Shield of Faith blocks one attack or trap — keep one for the Final Lap.',
  'Julius taxes everyone who enters Rome.',
  'Shai cannot be trapped in Egypt.',
  'Thera rides the water: +2 in Atlantis.',
  'Xochitl grows stronger in the Aztec Realm.',
  'Land on the carrier’s tile to duel for the prize.',
]
