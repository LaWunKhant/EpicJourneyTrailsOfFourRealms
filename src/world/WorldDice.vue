<script setup>
// A real 3D die in the centre of the world. It only shows game.dice.
import { ref, watch } from 'vue'
import { game } from '../game/store.js'

// How to turn the cube so this number faces the player
const FACE = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] }
// Which of the 9 spots on a face are filled
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }

const turn = ref([0, 0])
let spins = 0
watch(
  () => [game.dice, game.rolling],
  () => {
    const face = FACE[game.dice || 1]
    if (game.dice) spins++
    turn.value = [face[0] + spins * 360, face[1] + spins * 360]
  },
  { immediate: true },
)
</script>

<template>
  <div class="die-box" :class="{ rolling: game.rolling }">
    <div class="die-tilt">
      <div class="die" :style="{ transform: `rotateX(${turn[0]}deg) rotateY(${turn[1]}deg)` }">
        <div v-for="n in 6" :key="n" class="die-face" :class="'f' + n">
          <i v-for="s in 9" :key="s" :class="{ on: PIPS[n].includes(s) }"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.die-box { width: 92px; height: 92px; perspective: 520px; filter: drop-shadow(0 16px 12px rgba(0, 0, 0, 0.65)); }
.die-box.rolling { animation: toss 0.25s ease-in-out infinite alternate; }
@keyframes toss { to { transform: translateY(-46px) scale(1.16); } }
.die-tilt { width: 100%; height: 100%; transform-style: preserve-3d; transform: rotateX(-20deg) rotateY(-24deg); }
.die { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform 0.55s cubic-bezier(0.2, 0.9, 0.3, 1.02); }
.rolling .die { transition: transform 0.22s linear; }
.die-face {
  position: absolute; inset: 0; display: grid; grid-template-columns: repeat(3, 1fr); place-items: center; padding: 11px;
  border-radius: 15px; border: 3px solid #b27a26;
  background: radial-gradient(circle at 35% 30%, #fffaf0, #ffe3a6 60%, #e0a94a);
}
.die-face i { width: 15px; height: 15px; border-radius: 50%; }
.die-face i.on { background: radial-gradient(circle at 35% 30%, #8a3a1c, #3a1205); box-shadow: inset 0 2px 2px #0008; }
.f1 { transform: translateZ(45px); }
.f6 { transform: rotateY(180deg) translateZ(45px); }
.f3 { transform: rotateY(90deg) translateZ(45px); }
.f4 { transform: rotateY(-90deg) translateZ(45px); }
.f2 { transform: rotateX(90deg) translateZ(45px); }
.f5 { transform: rotateX(-90deg) translateZ(45px); }
@media (prefers-reduced-motion: reduce) {
  .die-box.rolling { animation: none; }
  .die, .rolling .die { transition: none; }
}
</style>
