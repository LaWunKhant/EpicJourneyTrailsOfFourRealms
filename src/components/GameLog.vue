<script setup>
import { game } from '../game/store.js'
</script>

<template>
  <div class="log">
    <h3>Journey Log</h3>
    <ul>
      <li v-for="entry in game.log" :key="entry.id">
        <span class="lt">R{{ entry.round }}</span> {{ entry.text }}
      </li>
    </ul>
  </div>
</template>
