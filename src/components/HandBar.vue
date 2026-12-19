<script setup>
// The current player's cards and weapons, with what they can do right now.
import { computed } from 'vue'
import CardView from './CardView.vue'
import { game, def, handLimit, cannotPlay, playCard, cannotAttack, attack, discardCard } from '../game/store.js'

const p = computed(() => game.players[game.current])
const actionLabel = (inst) => {
  const c = def(inst)
  if (c.type === 'trap') return 'Hide here'
  if (c.type === 'disaster') return 'Unleash'
  return 'Play'
}
</script>

<template>
  <div v-if="p && game.phase !== 'start'" class="handbar" :style="{ '--c': p.color }">
    <div class="hb-title">
      {{ p.name }}'s cards <span>({{ p.hand.length }}/{{ handLimit(p) }})</span>
      <span class="hb-weapons-title">Weapons ({{ p.weapons.length }}/2)</span>
    </div>
    <div class="hb-row">
      <div class="hb-hand">
        <div v-if="!p.hand.length" class="hb-empty">No cards yet — you draw 1 every turn.</div>
        <div v-for="inst in p.hand" :key="inst.uid" class="hb-card">
          <CardView :card="def(inst)" size="sm" />
          <button
            class="btn-gold tiny"
            :disabled="!!cannotPlay(p, inst)"
            :title="cannotPlay(p, inst)"
            @click="playCard(inst)"
          >{{ actionLabel(inst) }}</button>
          <button v-if="game.phase === 'action'" class="btn-link tiny" title="Put at the bottom of the deck" @click="discardCard(inst)">discard</button>
        </div>
      </div>
      <div class="hb-weapons">
        <div v-if="!p.weapons.length" class="hb-empty">Empty</div>
        <div v-for="inst in p.weapons" :key="inst.uid" class="hb-card">
          <CardView :card="def(inst)" size="sm" />
          <button
            v-if="def(inst).type === 'weapon'"
            class="btn-gold tiny red"
            :disabled="!!cannotAttack(p, inst)"
            :title="cannotAttack(p, inst)"
            @click="attack(inst)"
          >Attack</button>
          <div v-else class="hb-note">defence</div>
        </div>
      </div>
    </div>
  </div>
</template>
