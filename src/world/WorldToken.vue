<script setup>
// A hero pawn. When the hero's position changes it hops tile by tile;
// for long jumps (swap, blink, falling) it flies there in one arc.
import { onUnmounted, ref, watch } from 'vue'
import { BOARD_SIZE } from '../game/data.js'
import { TILE_POS } from './layout.js'

const props = defineProps({
  player: { type: Object, required: true },
  shift: { type: Object, default: () => ({ x: 0, y: 0 }) }, // when heroes share a tile
  active: Boolean,
  hit: Boolean,
})

const HOP_MS = 215
const FLY_MS = 750
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const spot = ref({ ...TILE_POS[props.player.pos], lift: 0 })
const queue = []
let move = null
let frame = 0

/** Which tiles to visit between two positions. */
function route(from, to) {
  const ahead = (to - from + BOARD_SIZE) % BOARD_SIZE
  const behind = BOARD_SIZE - ahead
  if (ahead <= 2) return Array.from({ length: ahead }, (_, i) => ({ tile: (from + i + 1) % BOARD_SIZE, ms: HOP_MS, high: 34 }))
  if (behind <= 3) return Array.from({ length: behind }, (_, i) => ({ tile: (from - i - 1 + BOARD_SIZE) % BOARD_SIZE, ms: HOP_MS, high: 12 }))
  return [{ tile: to, ms: FLY_MS, high: 190 }]
}

function tick(now) {
  if (!move) {
    const next = queue.shift()
    if (!next) {
      frame = 0
      return
    }
    move = { ...next, start: now, from: { x: spot.value.x, y: spot.value.y } }
  }
  const t = Math.min(1, (now - move.start) / move.ms)
  const to = TILE_POS[move.tile]
  spot.value = {
    x: move.from.x + (to.x - move.from.x) * t,
    y: move.from.y + (to.y - move.from.y) * t,
    lift: Math.sin(t * Math.PI) * move.high,
  }
  if (t === 1) move = null
  frame = requestAnimationFrame(tick)
}

watch(
  () => props.player.pos,
  (to, from) => {
    if (calm) {
      spot.value = { ...TILE_POS[to], lift: 0 }
      return
    }
    queue.push(...route(from, to))
    if (!frame) frame = requestAnimationFrame(tick)
  },
)
onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template>
  <div
    class="pawn"
    :class="{ active, carrier: player.hasDiamond, hit, stunned: player.stun }"
    :style="{ '--c': player.color, transform: `translate(${spot.x}px, ${spot.y}px)`, zIndex: Math.round(spot.y) + (active ? 12 : 0) }"
  >
    <div class="pawn-shift" :style="{ transform: `translate(${shift.x}px, ${shift.y}px)` }">
      <div class="pawn-shadow" :style="{ transform: `scale(${1 - Math.min(0.5, spot.lift / 200)})` }"></div>
      <div class="pawn-body" :style="{ transform: `translateY(${-spot.lift}px)` }">
        <div class="pawn-foot"></div>
        <div class="pawn-face" :style="{ backgroundImage: `url(${player.image})` }"></div>
        <span v-if="player.hasDiamond" class="pawn-tag">💎</span>
        <span v-else-if="player.stun" class="pawn-tag">💫</span>
        <span v-if="active" class="pawn-arrow"></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pawn { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; }
.pawn-shift { transition: transform 0.25s; }
.pawn-shadow { position: absolute; left: -28px; top: -10px; width: 64px; height: 25px; border-radius: 50%; background: radial-gradient(#000b, #0000 70%); }
.pawn-body { position: absolute; left: -35px; top: -86px; width: 70px; height: 90px; }
.pawn-foot {
  position: absolute; left: 15px; bottom: 0; width: 40px; height: 34px;
  background: linear-gradient(90deg, color-mix(in srgb, var(--c) 70%, #fff), var(--c) 40%, color-mix(in srgb, var(--c) 40%, #000));
  clip-path: polygon(32% 0, 68% 0, 78% 55%, 100% 78%, 92% 100%, 8% 100%, 0 78%, 22% 55%);
}
.pawn-face {
  position: absolute; left: 0; top: 0; width: 70px; height: 70px; border-radius: 50%;
  background-size: cover; background-position: center 20%;
  border: 4px solid var(--c); outline: 2px solid #2a1704;
  box-shadow: inset 0 0 0 2px #ffe7a8, inset 0 -8px 14px #0007, 0 5px 10px #000a;
}
.active .pawn-face { box-shadow: inset 0 0 0 2px #ffe7a8, 0 0 22px 6px var(--c); }
.carrier .pawn-face { box-shadow: inset 0 0 0 2px #ffe7a8, 0 0 26px 9px #7fe0ff; }
.stunned .pawn-face { filter: saturate(0.35); }
.pawn-tag { position: absolute; right: -10px; top: -10px; font-size: 27px; filter: drop-shadow(0 2px 3px #000); }
.pawn-arrow {
  position: absolute; left: 25px; top: -27px; border: 10px solid transparent; border-top: 14px solid #ffe08a; border-bottom: 0;
  filter: drop-shadow(0 2px 2px #000); animation: point 0.8s ease-in-out infinite alternate;
}
@keyframes point { to { transform: translateY(-9px); } }
.hit .pawn-face { animation: struck 0.1s 2 0.3s; }
@keyframes struck { 50% { transform: translateX(6px) scale(1.12); filter: brightness(2.2) saturate(0); } }
@media (prefers-reduced-motion: reduce) {
  .pawn-arrow, .hit .pawn-face { animation: none; }
}
</style>
