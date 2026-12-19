<script setup>
// Monopoly-style square board: 40 tiles on an 11 x 11 grid, map art in the middle.
import { computed } from 'vue'
import { TILES, REALMS } from '../game/data.js'
import { game, startTile } from '../game/store.js'

const realmColor = (t) => REALMS[t.realmIndex].color
const realmDark = (t) => REALMS[t.realmIndex].dark

const tokensOn = (i) => game.players.filter((p) => p.pos === i)
const isStart = (i) => game.startRealm !== null && i === startTile()
const fx = computed(() => game.attackFx)
</script>

<template>
  <div class="sq-board">
    <div class="sq-center">
      <img :src="'./assets/map.jpg'" alt="" />
      <div class="sq-realm-labels">
        <span v-for="r in REALMS" :key="r.id" class="rl" :class="r.id" :style="{ color: r.color }">{{ r.icon }} {{ r.short }}</span>
      </div>
      <transition name="fx">
        <div v-if="fx" :key="fx.id" class="attack-fx">{{ fx.icon }}</div>
      </transition>
    </div>

    <div
      v-for="t in TILES"
      :key="t.index"
      class="sq-tile"
      :class="{ gate: t.gate, start: isStart(t.index), side: t.col === 0 || t.col === 10 }"
      :style="{ gridRow: t.row + 1, gridColumn: t.col + 1, '--rc': realmColor(t), '--rd': realmDark(t) }"
      :title="`${REALMS[t.realmIndex].name} ${t.label}`"
    >
      <span class="t-label">{{ t.label }}</span>
      <span v-if="t.gate" class="t-gate">{{ REALMS[t.realmIndex].icon }}</span>
      <span v-if="isStart(t.index)" class="t-start">START</span>
      <span v-if="game.traps[t.index]" class="t-trap" title="Hidden trap">❓</span>
      <span v-if="game.diamond === t.index" class="t-diamond">💎</span>
      <div class="t-tokens">
        <div
          v-for="p in tokensOn(t.index)"
          :key="p.heroId"
          class="tok"
          :class="{ active: p === game.players[game.current], carrier: p.hasDiamond, hit: fx && fx.to === p.heroId }"
          :style="{ '--c': p.color, backgroundImage: `url(${p.image})` }"
          :title="p.name"
        >
          <span v-if="p.hasDiamond" class="tok-dia">💎</span>
        </div>
      </div>
    </div>
  </div>
</template>
