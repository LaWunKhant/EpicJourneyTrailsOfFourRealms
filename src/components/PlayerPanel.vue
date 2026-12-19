<script setup>
import { RULES, REALMS, TILES } from '../game/data.js'
import { game, heroOf, handLimit, def } from '../game/store.js'
</script>

<template>
  <div class="players">
    <div
      v-for="(p, i) in game.players"
      :key="p.heroId"
      class="player"
      :class="{ active: i === game.current }"
      :style="{ '--c': p.color }"
    >
      <div class="avatar" :style="{ backgroundImage: `url(${p.image})` }"></div>
      <div class="pinfo">
        <div class="pname">
          {{ p.name }}
          <span v-if="p.hasDiamond" class="tag gold">💎 {{ p.crossings ? 'FINAL LAP' : 'carrying' }}</span>
          <span v-if="p.kingUntil >= game.round" class="tag gold">👑 King</span>
          <span v-if="p.stun" class="tag warn">stunned</span>
        </div>
        <div class="ptitle">{{ heroOf(p).title }}</div>
        <div class="hp">
          <span v-for="n in RULES.maxHearts" :key="n" :class="{ lost: n > p.hp }">❤</span>
        </div>
        <div class="pstats">
          🃏 {{ p.hand.length }}/{{ handLimit(p) }}
          · ⚔️ <span v-if="!p.weapons.length">—</span>
          <span v-for="w in p.weapons" :key="w.uid" :title="def(w).name">{{ def(w).icon }}</span>
          · 📍 {{ REALMS[TILES[p.pos].realmIndex].short }} {{ TILES[p.pos].label }}
          · 🔄 lap {{ p.laps }}
        </div>
        <div v-if="p.heroId === 'xochitl' && p.markTarget" class="pstats">🩸 marked: {{ game.players.find((x) => x.heroId === p.markTarget)?.name }}</div>
      </div>
    </div>
  </div>
</template>
