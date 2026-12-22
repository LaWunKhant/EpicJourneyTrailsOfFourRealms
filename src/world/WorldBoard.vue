<script setup>
// The world map board. It only SHOWS the game state (rules stay in store.js).
// Layers from back to front: round world (slices, cracks, trail), small lights, tiles, heroes.
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { REALMS, TILES } from '../game/data.js'
import { game, startTile, rollForStart, rollAndMove } from '../game/store.js'
import { TILE_POS, WORLD, SLICES, CORE_R } from './layout.js'
import RoundWorld from './RoundWorld.vue'
import AmbientFx from './AmbientFx.vue'
import WorldDice from './WorldDice.vue'
import WorldTile from './WorldTile.vue'
import WorldToken from './WorldToken.vue'


// Draw tiles from top to bottom so arches overlap correctly
const drawOrder = [...TILES].sort((a, b) => TILE_POS[a.index].y - TILE_POS[b.index].y)
const REALM_LABELS = SLICES.map((s) => s.label)
const coreStyle = (size) => ({ left: `${WORLD.cx - size / 2}px`, top: `${WORLD.cy - size / 2}px`, width: `${size}px`, height: `${size}px` })

const isStart = (i) => game.startRealm !== null && i === startTile()
const current = computed(() => game.players[game.current])

/** Heroes on the same tile stand side by side. */
function shiftOf(p) {
  const group = game.players.filter((o) => o.pos === p.pos)
  if (group.length === 1) return { x: 0, y: 0 }
  const i = group.indexOf(p)
  return { x: (i - (group.length - 1) / 2) * 46, y: i % 2 ? 10 : -4 }
}

// ---------- fit the world in the window + camera ----------
const view = ref(null)
const size = reactive({ w: 1600, h: 1000 })
const follow = ref(localStorage.getItem('ej-camera') !== 'off')
const focus = ref(null)
let focusTimer = 0

const camera = computed(() => {
  const fit = Math.min(size.w / WORLD.w, size.h / WORLD.h)
  const f = focus.value
  const s = f ? fit * 1.28 : fit
  // Centre on the focus point, but never look past the edge of the world
  const place = (screen, world, at) => {
    const full = world * s
    if (full <= screen) return (screen - full) / 2
    return Math.min(0, Math.max(screen - full, screen / 2 - at * s))
  }
  return `translate(${place(size.w, WORLD.w, f?.x ?? 0)}px, ${place(size.h, WORLD.h, f?.y ?? 0)}px) scale(${s})`
})

function toggleCamera() {
  follow.value = !follow.value
  focus.value = null
  localStorage.setItem('ej-camera', follow.value ? 'on' : 'off')
}

watch(
  () => game.players.map((p) => p.pos),
  (now, before) => {
    if (!follow.value || game.phase === 'start' || now.length !== before.length) return
    const i = now.findIndex((pos, k) => pos !== before[k])
    if (i < 0) return
    focus.value = TILE_POS[now[i]]
    clearTimeout(focusTimer)
    focusTimer = setTimeout(() => (focus.value = null), 1000)
  },
)

let observer
onMounted(() => {
  observer = new ResizeObserver(([e]) => {
    size.w = e.contentRect.width
    size.h = e.contentRect.height
  })
  observer.observe(view.value)
})
onUnmounted(() => {
  observer.disconnect()
  clearTimeout(focusTimer)
})

// ---------- the die in the middle is also a button ----------
const canRoll = computed(() => ['start', 'roll'].includes(game.phase))
function roll() {
  if (game.phase === 'start') rollForStart()
  else rollAndMove()
}

// ---------- floating hearts when somebody is hurt or healed ----------
const floats = ref([])
let floatId = 0
watch(
  () => game.players.map((p) => p.hp),
  (now, before) => {
    if (now.length !== before.length) return
    now.forEach((hp, i) => {
      const diff = hp - before[i]
      if (!diff || before[i] <= 0) return
      const id = floatId++
      floats.value.push({ id, text: `${diff > 0 ? '+' : '−'}${Math.abs(diff)} ❤`, good: diff > 0, ...TILE_POS[game.players[i].pos] })
      setTimeout(() => (floats.value = floats.value.filter((f) => f.id !== id)), 1600)
    })
  },
  { flush: 'sync' },
)

// ---------- weapon flies from attacker to target ----------
const shot = computed(() => {
  const fx = game.attackFx
  if (!fx) return null
  const at = (id) => TILE_POS[game.players.find((p) => p.heroId === id).pos]
  const a = at(fx.from)
  const b = at(fx.to)
  return { id: fx.id, icon: fx.icon, style: { '--ax': `${a.x}px`, '--ay': `${a.y - 50}px`, '--bx': `${b.x}px`, '--by': `${b.y - 50}px` } }
})

// ---------- tile details ----------
const hover = ref(null)
const tip = computed(() => {
  if (hover.value === null) return null
  const t = TILES[hover.value]
  const p = TILE_POS[t.index]
  const lines = []
  if (isStart(t.index)) lines.push('🏁 Start and finish of every lap')
  else if (t.gate) lines.push('⛩️ Gate to this realm')
  if (game.diamond === t.index) lines.push('💎 The diamond lies here')
  if (game.traps[t.index]) lines.push('❓ A hidden trap')
  const heroes = game.players.filter((h) => h.pos === t.index).map((h) => h.name)
  if (heroes.length && game.startRealm !== null) lines.push(`👥 ${heroes.join(', ')}`)
  const x = Math.min(WORLD.w - 190, Math.max(190, p.x)) // keep it on the map
  return { x, y: p.y, below: p.y < 260, realm: REALMS[t.realmIndex], label: t.label, lines }
})
</script>

<template>
  <div ref="view" class="world-view">
    <div class="world" :style="{ transform: camera, width: `${WORLD.w}px`, height: `${WORLD.h}px` }">
      <RoundWorld />
      <AmbientFx />

      <div class="vortex" :style="coreStyle(CORE_R * 2.3)"></div>
      <img class="hub" :src="'./assets/emblem.png'" alt="" :style="coreStyle(CORE_R * 1.85)" />

      <svg class="w-layer" :viewBox="`0 0 ${WORLD.w} ${WORLD.h}`" role="img" aria-label="World map with 40 tiles">
        <defs>
          <linearGradient id="tileGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fff0bd" />
            <stop offset=".5" stop-color="#d79b3a" />
            <stop offset="1" stop-color="#7a4c14" />
          </linearGradient>
          <linearGradient id="tileRim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#fff3c8" />
            <stop offset=".35" stop-color="#e2a948" />
            <stop offset=".6" stop-color="#8a5517" />
            <stop offset="1" stop-color="#f0c66e" />
          </linearGradient>
          <radialGradient id="tileStone" cx=".45" cy=".35" r=".75">
            <stop offset="0" stop-color="#4a3d33" />
            <stop offset=".6" stop-color="#241a13" />
            <stop offset="1" stop-color="#0d0805" />
          </radialGradient>
          <radialGradient id="moonFace" cx=".38" cy=".32" r=".8">
            <stop offset="0" stop-color="#fffdf2" />
            <stop offset=".45" stop-color="#ece3c8" />
            <stop offset="1" stop-color="#a99d80" />
          </radialGradient>
          <radialGradient id="moonShade" cx=".62" cy=".7" r=".7">
            <stop offset=".55" stop-color="#000" stop-opacity="0" />
            <stop offset="1" stop-color="#000" stop-opacity=".45" />
          </radialGradient>
          <radialGradient id="tileGlow" cx=".5" cy=".5" r=".5">
            <stop offset="0" stop-color="#fff" stop-opacity=".55" />
            <stop offset="1" stop-color="#fff" stop-opacity="0" />
          </radialGradient>
        </defs>
        <text v-for="(l, i) in REALM_LABELS" :key="i" :x="l.x" :y="l.y" class="realm-name" :fill="REALMS[i].color">{{ REALMS[i].name }}</text>
        <WorldTile
          v-for="t in drawOrder"
          :key="t.index"
          :tile="t"
          :start="isStart(t.index)"
          :trap="!!game.traps[t.index]"
          :here="game.startRealm !== null && current?.pos === t.index"
          @mouseenter="hover = t.index"
          @mouseleave="hover = null"
        />
      </svg>

      <div v-if="game.diamond !== null" class="gem" :style="{ left: `${TILE_POS[game.diamond].x}px`, top: `${TILE_POS[game.diamond].y}px` }">
        <div class="gem-beam"></div>
        <svg viewBox="0 0 60 56">
          <path d="M14 2H46L58 20L30 54L2 20Z" fill="#48cdf5" />
          <path d="M14 2L20 20H2Z" fill="#d8f9ff" />
          <path d="M46 2L40 20H58Z" fill="#7fe3ff" />
          <path d="M14 2H46L40 20H20Z" fill="#a8f0ff" />
          <path d="M20 20H40L30 54Z" fill="#2fb2e6" />
          <path d="M2 20H20L30 54Z" fill="#7fe3ff" />
          <path d="M40 20H58L30 54Z" fill="#1583bd" />
        </svg>
      </div>

      <template v-if="game.startRealm !== null">
        <WorldToken
          v-for="p in game.players"
          :key="p.heroId"
          :player="p"
          :shift="shiftOf(p)"
          :active="p === current"
          :hit="game.attackFx?.to === p.heroId"
        />
      </template>

      <button class="dice-spot" :style="coreStyle(160)" :disabled="!canRoll" :aria-label="canRoll ? 'Roll the die' : `Die shows ${game.dice || 'nothing yet'}`" @click="roll">
        <WorldDice />
        <span v-if="canRoll" class="dice-call">{{ game.phase === 'start' ? 'Roll to start' : `${current.name}, roll!` }}</span>
      </button>

      <div v-if="shot" :key="shot.id" class="shot" :style="shot.style">{{ shot.icon }}</div>
      <div v-for="f in floats" :key="f.id" class="float" :class="{ good: f.good }" :style="{ left: `${f.x}px`, top: `${f.y - 90}px` }">{{ f.text }}</div>

      <div v-if="tip" class="tile-tip" :class="{ below: tip.below }" :style="{ left: `${tip.x}px`, top: `${tip.y}px`, '--c': tip.realm.color }">
        <b>{{ tip.realm.icon }} {{ tip.realm.name }} · {{ tip.label }}</b>
        <div v-for="line in tip.lines" :key="line">{{ line }}</div>
      </div>
    </div>

    <button class="cam-btn" :aria-pressed="follow" @click="toggleCamera">🎥 Camera {{ follow ? 'follows' : 'still' }}</button>
  </div>
</template>

<style scoped>
.world-view { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 18px; user-select: none; }
.world { position: absolute; left: 0; top: 0; transform-origin: 0 0; transition: transform 0.7s cubic-bezier(0.3, 0.7, 0.3, 1); }
.world :deep(.w-layer) { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; }
.world :deep(canvas.w-layer), .vortex, .hub { pointer-events: none; }

.vortex {
  position: absolute; border-radius: 50%;
  background: repeating-conic-gradient(from 0deg, #b8f6ff66 0deg, #1a86b000 26deg, #062a4455 50deg, #b8f6ff66 72deg);
  -webkit-mask: radial-gradient(#000 52%, #0000 70%); mask: radial-gradient(#000 52%, #0000 70%);
  animation: swirl 14s linear infinite;
}
@keyframes swirl { to { transform: rotate(-360deg); } }
.hub { position: absolute; filter: drop-shadow(0 14px 18px #000b); }

.realm-name {
  font: 900 34px 'Cinzel', Georgia, serif; letter-spacing: 3px; text-anchor: middle;
  paint-order: stroke; stroke: #1a0e05; stroke-width: 7px; stroke-linejoin: round;
}

.dice-spot { position: absolute; display: grid; place-items: center; background: none; border: 0; z-index: 1100; }
.dice-spot:disabled { opacity: 1; cursor: default; }
.dice-spot:not(:disabled):hover { transform: scale(1.07); }
.dice-spot:focus-visible { outline: 4px solid #fff3c4; border-radius: 50%; }
.dice-call {
  position: absolute; top: 148px; white-space: nowrap; padding: 7px 20px; border-radius: 99px;
  font: 700 21px 'Cinzel', Georgia, serif; color: #2a1704; background: linear-gradient(#ffe9ae, #e9b44c);
  border: 2px solid #6b4210; box-shadow: 0 5px 14px #000a; animation: call 0.9s ease-in-out infinite alternate;
}
@keyframes call { to { transform: translateY(-5px); } }

.gem { position: absolute; z-index: 1050; width: 0; height: 0; pointer-events: none; }
.gem svg { position: absolute; left: -28px; top: -74px; width: 56px; filter: drop-shadow(0 0 12px #7fe0ff); animation: bob 1.3s ease-in-out infinite alternate; }
.gem-beam { position: absolute; left: -34px; top: -330px; width: 68px; height: 330px; background: linear-gradient(#7fe0ff00, #aef1ffaa); clip-path: polygon(32% 0, 68% 0, 100% 100%, 0 100%); }
@keyframes bob { to { transform: translateY(-13px); } }

.shot {
  position: absolute; left: -50px; top: -50px; width: 100px; font-size: 80px; line-height: 100px; text-align: center;
  z-index: 1200; pointer-events: none; filter: drop-shadow(0 0 16px #ff7a3a); animation: shoot 0.5s ease-in forwards;
}
@keyframes shoot {
  0% { transform: translate(var(--ax), var(--ay)) scale(0.4) rotate(-90deg); opacity: 0; }
  20% { transform: translate(var(--ax), calc(var(--ay) - 40px)) scale(1.1) rotate(-40deg); opacity: 1; }
  65% { transform: translate(var(--bx), var(--by)) scale(1) rotate(320deg); opacity: 1; }
  100% { transform: translate(var(--bx), var(--by)) scale(2) rotate(330deg); opacity: 0; }
}
.float {
  position: absolute; z-index: 1200; pointer-events: none; font: 900 40px 'Lato', sans-serif; white-space: nowrap;
  color: #ff6a5d; text-shadow: 0 0 4px #000, 0 3px 6px #000, 0 0 2px #000; animation: rise 1.6s ease-out forwards;
}
.float.good { color: #7dff9a; }
@keyframes rise {
  0% { transform: translate(-50%, 20px) scale(0.5); }
  20% { transform: translate(-50%, 0) scale(1.2); opacity: 1; }
  100% { transform: translate(-50%, -80px); opacity: 0; }
}

.tile-tip {
  position: absolute; z-index: 1300; transform: translate(-50%, calc(-100% - 100px)); min-width: 210px; padding: 12px 18px;
  font-size: 21px; line-height: 1.45; text-align: center; white-space: nowrap; color: #f3e6cf;
  background: #1b120bf2; border: 2px solid var(--c); border-radius: 12px; box-shadow: 0 8px 22px #000b; pointer-events: none;
}
.tile-tip.below { transform: translate(-50%, 58px); }
.tile-tip b { color: var(--c); }

.cam-btn { position: absolute; right: 10px; bottom: 10px; padding: 5px 11px; font-size: 0.75rem; color: #f3e6cf; background: #1b120bd9; border: 1px solid #e9b44c66; border-radius: 99px; }
.cam-btn:hover { border-color: #e9b44c; }
@media (prefers-reduced-motion: reduce) {
  .world { transition: none; }
  .vortex, .gem svg, .dice-call { animation: none; }
}
</style>
