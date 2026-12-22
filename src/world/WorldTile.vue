<script setup>
// One tile on the trail: a glowing round "moonstone" with a thin gold rim and a halo in
// the realm colour. Gates (first tile of a realm) are bigger and carry a realm crystal.
import { REALMS } from '../game/data.js'
import { TILE_POS, WORLD } from './layout.js'

const props = defineProps({
  tile: { type: Object, required: true },
  start: Boolean,
  trap: Boolean,
  here: Boolean, // the current hero stands here
})
const pos = TILE_POS[props.tile.index]
const realm = REALMS[props.tile.realmIndex]
// the gate crystal floats on the outer side of the tile (away from the core)
const out = Math.atan2(pos.y - WORLD.cy, pos.x - WORLD.cx)
const crystal = { x: (Math.cos(out) * 58).toFixed(1), y: (Math.sin(out) * 58).toFixed(1) }
// small "craters" so every moon looks a little different
const seed = props.tile.index * 37
const craters = [0, 1, 2].map((k) => {
  const a = ((seed + k * 131) % 360) * (Math.PI / 180)
  const r = 12 + ((seed + k * 17) % 13)
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, s: 3 + ((seed + k * 7) % 4) }
})
</script>

<template>
  <g
    class="w-tile"
    :class="{ gate: tile.gate, here }"
    :transform="`translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) scale(${tile.gate ? 1.12 : 0.9})`"
    :style="{ '--rc': realm.color, '--rd': realm.dark }"
  >
    <!-- halo -->
    <circle r="46" class="halo" />
    <!-- shadow -->
    <circle cx="3" cy="7" r="40" fill="#000" opacity=".55" />
    <!-- gold rim -->
    <circle r="40" fill="url(#tileRim)" />
    <circle r="36" fill="#1a0f05" />
    <!-- moon face -->
    <circle r="34" fill="url(#moonFace)" />
    <circle r="34" class="tint" />
    <circle v-for="(c, i) in craters" :key="i" :cx="c.x" :cy="c.y" :r="c.s" class="crater" />
    <circle r="34" fill="url(#moonShade)" />
    <circle v-if="here" r="45" class="ring" />

    <!-- gate crystal -->
    <g v-if="tile.gate" :transform="`translate(${crystal.x} ${crystal.y})`">
      <g class="crystal">
        <path d="M0 -15 L9 0 L0 15 L-9 0 Z" :fill="realm.color" stroke="#fff6d8" stroke-width="1.5" />
        <path d="M0 -15 L4 0 L0 15 Z" fill="#fff" opacity=".5" />
      </g>
    </g>

    <text y="9" class="num">{{ tile.label }}</text>

    <g v-if="trap" transform="translate(27 22)" class="trap">
      <circle r="14" fill="#1d0833" stroke="#c98bff" stroke-width="2.5" />
      <text y="6" font-size="18" font-weight="900" fill="#ecd2ff" text-anchor="middle">?</text>
    </g>
    <g v-if="start" transform="translate(0 46)">
      <path d="M-44 -11 H44 L36 1 L44 13 H-44 L-36 1 Z" fill="#2a1806" stroke="url(#tileRim)" stroke-width="2.5" />
      <text y="7" class="start-text">START</text>
    </g>
  </g>
</template>

<style scoped>
.w-tile { cursor: help; }
.halo { fill: var(--rc); opacity: 0.28; filter: blur(7px); }
.gate .halo { opacity: 0.5; }
.tint { fill: var(--rc); opacity: 0.22; mix-blend-mode: multiply; transition: opacity 0.2s; }
.w-tile:hover .tint { opacity: 0.45; }
.w-tile:hover .halo { opacity: 0.6; }
.crater { fill: #8a8370; opacity: 0.28; }
.ring { fill: none; stroke: #fff6cf; stroke-width: 3.5; filter: drop-shadow(0 0 8px #ffd98a); animation: ring 1.2s ease-in-out infinite alternate; }
@keyframes ring { to { stroke-opacity: 0.35; } }
.num {
  font: 900 26px 'Cinzel', Georgia, serif; fill: #2a1806; text-anchor: middle;
  paint-order: stroke; stroke: #fff8e6; stroke-width: 3px; stroke-linejoin: round;
}
.crystal { filter: drop-shadow(0 0 10px var(--rc)); animation: float 2.4s ease-in-out infinite alternate; }
@keyframes float { to { transform: translateY(-7px); } }
.trap { filter: drop-shadow(0 0 6px #b06cff); }
.start-text { font: 900 14px 'Cinzel', Georgia, serif; fill: #ffd98a; text-anchor: middle; letter-spacing: 2px; }
@media (prefers-reduced-motion: reduce) { .ring, .crystal { animation: none; } }
</style>
