<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { game, cur, rollForStart, rollAndMove, finishTurn, backToSetup, canMark, canRitual, bloodMark, bloodRitual } from '../game/store.js'

const player = computed(() => game.players[game.current])
const pips = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

function onKey(e) {
  if (game.modal || game.prompt) return
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault()
    if (game.phase === 'start') rollForStart()
    else if (game.phase === 'roll') rollAndMove()
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="actions" :style="{ '--c': game.phase === 'start' ? '#e9b44c' : player?.color }">
    <div class="turn">Round {{ game.round }}</div>
    <div class="whose">{{ game.phase === 'start' ? 'Who starts?' : `${player.name}'s turn` }}</div>

    <div class="dice" :class="{ rolling: game.rolling }">{{ game.dice ? pips[game.dice] : '🎲' }}</div>

    <button v-if="game.phase === 'start'" class="btn-gold" @click="rollForStart">Roll for the start</button>
    <button v-else-if="game.phase === 'roll'" class="btn-gold" @click="rollAndMove">Roll &amp; move</button>
    <template v-else-if="game.phase === 'action'">
      <div class="phase-hint">Play cards, hide traps or attack — then end your turn.</div>
      <div v-if="player.heroId === 'xochitl'" class="hero-actions">
        <button class="btn-dark" :disabled="!canMark(player)" @click="bloodMark">🩸 Blood Mark</button>
        <button class="btn-dark" :disabled="!canRitual(player)" @click="bloodRitual">🩸 Ritual (−1 ❤)</button>
      </div>
      <button class="btn-gold" @click="finishTurn">End turn</button>
    </template>
    <div v-else class="waiting">…</div>

    <div v-if="!game.diamondAppeared && game.phase !== 'start'" class="dia-info">💎 The diamond appears when the first hero completes a lap.</div>
    <div class="hint" v-if="game.phase === 'start' || game.phase === 'roll'">Space / Enter works too</div>
    <button class="btn-link" @click="backToSetup">⟵ New game</button>
  </div>
</template>
