<script setup>
import CardView from './CardView.vue'
import { game, answerPrompt } from '../game/store.js'
</script>

<template>
  <transition name="pop">
    <div v-if="game.prompt" class="modal-back">
      <div class="modal prompt" :style="{ '--c': game.prompt.who?.color || '#e9b44c' }">
        <div v-if="game.prompt.who" class="prompt-who">
          <div class="avatar sm" :style="{ backgroundImage: `url(${game.prompt.who.image})` }"></div>
          {{ game.prompt.who.name }} decides
        </div>
        <h2>{{ game.prompt.title }}</h2>
        <p v-if="game.prompt.text">{{ game.prompt.text }}</p>
        <div class="prompt-options">
          <div v-for="(o, i) in game.prompt.options" :key="i" class="prompt-opt">
            <CardView v-if="o.card" :card="o.card" size="sm" />
            <button class="btn-gold" @click="answerPrompt(o.value)">{{ o.label }}</button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>
