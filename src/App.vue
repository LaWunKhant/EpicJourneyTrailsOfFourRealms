<script setup>
import { ref } from 'vue'
import { game } from './game/store.js'
import SetupScreen from './components/SetupScreen.vue'
import GameBoard from './components/GameBoard.vue'
import WorldBoard from './world/WorldBoard.vue'
import { getTerrain } from './world/terrain.js'
import PlayerPanel from './components/PlayerPanel.vue'
import ActionPanel from './components/ActionPanel.vue'
import HandBar from './components/HandBar.vue'
import GameLog from './components/GameLog.vue'
import EventModal from './components/EventModal.vue'
import PromptModal from './components/PromptModal.vue'
import WinScreen from './components/WinScreen.vue'
import PrintSheets from './components/PrintSheets.vue'

// ?print = printable card sheets, ?gallery = all cards on one page
const params = new URLSearchParams(window.location.search)
const printMode = params.has('print') ? 'print' : params.has('gallery') ? 'gallery' : null

// Two ways to show the same game: the world map, or the flat classic board
const boardView = ref(localStorage.getItem('ej-board') || 'world')
function switchBoard() {
  boardView.value = boardView.value === 'world' ? 'classic' : 'world'
  localStorage.setItem('ej-board', boardView.value)
}
// Paint the landscape while the players choose heroes, so the game starts fast
if (!printMode) setTimeout(getTerrain, 400)
</script>

<template>
  <PrintSheets v-if="printMode" :mode="printMode" />

  <SetupScreen v-else-if="game.screen === 'setup'" />

  <div v-else class="game-layout" :class="boardView">
    <aside class="side left">
      <div class="brand small">
        <img :src="'./assets/emblem.png'" alt="" />
        <div class="brand-title">EPIC JOURNEY</div>
        <div class="brand-sub">Trails of Four Realms</div>
      </div>
      <PlayerPanel />
      <button class="btn-link view-switch" @click="switchBoard">{{ boardView === 'world' ? '▦ Classic board' : '🗺️ World map' }}</button>
    </aside>

    <main class="center">
      <div v-if="boardView === 'world'" class="world-stage"><WorldBoard /></div>
      <GameBoard v-else />
      <HandBar />
    </main>

    <aside class="side right">
      <ActionPanel />
      <GameLog />
    </aside>

    <PromptModal />
    <EventModal />
    <WinScreen v-if="game.screen === 'over'" />
  </div>
</template>
