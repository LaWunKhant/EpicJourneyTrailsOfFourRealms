<script setup>
import CardView from './CardView.vue'
import { game, closeModal } from '../game/store.js'
</script>

<template>
  <transition name="pop">
    <div v-if="game.modal && !game.prompt" class="modal-back" @click="closeModal">
      <div class="modal" @click.stop>
        <div v-if="game.modal.icon" class="modal-icon">{{ game.modal.icon }}</div>
        <h2>{{ game.modal.title }}</h2>
        <div v-if="game.modal.card" class="modal-card"><CardView :card="game.modal.card" size="md" /></div>
        <p v-if="game.modal.text">{{ game.modal.text }}</p>
        <button class="btn-gold" @click="closeModal">Continue</button>
      </div>
    </div>
  </transition>
</template>
