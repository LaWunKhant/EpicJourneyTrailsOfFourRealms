<script setup>
// The round world: realm slices crashing together, glowing cracks between them,
// floating rocks, the trail, and the starry void around it.
// Realm paintings: public/assets/realms/<realm-id>.jpg (square, see docs/ART_PROMPTS.md).
// Until a painting exists, the slice shows that realm's part of the old painted map.
import { reactive } from 'vue'
import { WORLD, DISC_R, CORE_R, SLICES, TRAIL_POINTS, wedgePath, seeded } from './layout.js'

// ---------- Option A: one painting of the WHOLE round board ----------
// Put it at public/assets/board.jpg (square, the round board filling the picture).
// BOARD_DISC = how much of the picture's width the round board covers (0.95 = 95%).
const BOARD_SRC = './assets/board.jpg'
const BOARD_DISC = 1.0
const board = reactive({ ok: false })
const boardImg = new Image()
boardImg.onload = () => (board.ok = true)
boardImg.src = BOARD_SRC
const boardSize = (DISC_R * 2) / BOARD_DISC

// ---------- Option B: one painting per realm slice ----------
// Which realm paintings exist?
const painted = reactive({})
for (const s of SLICES) {
  const img = new Image()
  img.onload = () => (painted[s.realm.id] = true)
  img.src = `./assets/realms/${s.realm.id}.jpg`
}

// Fallback: the matching quarter of the old painted map (only works for 4 realms)
const QUARTER = { aztec: [0, 0], egypt: [1, 0], atlantis: [1, 1], rome: [0, 1] }

/** Where to put a slice's picture: a square covering the slice. */
function artBox(s) {
  const q = QUARTER[s.realm.id]
  if (SLICES.length === 4 && q) {
    return { x: WORLD.cx - DISC_R + q[0] * DISC_R, y: WORLD.cy - DISC_R + q[1] * DISC_R, size: DISC_R, rotate: 0 }
  }
  const size = DISC_R * 1.15
  return { x: s.center.x - size / 2, y: s.center.y - size / 2, size, rotate: s.mid + 90 }
}

const trailPath = 'M' + TRAIL_POINTS.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L') + 'Z'

// Cracks: one per slice border, from the core to the rim, with a jagged lightning line
const rnd = seeded(31)
const cracks = SLICES.map((s) => {
  const a = (s.a0 * Math.PI) / 180
  const pts = []
  for (let r = CORE_R - 10; r <= DISC_R + 30; r += 22) {
    const side = (rnd() - 0.5) * 16
    pts.push(`${(WORLD.cx + Math.cos(a) * r - Math.sin(a) * side).toFixed(1)} ${(WORLD.cy + Math.sin(a) * r + Math.cos(a) * side).toFixed(1)}`)
  }
  return 'M' + pts.join('L')
})

// Floating rocks along the cracks and the rim (the worlds are breaking apart)
const rocks = []
for (const s of SLICES) {
  for (let k = 0; k < 7; k++) {
    const onRim = k > 3
    const deg = onRim ? s.a0 + rnd() * (s.a1 - s.a0) : s.a0 + (rnd() - 0.5) * 6
    const r = onRim ? DISC_R + 20 + rnd() * 50 : CORE_R + 60 + rnd() * (DISC_R - CORE_R - 80)
    const a = (deg * Math.PI) / 180
    const size = onRim ? 10 + rnd() * 22 : 6 + rnd() * 12
    const x = WORLD.cx + Math.cos(a) * r
    const y = WORLD.cy + Math.sin(a) * r
    const pts = Array.from({ length: 6 }, (_, j) => {
      const t = (j / 6) * Math.PI * 2
      const rr = size * (0.6 + rnd() * 0.5)
      return `${(x + Math.cos(t) * rr).toFixed(1)},${(y + Math.sin(t) * rr * 0.75).toFixed(1)}`
    }).join(' ')
    rocks.push({ pts, delay: (rnd() * 4).toFixed(2), color: s.realm.dark })
  }
}

// Stars in the void
const stars = Array.from({ length: 140 }, () => ({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, r: 0.6 + rnd() * 1.8, o: 0.3 + rnd() * 0.7, d: (rnd() * 5).toFixed(2) }))
</script>

<template>
  <svg class="w-layer round-world" :viewBox="`0 0 ${WORLD.w} ${WORLD.h}`" aria-hidden="true">
    <defs>
      <radialGradient id="voidGlow" cx="50%" cy="50%" r="60%">
        <stop offset="0" stop-color="#3a2a6a" />
        <stop offset=".45" stop-color="#140c2a" />
        <stop offset="1" stop-color="#05030a" />
      </radialGradient>
      <radialGradient id="sliceShade" :cx="WORLD.cx" :cy="WORLD.cy" :r="DISC_R" gradientUnits="userSpaceOnUse">
        <stop offset=".2" stop-color="#000" stop-opacity=".55" />
        <stop offset=".45" stop-color="#000" stop-opacity="0" />
        <stop offset=".85" stop-color="#000" stop-opacity=".05" />
        <stop offset="1" stop-color="#000" stop-opacity=".6" />
      </radialGradient>
      <clipPath v-for="s in SLICES" :id="`slice-${s.realm.id}`" :key="s.realm.id">
        <path :d="wedgePath(s.index, 9)" />
      </clipPath>
    </defs>

    <!-- the void -->
    <rect :width="WORLD.w" :height="WORLD.h" fill="url(#voidGlow)" />
    <circle v-for="(st, i) in stars" :key="i" class="star" :cx="st.x" :cy="st.y" :r="st.r" :opacity="st.o" :style="{ animationDelay: `${st.d}s` }" />
    <circle :cx="WORLD.cx" :cy="WORLD.cy" :r="DISC_R + 40" class="aura" />

    <!-- Option A: whole-board painting -->
    <template v-if="board.ok">
      <clipPath id="boardDisc"><circle :cx="WORLD.cx" :cy="WORLD.cy" :r="DISC_R" /></clipPath>
      <image
        :href="BOARD_SRC" clip-path="url(#boardDisc)"
        :x="WORLD.cx - boardSize / 2" :y="WORLD.cy - boardSize / 2" :width="boardSize" :height="boardSize"
      />
      <circle :cx="WORLD.cx" :cy="WORLD.cy" :r="DISC_R" class="board-rim" />
    </template>

    <!-- Option B: realm slices -->
    <g v-for="s in SLICES" v-else :key="s.realm.id" :clip-path="`url(#slice-${s.realm.id})`">
      <path :d="wedgePath(s.index, 0)" :fill="s.realm.dark" />
      <image
        v-if="painted[s.realm.id]"
        :href="`./assets/realms/${s.realm.id}.jpg`"
        :x="artBox(s).x" :y="artBox(s).y" :width="artBox(s).size" :height="artBox(s).size"
        :transform="artBox(s).rotate ? `rotate(${artBox(s).rotate} ${s.center.x} ${s.center.y})` : ''"
        preserveAspectRatio="xMidYMid slice"
      />
      <image
        v-else-if="QUARTER[s.realm.id] && SLICES.length === 4"
        :href="'./assets/map.jpg'"
        :x="WORLD.cx - DISC_R" :y="WORLD.cy - DISC_R" :width="DISC_R * 2" :height="DISC_R * 2"
        class="fallback-art"
      />
      <path :d="wedgePath(s.index, 0)" :fill="s.realm.color" opacity=".12" style="mix-blend-mode: overlay" />
      <path :d="wedgePath(s.index, 0)" fill="url(#sliceShade)" />
    </g>

    <!-- slice rims (broken golden edges) -->
    <template v-if="!board.ok">
      <path v-for="s in SLICES" :key="'rim' + s.realm.id" :d="wedgePath(s.index, 9)" class="rim" :style="{ '--rc': s.realm.color }" />
    </template>

    <!-- the trail -->
    <template v-if="!board.ok">
      <path :d="trailPath" class="road-shadow" />
      <path :d="trailPath" class="road" />
    </template>
    <path :d="trailPath" class="road-runes" />

    <!-- cracks where the worlds collide -->
    <g v-for="(c, i) in cracks" :key="'crack' + i" :class="{ soft: board.ok }">
      <path :d="c" class="crack-glow" />
      <path :d="c" class="crack" />
    </g>

    <!-- floating rocks -->
    <polygon v-for="(r, i) in rocks" :key="'rock' + i" :points="r.pts" class="rock" :fill="r.color" :style="{ animationDelay: `${r.delay}s` }" />

    <!-- core ring -->
    <circle :cx="WORLD.cx" :cy="WORLD.cy" :r="CORE_R" class="core-ring" />
  </svg>
</template>

<style scoped>
.round-world { pointer-events: none; }
.star { fill: #fff; animation: twinkle 3s ease-in-out infinite alternate; }
@keyframes twinkle { to { opacity: 0.15; } }
.aura { fill: none; stroke: #9a7bff; stroke-width: 60; opacity: 0.18; filter: blur(30px); }
.fallback-art { filter: blur(2px) brightness(0.8) saturate(1.15); }
.board-rim { fill: none; stroke: #e2a948; stroke-width: 6; filter: drop-shadow(0 0 14px #ffcf6a); }
.soft { opacity: 0.45; }
.rim { fill: none; stroke: #e2a948; stroke-width: 4; stroke-linejoin: round; filter: drop-shadow(0 0 6px var(--rc)); opacity: 0.9; }
.road-shadow { fill: none; stroke: #000; stroke-opacity: 0.55; stroke-width: 44; stroke-linejoin: round; }
.road { fill: none; stroke: #6b5232; stroke-width: 30; stroke-linejoin: round; stroke-opacity: 0.85; }
.road-runes { fill: none; stroke: #ffe7a6; stroke-opacity: 0.75; stroke-width: 3; stroke-dasharray: 2 18; stroke-linecap: round; animation: runes 3s linear infinite; }
@keyframes runes { to { stroke-dashoffset: -40; } }
.crack-glow { fill: none; stroke: #ffd27a; stroke-width: 22; opacity: 0.35; filter: blur(8px); animation: pulse 2.2s ease-in-out infinite alternate; }
.crack { fill: none; stroke: #fff3c4; stroke-width: 3; stroke-linejoin: bevel; filter: drop-shadow(0 0 6px #ffcf6a) drop-shadow(0 0 14px #ff9a3a); }
@keyframes pulse { to { opacity: 0.6; } }
.rock { stroke: #e2a948; stroke-width: 1.5; filter: drop-shadow(0 6px 6px #000c); animation: drift 4s ease-in-out infinite alternate; }
@keyframes drift { to { transform: translateY(-10px); } }
.core-ring { fill: none; stroke: #ffe7a6; stroke-width: 5; filter: drop-shadow(0 0 12px #7fe0ff); }
@media (prefers-reduced-motion: reduce) { .star, .road-runes, .crack-glow, .rock { animation: none; } }
</style>
