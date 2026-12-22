// ============================================================
//  EPIC JOURNEY — music and sound effects
//  Put files in public/assets/audio/ (see the README there).
//  Missing files are simply skipped, so you can add them one by one.
// ============================================================
import { reactive } from 'vue'

const BASE = './assets/audio/'

/** Music tracks: name -> file. Add new ones here. */
export const MUSIC = {
  title: 'music-title.mp3', // start screen (Crown of Realms)
  board: 'music-board.mp3', // general background during the game
  aztec: 'music-aztec.mp3',
  egypt: 'music-egypt.mp3',
  atlantis: 'music-atlantis.mp3',
  rome: 'music-rome.mp3',
  finallap: 'music-finallap.mp3', // someone is on the final lap with the diamond
  victory: 'music-victory.mp3',
}

/** Sound effects: name -> file. */
export const SFX = {
  click: 'sfx-click.mp3',
  turn: 'sfx-turn.mp3',
  dice: 'sfx-dice.mp3',
  step: 'sfx-step.mp3',
  gate: 'sfx-gate.mp3',
  draw: 'sfx-card-draw.mp3',
  play: 'sfx-card-play.mp3',
  hide: 'sfx-trap-hide.mp3',
  trap: 'sfx-trap.mp3',
  hit: 'sfx-hit.mp3',
  heal: 'sfx-heal.mp3',
  block: 'sfx-block.mp3',
  dagger: 'sfx-dagger.mp3',
  bow: 'sfx-bow.mp3',
  spear: 'sfx-spear.mp3',
  hammer: 'sfx-hammer.mp3',
  sandstorm: 'sfx-sandstorm.mp3',
  tsunami: 'sfx-tsunami.mp3',
  volcano: 'sfx-volcano.mp3',
  collapse: 'sfx-collapse.mp3',
  diamond: 'sfx-diamond.mp3',
  pickup: 'sfx-diamond-pickup.mp3',
  duel: 'sfx-duel.mp3',
  fall: 'sfx-fall.mp3',
  win: 'sfx-win.mp3',
}

// Fallbacks: if a realm song is missing, play the board song, then the title song.
const MUSIC_FALLBACK = { aztec: 'board', egypt: 'board', atlantis: 'board', rome: 'board', finallap: 'board', board: 'title' }

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem('ej-audio')) || {}
  } catch {
    return {}
  }
}

export const audio = reactive({
  musicVolume: 0.5,
  sfxVolume: 0.8,
  muted: false,
  realmMusic: true, // change music when the hero is in another realm
  unlocked: false, // browsers only allow sound after the first click
  playing: null, // name of the current music track
  ...loadSettings(),
})

export function saveAudioSettings() {
  try {
    const { musicVolume, sfxVolume, muted, realmMusic } = audio
    localStorage.setItem('ej-audio', JSON.stringify({ musicVolume, sfxVolume, muted, realmMusic }))
  } catch {
    /* storage not available — settings just won't be remembered */
  }
  if (current) current.el.volume = audio.muted ? 0 : audio.musicVolume
}

// ---------- music ----------
const missing = new Set()
const players = {} // name -> { el }
let current = null // { name, el }
let wanted = null

function musicEl(name) {
  if (!players[name]) {
    const el = new Audio(BASE + MUSIC[name])
    el.loop = name !== 'victory'
    el.preload = 'auto'
    el.addEventListener('error', () => {
      missing.add(name)
      if (wanted === name) playMusic(name) // try the fallback
    })
    players[name] = { el }
  }
  return players[name].el
}

function fade(el, to, ms, done) {
  const from = el.volume
  const start = performance.now()
  const step = (now) => {
    const t = Math.min(1, (now - start) / ms)
    el.volume = from + (to - from) * t
    if (t < 1) requestAnimationFrame(step)
    else if (done) done()
  }
  requestAnimationFrame(step)
}

/** Switch to a music track (with a soft crossfade). Unknown/missing tracks fall back. */
export function playMusic(name) {
  while (name && missing.has(name)) name = MUSIC_FALLBACK[name]
  wanted = name
  if (!name || !MUSIC[name]) return
  if (current?.name === name) return
  audio.playing = name
  if (!audio.unlocked) return // starts after the first click

  const el = musicEl(name)
  const old = current
  current = { name, el }
  el.volume = 0
  if (name === 'victory') el.currentTime = 0
  el.play().catch(() => {})
  fade(el, audio.muted ? 0 : audio.musicVolume, 1200)
  if (old) fade(old.el, 0, 1200, () => old.el.pause())
}

/** Call once on the first click/key press (browser autoplay rules). */
export function unlockAudio() {
  if (audio.unlocked) return
  audio.unlocked = true
  const name = wanted
  wanted = null
  current = null
  if (name) playMusic(name)
}

// ---------- sound effects ----------
const sfxCache = {}
export function playSfx(name) {
  if (!audio.unlocked || audio.muted || !SFX[name] || missing.has('sfx:' + name)) return
  if (!sfxCache[name]) {
    const el = new Audio(BASE + SFX[name])
    el.addEventListener('error', () => missing.add('sfx:' + name))
    sfxCache[name] = el
  }
  // clone so the same sound can overlap (e.g. fast steps)
  const el = sfxCache[name].cloneNode()
  el.volume = audio.sfxVolume
  el.play().catch(() => {})
}
