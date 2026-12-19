<script setup>
import { game, backToSetup } from '../game/store.js'
</script>

<template>
  <div class="win-back">
    <div class="win" :style="{ '--c': game.winner.color }">
      <div class="win-img" :style="{ backgroundImage: `url(${game.winner.image})` }"></div>
      <h1>💎 {{ game.winner.name }} wins!</h1>
      <p>The diamond survived the final lap — round {{ game.round }}.</p>
      <button class="btn-gold big" @click="backToSetup">Play again</button>
    </div>
  </div>
</template>
