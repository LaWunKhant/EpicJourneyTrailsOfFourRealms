<script setup>
// One stone on the trail (SVG). Gates also get a glowing arch.
import { REALMS } from '../game/data.js'
import { TILE_POS } from './layout.js'

const props = defineProps({
  tile: { type: Object, required: true },
  start: Boolean,
  trap: Boolean,
  here: Boolean, // the current hero stands here
})
const pos = TILE_POS[props.tile.index]
const realm = REALMS[props.tile.realmIndex]
</script>

<template>
  <g
    class="w-tile"
    :transform="`translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) scale(${tile.gate ? 1.12 : 1})`"
    :style="{ '--rc': realm.color, '--rd': realm.dark }"
  >
    <g v-if="tile.gate">
      <path d="M-36 0 V-42 A36 36 0 0 1 36 -42 V0 Z" :fill="realm.color" opacity=".26" />
      <path d="M-42 2 V-42 A42 42 0 0 1 42 -42 V2" fill="none" stroke="#3a2208" stroke-width="15" />
      <path d="M-42 2 V-42 A42 42 0 0 1 42 -42 V2" fill="none" stroke="#e3ae4d" stroke-width="10" />
      <path d="M-44 0 V-42 A44 44 0 0 1 44 -42 V0" fill="none" stroke="#fff0bd" stroke-width="2.4" />
    </g>
    <ellipse cx="5" cy="15" rx="50" ry="38" fill="#000" opacity=".4" />
    <ellipse cy="10" rx="46" ry="36" fill="#23170d" />
    <ellipse cy="7" rx="46" ry="36" class="side" />
    <ellipse rx="46" ry="36" fill="url(#tileGold)" />
    <ellipse rx="40" ry="30.5" class="face" />
    <ellipse cy="-9" rx="31" ry="16" fill="#fff" opacity=".13" />
    <ellipse v-if="here" rx="46" ry="36" class="ring" />
    <text y="10" class="num">{{ tile.label }}</text>
    <g v-if="trap" transform="translate(30 20)">
      <circle r="15" fill="#2a0d45" stroke="#c98bff" stroke-width="2.5" />
      <text y="7" font-size="20" font-weight="900" fill="#ecd2ff" text-anchor="middle">?</text>
    </g>
    <g v-if="start" transform="translate(0 36)">
      <path d="M-40 -10 H40 L33 2 L40 14 H-40 L-33 2 Z" fill="#fff4d2" stroke="#8a5a1c" stroke-width="2" />
      <text y="8" class="start-text">START</text>
    </g>
  </g>
</template>

<style scoped>
.w-tile { cursor: help; }
.side { fill: color-mix(in srgb, var(--rc) 45%, #3a2208); }
.face { fill: color-mix(in srgb, var(--rc) 38%, var(--rd)); stroke: #0006; stroke-width: 1.5; transition: fill 0.2s; }
.w-tile:hover .face { fill: color-mix(in srgb, var(--rc) 75%, var(--rd)); }
.ring { fill: none; stroke: #fff6cf; stroke-width: 4; }
.num { font: 700 29px Georgia, 'Times New Roman', serif; fill: #fffbe9; text-anchor: middle; paint-order: stroke; stroke: #000a; stroke-width: 4px; }
.start-text { font: 900 14px 'Cinzel', Georgia, serif; fill: #5a2d08; text-anchor: middle; letter-spacing: 1px; }
</style>
