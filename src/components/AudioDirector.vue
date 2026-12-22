<script setup>
// Chooses the music for each moment of the game and plays sound effects when
// things happen. It only WATCHES the game state — no game rules here.
// Also shows the small sound button (bottom left).
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { TILES } from '../game/data.js'
import { game } from '../game/store.js'
import { audio, playMusic, playSfx, unlockAudio, saveAudioSettings } from '../game/audio.js'

// ---------- which music? ----------
const musicName = computed(() => {
  if (game.screen === 'setup') return 'title'
  if (game.screen === 'over') return 'victory'
  if (game.players.some((p) => p.hasDiamond && p.crossings >= 1)) return 'finallap'
  const p = game.players[game.current]
  if (!p || game.phase === 'start' || !audio.realmMusic) return 'board'
  return TILES[p.pos].realm // aztec / egypt / atlantis / rome
})
watch(musicName, (name) => playMusic(name), { immediate: true })
watch(() => audio.realmMusic, () => playMusic(musicName.value))

// ---------- sound effects ----------
const WEAPON = { '🗡️': 'dagger', '🏹': 'bow', '⚔️': 'spear', '🔨': 'hammer' }
const DISASTER = { '🌪️': 'sandstorm', '🌊': 'tsunami', '🌋': 'volcano', '🏟️': 'collapse' }
const TRAPS = ['📌', '🎯', '🕸️', '🪨', '🕳️']

watch(() => game.rolling, (r) => r && playSfx('dice'))
watch(() => game.current, () => game.screen === 'game' && game.phase !== 'start' && playSfx('turn'))
watch(
  () => game.players.map((p) => p.pos),
  (now, before) => {
    if (!before || now.length !== before.length) return
    now.forEach((pos, i) => {
      if (pos === before[i]) return
      playSfx(TILES[pos].gate ? 'gate' : 'step')
    })
  },
)
watch(
  () => game.players.map((p) => p.hp),
  (now, before) => {
    if (!before || now.length !== before.length) return
    now.forEach((hp, i) => {
      if (hp < before[i]) playSfx('hit')
      else if (hp > before[i] && before[i] > 0) playSfx('heal')
    })
  },
)
watch(
  () => game.players.map((p) => p.hand.length + p.weapons.length),
  (now, before) => {
    if (!before || now.length !== before.length) return
    if (now.some((n, i) => n > before[i])) playSfx('draw')
  },
)
watch(() => Object.keys(game.traps).length, (n, before) => n > before && playSfx('hide'))
watch(() => game.diamond, (d, before) => d !== null && before === null && !game.players.some((p) => p.hasDiamond) && playSfx('diamond'))
watch(() => game.players.find((p) => p.hasDiamond)?.heroId, (id) => id && playSfx('pickup'))
watch(() => game.attackFx, (fx) => fx && playSfx(WEAPON[fx.icon] || 'hit'))
watch(
  () => game.modal,
  (m) => {
    if (!m) return
    if (DISASTER[m.icon]) playSfx(DISASTER[m.icon])
    else if (TRAPS.includes(m.icon)) playSfx('trap')
    else if (m.icon === '💀') playSfx('fall')
    else if (m.icon === '🛡️' || m.icon === '🪞') playSfx('block')
    else if (m.icon === '⚔️' && /duel/i.test(m.title)) playSfx('duel')
  },
)
watch(() => game.screen, (s) => s === 'over' && playSfx('win'))

// ---------- first click unlocks sound (browser rule) + button clicks ----------
function onFirstInput() {
  unlockAudio()
}
function onClick(e) {
  if (e.target.closest('button')) playSfx('click')
}
onMounted(() => {
  window.addEventListener('pointerdown', onFirstInput, { once: true })
  window.addEventListener('keydown', onFirstInput, { once: true })
  window.addEventListener('click', onClick)
})
onUnmounted(() => window.removeEventListener('click', onClick))

// ---------- sound panel ----------
const open = ref(false)
function toggleMute() {
  audio.muted = !audio.muted
  saveAudioSettings()
}
</script>

<template>
  <div class="sound-ui">
    <button class="sound-btn" :aria-label="audio.muted ? 'Sound off' : 'Sound on'" @click="open = !open">
      {{ audio.muted ? '🔇' : '🔊' }}
    </button>
    <div v-if="open" class="sound-panel">
      <div class="sp-title">Sound</div>
      <label>Music <input v-model.number="audio.musicVolume" type="range" min="0" max="1" step="0.05" @input="saveAudioSettings" /></label>
      <label>Effects <input v-model.number="audio.sfxVolume" type="range" min="0" max="1" step="0.05" @input="saveAudioSettings" /></label>
      <label class="row"><input v-model="audio.realmMusic" type="checkbox" @change="saveAudioSettings" /> Realm music</label>
      <button class="btn-dark" @click="toggleMute">{{ audio.muted ? 'Unmute' : 'Mute all' }}</button>
      <div class="sp-now" v-if="audio.playing">♪ {{ audio.playing }}</div>
    </div>
  </div>
</template>

<style scoped>
.sound-ui { position: fixed; left: 14px; bottom: 14px; z-index: 40; }
.sound-btn {
  width: 44px; height: 44px; border-radius: 50%; font-size: 20px;
  background: #1b120bf2; border: 1px solid #e9b44c88; color: #fff;
  box-shadow: 0 4px 12px #000a;
}
.sound-btn:hover { border-color: #e9b44c; }
.sound-panel {
  position: absolute; bottom: 54px; left: 0; width: 220px; padding: 12px 14px;
  background: #1b120bf5; border: 1px solid #e9b44c88; border-radius: 12px; box-shadow: 0 8px 22px #000b;
  display: flex; flex-direction: column; gap: 8px; font-size: 0.85rem; color: #f3e6cf;
}
.sp-title { font-family: 'Cinzel', serif; font-weight: 700; color: #ffd98a; }
.sound-panel label { display: flex; flex-direction: column; gap: 2px; }
.sound-panel label.row { flex-direction: row; align-items: center; gap: 6px; }
.sound-panel .btn-dark { padding: 6px 10px; }
.sp-now { font-size: 0.75rem; color: #b9a37f; }
</style>
