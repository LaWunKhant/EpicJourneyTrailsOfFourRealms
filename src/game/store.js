// ============================================================
//  EPIC JOURNEY — game logic (v2 rules, 19 Dec 2026)
//  Hot-seat: 2–4 players share one laptop.
//  Screens read the reactive `game` object and call the exported actions.
//  Every rule here comes from docs/GAME_DESIGN.md and docs/CARDS.md.
// ============================================================
import { reactive } from 'vue'
import { RULES, REALMS, TILES, HEROES, BOARD_SIZE } from './data.js'
import { cardById, fullDeckList } from './cards.js'

export const game = reactive({
  screen: 'setup', // 'setup' | 'game' | 'over'
  players: [],
  current: 0,
  round: 1,
  phase: 'idle', // 'start' | 'roll' | 'action' | 'busy'
  dice: null,
  rolling: false,
  deck: [], // card instances { uid, id }
  traps: {}, // tileIndex -> { card, owner }
  diamond: null, // tile index of a diamond lying on the board
  diamondAppeared: false,
  startRealm: null, // realm index chosen at the start
  modal: null, // { icon, title, text, card }
  prompt: null, // { title, text, who, options: [{ label, value, card, disabled }] }
  log: [],
  winner: null,
  attackFx: null, // { from, to, icon } for the attack animation
})

// ---------------- helpers ----------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const d6 = () => 1 + Math.floor(Math.random() * 6)
let uidCounter = 1

export const cur = () => game.players[game.current]
export const heroOf = (p) => HEROES.find((h) => h.id === p.heroId)
export const def = (inst) => cardById[inst.id]
export const realmOf = (pos) => TILES[pos].realmIndex
export const startTile = () => game.startRealm * RULES.tilesPerRealm
export const handLimit = (p) => heroOf(p).handLimit || RULES.handLimit
export const distance = (a, b) => {
  const d = Math.abs(a - b) % BOARD_SIZE
  return Math.min(d, BOARD_SIZE - d)
}
const others = (p) => game.players.filter((o) => o !== p)

/** Max hearts right now. Xochitl — Sun Altar: 4 in the Aztec Realm, 3 elsewhere. */
export function maxHp(p) {
  return p.heroId === 'xochitl' && REALMS[realmOf(p.pos)].id === 'aztec' ? RULES.maxHearts + 1 : RULES.maxHearts
}
/** After a hero moves: if they lost their extra heart's place (left the Aztec Realm), cut hearts back. */
function clampHp(p) {
  if (p.hp > maxHp(p)) {
    p.hp = maxHp(p)
    log(`Sun Altar fades: ${p.name} is back to ${maxHp(p)} hearts outside the Aztec Realm.`)
  }
}
const byHero = (id) => game.players.find((p) => p.heroId === id)

function log(text) {
  game.log.unshift({ id: uidCounter++, round: game.round, text })
  if (game.log.length > 80) game.log.pop()
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// ---------- waiting for clicks: modal + prompt ----------
let waiter = null
function waitClick() {
  return new Promise((resolve) => (waiter = resolve))
}
function resolveWaiter(value) {
  const w = waiter
  waiter = null
  if (w) w(value)
}

async function showModal(m) {
  game.modal = m
  await waitClick()
}
export function closeModal() {
  if (!game.modal) return
  game.modal = null
  resolveWaiter(true)
}

/** Ask a player to choose. Resolves with the chosen option's value. */
async function ask(prompt) {
  game.prompt = prompt
  const v = await waitClick()
  return v
}
export function answerPrompt(value) {
  if (!game.prompt) return
  game.prompt = null
  resolveWaiter(value)
}

async function animatedRoll() {
  game.rolling = true
  for (let i = 0; i < 8; i++) {
    game.dice = d6()
    await sleep(55)
  }
  game.dice = d6()
  game.rolling = false
  return game.dice
}

// ---------------- deck ----------------
function buildDeck() {
  game.deck = shuffle(fullDeckList().map((c) => ({ uid: uidCounter++, id: c.id })))
}
function toBottom(inst) {
  if (inst) game.deck.push(inst)
}
function removeFrom(list, inst) {
  const i = list.indexOf(inst)
  if (i >= 0) list.splice(i, 1)
  return inst
}

/** Draw 1 card. Weapons/armour go to weapon slots (max 2). */
async function drawCard(p, { show = true } = {}) {
  const inst = game.deck.shift()
  if (!inst) {
    log('The deck is empty.')
    return
  }
  const c = def(inst)
  log(`${p.name} draws a card.`)
  if (c.type === 'weapon' || c.type === 'armour') {
    if (p.weapons.length < RULES.weaponSlots) {
      p.weapons.push(inst)
    } else {
      const options = [...p.weapons, inst].map((w) => ({ label: `Discard ${def(w).name}`, value: w, card: def(w) }))
      const out = await ask({ who: p, title: 'Weapon slots full', text: 'You can carry 2 weapons. Choose one to put back at the bottom of the deck.', options })
      if (out !== inst) {
        removeFrom(p.weapons, out)
        p.weapons.push(inst)
      }
      toBottom(out)
      return
    }
  } else {
    p.hand.push(inst)
  }
  if (show) await showModal({ title: `${p.name} drew`, card: c })
}

// ---------------- setup ----------------
export function startGame(heroIds) {
  buildDeck()
  game.players = heroIds.map((id, i) => {
    const h = HEROES.find((x) => x.id === id)
    const realm = REALMS.find((r) => r.id === h.home)
    return {
      seat: i,
      heroId: h.id,
      name: h.name,
      image: h.image,
      color: realm.color,
      hp: RULES.maxHearts,
      pos: 0,
      hand: [],
      weapons: [],
      stun: 0,
      laps: 0,
      hasDiamond: false,
      crossings: 0,
      kingUntil: 0,
      kingUsedRound: 0,
      markTarget: null,
      markLap: -1,
      ritualUsed: false,
      attacked: false,
      fell: false,
    }
  })
  game.traps = {}
  game.diamond = null
  game.diamondAppeared = false
  game.startRealm = null
  game.log = []
  game.winner = null
  game.round = 1
  game.dice = null
  game.modal = null
  game.prompt = null
  game.screen = 'game'
  game.phase = 'start'
  log('Roll to decide who chooses the starting realm.')
}

export function backToSetup() {
  waiter = null
  game.prompt = null
  game.modal = null
  game.screen = 'setup'
  game.phase = 'idle'
}

/** Start: everyone rolls, the highest chooses the starting realm and moves last. */
export async function rollForStart() {
  if (game.phase !== 'start') return
  game.phase = 'busy'

  // Everyone rolls. Highest roll goes first (and chooses the realm), then the next highest, and so on.
  // Players who tie roll again among themselves to decide their order.
  async function rank(group) {
    const rolls = []
    for (const p of group) {
      const v = await animatedRoll()
      rolls.push({ p, v })
      log(`${p.name} rolls ${v}.`)
      await sleep(250)
    }
    rolls.sort((x, y) => y.v - x.v)
    const order = []
    for (let i = 0; i < rolls.length; ) {
      const same = rolls.filter((r) => r.v === rolls[i].v).map((r) => r.p)
      if (same.length > 1) {
        log(`Tie! ${same.map((t) => t.name).join(' and ')} roll again.`)
        order.push(...(await rank(same)))
      } else order.push(same[0])
      i += same.length
    }
    return order
  }
  const order = await rank([...game.players])
  // New turn order: seat 0 = highest roll
  game.players.splice(0, game.players.length, ...order)
  game.players.forEach((p, i) => (p.seat = i))
  log(`Turn order: ${order.map((p) => p.name).join(' → ')}.`)

  const chooser = order[0]
  const realmIdx = await ask({
    who: chooser,
    title: `${chooser.name} chooses the starting realm`,
    text: `Everyone starts here, and the final lap ends here too. You move first. Turn order: ${order.map((p) => p.name).join(' → ')}.`,
    options: REALMS.map((r, i) => ({ label: `${r.icon} ${r.name}`, value: i })),
  })
  game.startRealm = realmIdx
  game.players.forEach((p) => (p.pos = startTile()))
  log(`The journey starts in the ${REALMS[realmIdx].name}.`)

  // Xochitl — Sun Altar: 4 hearts while in the Aztec Realm
  const xo = byHero('xochitl')
  if (xo) xo.hp = maxHp(xo)
  // The highest roller moves first
  game.current = 0
  roundStarter = 0
  beginTurn()
}

// ---------------- turn flow ----------------
function beginTurn() {
  const p = cur()
  p.attacked = false
  p.ritualUsed = false
  p.fell = false
  if (p.stun > 0) {
    p.stun--
    log(`${p.name} is stunned and skips this turn.`)
    game.phase = 'busy'
    setTimeout(endTurn, 700)
    return
  }
  game.phase = 'roll'
}

async function endTurn() {
  if (game.winner) return
  const p = cur()
  // Hand limit
  while (p.hand.length > handLimit(p)) {
    const out = await ask({
      who: p,
      title: `Too many cards (${p.hand.length}/${handLimit(p)})`,
      text: 'Choose a card to put at the bottom of the deck.',
      options: p.hand.map((c) => ({ label: def(c).name, value: c, card: def(c) })),
    })
    toBottom(removeFrom(p.hand, out))
  }
  game.current = (game.current + 1) % game.players.length
  if (game.current === roundStarter) game.round++
  beginTurn()
}

let roundStarter = 0

export async function finishTurn() {
  if (game.phase !== 'action') return
  game.phase = 'busy'
  await endTurn()
}

// ---------------- rolling & moving ----------------
export async function rollAndMove() {
  if (game.phase !== 'roll') return
  game.phase = 'busy'
  const p = cur()
  let roll = await animatedRoll()
  log(`${p.name} rolls ${roll}.`)

  // Fortune Coin (own reaction)
  const coin = p.hand.find((c) => def(c).effect === 'reroll')
  if (coin) {
    const use = await ask({ who: p, title: `You rolled ${roll}`, text: 'Use Fortune Coin to re-roll?', options: [
      { label: `🪙 Re-roll`, value: true, card: def(coin) }, { label: `Keep ${roll}`, value: false }] })
    if (use) {
      toBottom(removeFrom(p.hand, coin))
      roll = await animatedRoll()
      log(`Fortune Coin! ${p.name} re-rolls: ${roll}.`)
    }
  }
  // King's Decree: a King may force a re-roll once per round
  for (const k of others(p)) {
    if (k.kingUntil >= game.round && k.kingUsedRound !== game.round) {
      const force = await ask({ who: k, title: `👑 King ${k.name}`, text: `${p.name} rolled ${roll}. Force a re-roll?`, options: [
        { label: '👑 Force re-roll', value: true }, { label: 'Let it be', value: false }] })
      if (force) {
        k.kingUsedRound = game.round
        roll = await animatedRoll()
        log(`King ${k.name} commands a re-roll! ${p.name} rolls ${roll}.`)
      }
    }
  }

  const steps = await heroMoveBonus(p, roll)
  await moveSteps(p, steps)
  if (game.winner) return
  await resolveLanding(p)
  if (game.winner) return
  if (p.fell) return endTurn()
  await drawCard(p)
  game.phase = 'action'
}

/** Thera's water rules. */
async function heroMoveBonus(p, roll) {
  if (p.heroId !== 'thera') return roll
  const realm = REALMS[realmOf(p.pos)].id
  if (realm === 'atlantis') {
    log(`Wave Bender: Thera rides the water, +2 (${roll + 2}).`)
    return roll + 2
  }
  if (realm === 'egypt') {
    log(`Desert: Thera is slow, −1 (${Math.max(1, roll - 1)}).`)
    return Math.max(1, roll - 1)
  }
  const current = await animatedRoll()
  if (current >= 4) {
    log(`Current die ${current}: Thera takes the river, +1 (${roll + 1}).`)
    return roll + 1
  }
  log(`Current die ${current}: Thera goes over land, −1 (${Math.max(1, roll - 1)}).`)
  return Math.max(1, roll - 1)
}

/** Move forward step by step, handling laps, realm entry and Julius' trades. */
async function moveSteps(p, steps) {
  const tradedWith = new Set()
  for (let i = 0; i < steps; i++) {
    const before = realmOf(p.pos)
    p.pos = (p.pos + 1) % BOARD_SIZE
    await sleep(RULES.stepDelayMs)
    if (p.pos === startTile()) await crossStart(p)
    if (game.winner) return
    const now = realmOf(p.pos)
    if (now !== before) await enterRealm(p, now)
    // Julius — force trade when passing (or reaching) another hero
    if (p.heroId === 'julius') {
      for (const o of others(p)) {
        if (o.pos === p.pos && !tradedWith.has(o) && o.hand.length > 0) {
          tradedWith.add(o)
          await juliusTrade(p, o)
        }
      }
    }
  }
}

function pushBack(p, n) {
  for (let i = 0; i < n; i++) {
    if (p.pos === startTile()) {
      p.laps = Math.max(0, p.laps - 1)
      if (p.hasDiamond && p.crossings > 0) p.crossings--
    }
    p.pos = (p.pos - 1 + BOARD_SIZE) % BOARD_SIZE
  }
  clampHp(p)
}

async function crossStart(p) {
  p.laps++
  log(`${p.name} completes lap ${p.laps}.`)
  if (!game.diamondAppeared && p.laps >= RULES.lapsToSpawnDiamond) await spawnDiamond()
  if (p.hasDiamond) {
    p.crossings++
    if (p.crossings === 1) {
      log(`💎 ${p.name} brings the diamond home — the FINAL LAP begins!`)
      await showModal({ icon: '💎', title: 'Final lap!', text: `${p.name} must survive one more lap with the diamond to win.` })
    } else if (p.crossings >= 2) {
      await win(p)
    }
  }
}

async function spawnDiamond() {
  game.diamondAppeared = true
  const occupied = new Set(game.players.map((p) => p.pos))
  const free = TILES.filter((t) => !occupied.has(t.index) && t.index !== startTile())
  const tile = free[Math.floor(Math.random() * free.length)]
  game.diamond = tile.index
  const realm = REALMS[tile.realmIndex]
  log(`💎 The diamond appears in the ${realm.name} (tile ${tile.label})!`)
  await showModal({ icon: '💎', title: 'The diamond appears!', text: `It lies in the ${realm.name}, tile ${tile.label}. Grab it, bring it home, and survive the final lap!` })
}

async function enterRealm(p, realmIdx) {
  clampHp(p)
  const realm = REALMS[realmIdx].id
  // Xochitl — Sun's Blessing
  if (p.heroId === 'xochitl' && realm === 'aztec' && p.hp < maxHp(p)) {
    p.hp++
    log("Sun's Blessing: Xochitl heals 1.")
  }
  // Julius — Rome tax
  const julius = byHero('julius')
  if (realm === 'rome' && julius && julius !== p) {
    if (p.hand.length) {
      const lost = p.hand[Math.floor(Math.random() * p.hand.length)]
      toBottom(removeFrom(p.hand, lost))
      log(`Rome tax! ${p.name} loses ${def(lost).name}.`)
    } else {
      log(`Rome tax! ${p.name} has no cards to pay.`)
    }
    const a = game.deck.shift()
    const b = game.deck.shift()
    const choices = [a, b].filter(Boolean)
    if (choices.length) {
      const keep = await ask({
        who: julius,
        title: '🏛️ Julius collects the tax',
        text: 'Keep one card. The other goes back to the deck.',
        options: choices.map((c) => ({ label: `Keep ${def(c).name}`, value: c, card: def(c) })),
      })
      choices.filter((c) => c !== keep).forEach(toBottom)
      giveCard(julius, keep)
      game.deck = shuffle(game.deck)
    }
  }
}

function giveCard(p, inst) {
  const c = def(inst)
  if (c.type === 'weapon' || c.type === 'armour') {
    if (p.weapons.length < RULES.weaponSlots) p.weapons.push(inst)
    else toBottom(inst)
  } else p.hand.push(inst)
}

async function juliusTrade(j, o) {
  const yes = await ask({ who: j, title: `Julius passes ${o.name}`, text: 'Force a trade? Take a random card, then give back one you choose.', options: [
    { label: '🤝 Force trade', value: true }, { label: 'No', value: false }] })
  if (!yes) return
  const taken = o.hand[Math.floor(Math.random() * o.hand.length)]
  removeFrom(o.hand, taken)
  j.hand.push(taken)
  log(`Julius takes a card from ${o.name}.`)
  const give = await ask({
    who: j,
    title: `You took: ${def(taken).name}`,
    text: `Choose a card to give back to ${o.name}.`,
    options: j.hand.map((c) => ({ label: `Give ${def(c).name}`, value: c, card: def(c) })),
  })
  removeFrom(j.hand, give)
  o.hand.push(give)
  log(`Julius gives ${o.name} a card back.`)
}

/** What happens on the tile where a move ends. */
async function resolveLanding(p) {
  // Hidden trap
  const t = game.traps[p.pos]
  if (t && t.owner !== p) {
    delete game.traps[p.pos]
    log(`${p.name} steps on a hidden ${def(t.card).name}!`)
    await hitByTrap(p, def(t.card), t.card)
    toBottom(t.card)
    if (p.fell || game.winner) return
  }
  // Diamond on the ground
  if (game.diamond === p.pos && !game.players.some((x) => x.hasDiamond)) {
    game.diamond = null
    p.hasDiamond = true
    p.crossings = p.pos === startTile() ? 1 : 0
    log(`💎 ${p.name} takes the diamond!`)
    await showModal({ icon: '💎', title: `${p.name} has the diamond!`, text: p.crossings ? 'You are home — survive one final lap!' : 'Bring it back to the starting realm, then survive the final lap.' })
  }
  // Duel the carrier
  const carrier = game.players.find((x) => x.hasDiamond && x !== p && x.pos === p.pos)
  if (carrier) {
    const duel = await ask({ who: p, title: 'Diamond carrier here!', text: `Challenge ${carrier.name} to a duel for the diamond?`, options: [
      { label: '⚔️ Duel!', value: true }, { label: 'Not now', value: false }] })
    if (duel) await doDuel(p, carrier)
  }
}

async function doDuel(a, b) {
  const ra = await animatedRoll()
  await sleep(300)
  const rb = await animatedRoll()
  log(`Duel! ${a.name} rolls ${ra}, ${b.name} rolls ${rb}.`)
  if (ra > rb) {
    b.hasDiamond = false
    a.hasDiamond = true
    a.crossings = a.pos === startTile() ? 1 : 0
    b.crossings = 0
    await showModal({ icon: '⚔️', title: `${a.name} wins the duel!`, text: `${a.name} ${ra} vs ${b.name} ${rb}. The diamond changes hands!` })
  } else {
    await showModal({ icon: '🛡️', title: `${b.name} keeps the diamond`, text: `${a.name} ${ra} vs ${b.name} ${rb}. (A tie goes to the holder.)` })
  }
}

// ---------------- damage ----------------
async function loseHearts(p, n, source) {
  if (n <= 0) return
  p.hp -= n
  log(`${p.name} loses ${n} heart${n > 1 ? 's' : ''}${source ? ` (${source})` : ''}.`)
  // Xochitl — Blood Mark heals her
  const xo = byHero('xochitl')
  if (xo && xo !== p && xo.markTarget === p.heroId && xo.hp < maxHp(xo) && xo.hp > 0) {
    xo.hp++
    log('Blood Mark: Xochitl heals 1.')
  }
  if (p.hp <= 0) await fall(p)
}

async function fall(p) {
  const rebirth = p.hand.find((c) => def(c).effect === 'rebirth')
  if (rebirth) {
    const use = await ask({ who: p, title: `${p.name} is falling!`, text: 'Use Tide of Rebirth?', options: [
      { label: '🔱 Revive here', value: true, card: def(rebirth) }, { label: 'No', value: false }] })
    if (use) {
      toBottom(removeFrom(p.hand, rebirth))
      p.hp = maxHp(p)
      log(`Tide of Rebirth! ${p.name} revives on the spot.`)
      await drawCard(p, { show: false })
      await drawCard(p, { show: false })
      return
    }
  }
  p.fell = true
  if (p.hasDiamond) {
    p.hasDiamond = false
    p.crossings = 0
    game.diamond = p.pos
    log(`💎 The diamond drops on ${REALMS[realmOf(p.pos)].short} ${TILES[p.pos].label}!`)
  }
  const start = realmOf(p.pos) * RULES.tilesPerRealm
  p.pos = start
  p.hp = maxHp(p)
  p.stun = 1
  log(`${p.name} has fallen! Back to the start of the realm, skip a turn.`)
  await showModal({ icon: '💀', title: `${p.name} has fallen`, text: 'Back to the start of this realm with full hearts. Skip your next turn.' })
}

/** Ask the victim if they want to block a trap/disaster with a card. */
async function tryBlockTrap(p, effects) {
  const blockers = p.hand.filter((c) => ['shield', 'breaker'].includes(def(c).effect))
  if (!blockers.length) return false
  const choice = await ask({ who: p, title: `${p.name}: block it?`, text: describeEffects(effects), options: [
    ...blockers.map((c) => ({ label: `Use ${def(c).name}`, value: c, card: def(c) })),
    { label: 'Take it', value: null }] })
  if (!choice) return false
  toBottom(removeFrom(p.hand, choice))
  log(`${p.name} blocks it with ${def(choice).name}.`)
  return true
}

function describeEffects(e) {
  const parts = []
  if (e.damage) parts.push(`−${e.damage} heart`)
  if (e.back) parts.push(`pushed back ${e.back}`)
  if (e.stun) parts.push('skip next turn')
  if (e.discard) parts.push('lose 1 card')
  return parts.join(', ')
}

/** A trap or disaster hits hero p. */
async function hitByTrap(p, card) {
  const e = { ...card.trap }
  // Shai — cannot be trapped in Egypt, gambles elsewhere
  if (p.heroId === 'shai') {
    if (REALMS[realmOf(p.pos)].id === 'egypt') {
      log('Fate Walker: Shai cannot be trapped in Egypt.')
      await showModal({ icon: '🏜️', title: 'Fate Walker', text: `${card.name} has no power over Shai in Egypt.` })
      return
    }
    const fate = await animatedRoll()
    if (fate >= 4) {
      log(`Shai gambles: ${fate} — safe!`)
      await showModal({ icon: '🎲', title: 'The gamble pays', text: `Shai rolled ${fate}. ${card.name} misses him.` })
      return
    }
    log(`Shai gambles: ${fate} — the trap hits.`)
  }
  // Xochitl's mark: traps hit +1
  const xo = byHero('xochitl')
  if (xo && xo !== p && xo.markTarget === p.heroId && e.damage) e.damage += 1

  if (await tryBlockTrap(p, e)) return
  await showModal({ icon: card.icon, title: card.name, text: `${p.name}: ${describeEffects(e)}.` })
  if (e.back) pushBack(p, e.back)
  if (e.stun) p.stun += e.stun
  if (e.discard && p.hand.length) toBottom(p.hand.splice(Math.floor(Math.random() * p.hand.length), 1)[0])
  if (e.damage) await loseHearts(p, e.damage, card.name)
}

// ---------------- action phase: playing cards ----------------
/** Can the current player play this hand card right now? Returns '' or a reason. */
export function cannotPlay(p, inst) {
  const c = def(inst)
  if (game.phase !== 'action' || p !== cur()) return 'Not your action phase'
  if (c.reaction && c.effect !== 'breaker') return 'Reaction card — used automatically when needed'
  if ((c.effect === 'heal1' || c.effect === 'heal2') && p.hp >= maxHp(p)) return 'Hearts are full'
  if (c.type === 'trap' && game.traps[p.pos]) return 'A trap is already on this tile'
  if (c.type === 'disaster' && REALMS[realmOf(p.pos)].id !== c.realm) return `Play it while in ${REALMS.find((r) => r.id === c.realm).short}`
  if (c.effect === 'swap' && !others(p).some((o) => distance(o.pos, p.pos) <= 5 && o.pos !== p.pos)) return 'Nobody within 5 tiles'
  if (c.effect === 'blink') {
    const where = diamondPos()
    if (where === null) return 'No diamond on the map yet'
    if (realmOf(where) !== realmOf(p.pos)) return 'The diamond is not in your realm'
    if (p.hasDiamond) return 'You already have it'
  }
  return ''
}

function diamondPos() {
  if (game.diamond !== null) return game.diamond
  const h = game.players.find((x) => x.hasDiamond)
  return h ? h.pos : null
}

export async function playCard(inst) {
  const p = cur()
  if (cannotPlay(p, inst)) return
  game.phase = 'busy'
  const c = def(inst)
  removeFrom(p.hand, inst)

  switch (c.effect) {
    case 'heal1':
    case 'heal2': {
      const n = c.effect === 'heal1' ? 1 : 2
      p.hp = Math.min(maxHp(p), p.hp + n)
      log(`${p.name} uses ${c.name} and heals.`)
      toBottom(inst)
      break
    }
    case 'move2':
    case 'move3': {
      const n = c.effect === 'move2' ? 2 : 3
      log(`${p.name} uses ${c.name}: +${n}.`)
      toBottom(inst)
      await moveSteps(p, n)
      if (!game.winner) await resolveLanding(p)
      break
    }
    case 'breaker': {
      let removed = 0
      for (const [tile, t] of Object.entries(game.traps)) {
        if (t.owner !== p && distance(Number(tile), p.pos) <= 3) {
          toBottom(t.card)
          delete game.traps[tile]
          removed++
        }
      }
      log(`${p.name} uses Trap Breaker and removes ${removed} hidden trap${removed === 1 ? '' : 's'}.`)
      toBottom(inst)
      break
    }
    case 'swap': {
      const targets = others(p).filter((o) => distance(o.pos, p.pos) <= 5 && o.pos !== p.pos)
      const o = await ask({ who: p, title: 'Shadow Swap', text: 'Swap places with:', options: targets.map((t) => ({ label: t.name, value: t })) })
      ;[p.pos, o.pos] = [o.pos, p.pos]
      clampHp(p)
      clampHp(o)
      log(`${p.name} swaps places with ${o.name}!`)
      toBottom(inst)
      break
    }
    case 'draw2':
      toBottom(inst)
      log(`${p.name} uses Ancient Insight.`)
      await drawCard(p)
      await drawCard(p)
      break
    case 'king':
      p.kingUntil = game.round + 2
      p.kingUsedRound = 0
      log(`👑 ${p.name} is King for 2 rounds!`)
      toBottom(inst)
      await showModal({ icon: '👑', title: `King ${p.name}`, text: 'For 2 rounds you may force any hero to re-roll (once per round).' })
      break
    case 'gamble': {
      toBottom(inst)
      const v = await animatedRoll()
      log(`${p.name} plays Gambler's Fate and rolls ${v}.`)
      if (v === 1) {
        pushBack(p, 2)
        await showModal({ icon: '🎲', title: `Rolled ${v}`, text: '−1 heart and back 2.' })
        await loseHearts(p, 1, "Gambler's Fate")
      } else if (v <= 3) {
        await showModal({ icon: '🎲', title: `Rolled ${v}`, text: '−1 heart.' })
        await loseHearts(p, 1, "Gambler's Fate")
      } else if (v <= 5) {
        p.hp = Math.min(maxHp(p), p.hp + 1)
        await showModal({ icon: '🎲', title: `Rolled ${v}`, text: 'Heal 1.' })
      } else {
        p.hp = Math.min(maxHp(p), p.hp + 1)
        await showModal({ icon: '🎲', title: `Rolled ${v}!`, text: 'Forward 3 and heal 1.' })
        await moveSteps(p, 3)
        if (!game.winner) await resolveLanding(p)
      }
      break
    }
    case 'blink': {
      toBottom(inst)
      const where = diamondPos()
      p.pos = where
      clampHp(p)
      log(`☀️ ${p.name} blinks to the diamond!`)
      await resolveLanding(p)
      break
    }
    default:
      if (c.type === 'trap') {
        game.traps[p.pos] = { card: inst, owner: p }
        log(`${p.name} hides a trap on this tile…`)
      } else if (c.type === 'disaster') {
        log(`${p.name} unleashes ${c.name}!`)
        await showModal({ icon: c.icon, title: c.name, text: c.text })
        const victims = others(p).filter((o) => realmOf(o.pos) === realmOf(p.pos))
        for (const v of victims) {
          await hitByTrap(v, c)
          if (game.winner) break
        }
        toBottom(inst)
      }
  }
  if (p.fell) return endTurn()
  if (!game.winner) game.phase = 'action'
}

/** Put a hand card back on the deck bottom (to make room). */
export function discardCard(inst) {
  const p = cur()
  if (game.phase !== 'action') return
  toBottom(removeFrom(p.hand, inst))
  log(`${p.name} discards a card.`)
}

// ---------------- attacking ----------------
export function attackTargets(p, inst) {
  const c = def(inst)
  return others(p).filter((o) => distance(o.pos, p.pos) <= c.range)
}

export function cannotAttack(p, inst) {
  const c = def(inst)
  if (game.phase !== 'action' || p !== cur()) return 'Not your action phase'
  if (c.type !== 'weapon') return 'Armour stays in your slot for defence'
  if (p.attacked) return 'Only 1 attack per turn'
  if (!attackTargets(p, inst).length) return c.range ? `Nobody within ${c.range} tile${c.range > 1 ? 's' : ''}` : 'Nobody on your tile'
  return ''
}

export async function attack(inst) {
  const p = cur()
  if (cannotAttack(p, inst)) return
  game.phase = 'busy'
  const c = def(inst)
  const targets = attackTargets(p, inst)
  const target = targets.length === 1 ? targets[0] : await ask({ who: p, title: `${c.name}: choose a target`, options: targets.map((t) => ({ label: t.name, value: t })) })
  p.attacked = true
  removeFrom(p.weapons, inst)
  toBottom(inst)
  log(`${p.name} attacks ${target.name} with ${c.name}!`)
  game.attackFx = { from: p.heroId, to: target.heroId, icon: c.icon, id: uidCounter++ }

  // Defender reaction
  const blocks = [
    ...target.hand.filter((x) => def(x).effect === 'shield').map((x) => ({ inst: x, where: 'hand' })),
    ...target.weapons.filter((x) => def(x).type === 'armour').map((x) => ({ inst: x, where: 'slot' })),
  ]
  let damage = c.damage
  let reflected = false
  let blocked = false
  if (blocks.length) {
    const pick = await ask({ who: target, title: `${target.name}, you are attacked!`, text: `${p.name} attacks with ${c.name}: ${c.text}`, options: [
      ...blocks.map((b) => ({ label: `Use ${def(b.inst).name}`, value: b, card: def(b.inst) })),
      { label: 'Take the hit', value: null }] })
    if (pick) {
      removeFrom(pick.where === 'hand' ? target.hand : target.weapons, pick.inst)
      toBottom(pick.inst)
      const e = def(pick.inst).effect
      if (e === 'shield') blocked = true
      else if (e === 'armour') damage = Math.max(0, damage - 1)
      else if (e === 'mirror') reflected = true
      log(`${target.name} defends with ${def(pick.inst).name}!`)
    }
  }
  await sleep(500)
  game.attackFx = null

  if (blocked) {
    await showModal({ icon: '🛡️', title: 'Blocked!', text: `${target.name} blocks the attack.` })
  } else if (reflected) {
    await showModal({ icon: '🪞', title: 'Reflected!', text: `The attack bounces back to ${p.name}!` })
    await applyHit(target, p, c, c.damage)
  } else {
    await applyHit(p, target, c, damage)
  }
  // War Hammer cost
  if (c.effect === 'hammer') {
    p.stun += 1
    log(`${p.name} is exhausted after the War Hammer and skips next turn.`)
  }
  if (p.fell) return endTurn()
  if (!game.winner) game.phase = 'action'
}

async function applyHit(attacker, target, c, damage) {
  await showModal({ icon: c.icon, title: c.name, text: `${target.name} takes ${damage} damage${c.effect === 'spear' ? ' and is pushed back 2' : ''}${c.effect === 'dagger' ? ' and loses a card' : ''}.` })
  if (c.effect === 'spear') pushBack(target, 2)
  if (c.effect === 'dagger' && target.hand.length) {
    const stolen = target.hand.splice(Math.floor(Math.random() * target.hand.length), 1)[0]
    attacker.hand.push(stolen)
    log(`${attacker.name} steals a card from ${target.name}.`)
  }
  if (damage > 0) {
    // Xochitl lifesteal
    if (attacker.heroId === 'xochitl' && attacker.hp < maxHp(attacker)) {
      attacker.hp++
      log('Lifesteal: Xochitl heals 1.')
    }
    await loseHearts(target, damage, c.name)
  }
}

// ---------------- hero actions (Xochitl) ----------------
export function canMark(p) {
  return p.heroId === 'xochitl' && game.phase === 'action' && p === cur() && p.markLap !== p.laps
}
export function canRitual(p) {
  return p.heroId === 'xochitl' && game.phase === 'action' && p === cur() && !p.ritualUsed && p.hp > 1
}

export async function bloodMark() {
  const p = cur()
  if (!canMark(p)) return
  game.phase = 'busy'
  const t = await ask({ who: p, title: '🩸 Blood Mark', text: 'Mark a hero for this lap. Traps hit them +1, and you heal when they bleed.', options: [
    ...others(p).map((o) => ({ label: o.name, value: o })), { label: 'Cancel', value: null }] })
  if (t) {
    p.markTarget = t.heroId
    p.markLap = p.laps
    log(`🩸 Xochitl marks ${t.name}.`)
  }
  game.phase = 'action'
}

export async function bloodRitual() {
  const p = cur()
  if (!canRitual(p)) return
  game.phase = 'busy'
  const choice = await ask({ who: p, title: '🩸 Blood Ritual', text: 'Pay 1 heart for:', options: [
    { label: '💨 Move +3', value: 'move' }, { label: '📜 Draw 2 cards', value: 'draw' }, { label: 'Cancel', value: null }] })
  if (choice) {
    p.ritualUsed = true
    p.hp--
    log(`🩸 Xochitl pays 1 heart for the ritual.`)
    if (choice === 'move') {
      await moveSteps(p, 3)
      if (!game.winner) await resolveLanding(p)
    } else {
      await drawCard(p)
      await drawCard(p)
    }
  }
  if (p.fell) return endTurn()
  if (!game.winner) game.phase = 'action'
}

// ---------------- win ----------------
async function win(p) {
  game.winner = p
  log(`🏆 ${p.name} completes the final lap with the diamond!`)
  game.phase = 'busy'
  game.screen = 'over'
}
