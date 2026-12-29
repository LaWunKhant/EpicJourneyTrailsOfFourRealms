<script setup>
import { reactive, computed } from 'vue'
import { HEROES, REALMS } from '../game/data.js'
import { startGame } from '../game/store.js'

const playing = reactive({ shai: true, thera: true, julius: false, xochitl: false })
const selected = computed(() => HEROES.filter((h) => playing[h.id]))
const canStart = computed(() => selected.value.length >= 2)
const realm = (h) => REALMS.find((r) => r.id === h.home)

function start() {
  if (canStart.value) startGame(selected.value.map((h) => h.id))
}
</script>

<template>
  <div class="setup">
    <div class="brand">
      <img :src="'./assets/emblem.png'" alt="" />
      <h1 class="brand-title">EPIC JOURNEY</h1>
      <div class="brand-sub">Trails of Four Realms</div>
    </div>
    <p class="setup-sub">Choose 2–4 heroes. Everyone plays on this laptop — pass it around on your turn.</p>

    <div class="hero-grid">
      <button
        v-for="hero in HEROES"
        :key="hero.id"
        class="hero-card"
        :class="{ on: playing[hero.id] }"
        :style="{ '--realm': realm(hero).color }"
        @click="playing[hero.id] = !playing[hero.id]"
      >
        <div class="hero-img" :style="{ backgroundImage: `url(${hero.image})` }"></div>
        <div class="hero-info">
          <div class="hero-name">{{ hero.name }}</div>
          <div class="hero-title">{{ hero.title }} · {{ realm(hero).name }} · ❤❤❤</div>
          <ul class="hero-abilities">
            <li v-for="a in hero.abilities" :key="a">{{ a }}</li>
          </ul>
          <div class="hero-state">{{ playing[hero.id] ? '✔ Playing' : 'Not playing' }}</div>
        </div>
      </button>
      <div class="hero-card soon-card">
        <div class="hero-img soon-img">?</div>
        <div class="hero-info">
          <div class="hero-name">New Champions</div>
          <div class="hero-title">More heroes from every realm — coming soon</div>
        </div>
      </div>
    </div>

    <button class="btn-gold big" :disabled="!canStart" @click="start">Begin the Journey</button>

    <details class="how-to">
      <summary>How to play</summary>
      <ul>
        <li><b>Start:</b> everyone rolls; the highest roll chooses the starting realm (and moves last).</li>
        <li><b>Your turn:</b> roll and move → draw 1 card → do any actions → End turn.</li>
        <li><b>Actions:</b> play any Power cards, hide Trap cards on your tile, unleash a Disaster in its realm, attack once with a weapon.</li>
        <li><b>Limits:</b> 5 Power/Trap cards (Julius 6) + 2 weapon slots. Used cards go to the bottom of the deck.</li>
        <li><b>Defence:</b> Shield of Faith, Bronze Armour and Mirror Shield are offered automatically when you are attacked.</li>
        <li><b>The diamond 💎</b> appears when the first hero completes a lap. Grab it, bring it back to the starting realm, then survive one final lap to win.</li>
        <li>Land on the carrier's tile to <b>duel</b> (higher roll wins; tie = holder). If the carrier falls, the diamond drops on that tile.</li>
        <li><b>0 hearts:</b> back to the start of that realm with 3 hearts, skip a turn.</li>
      </ul>
      <p class="print-links">
        🖨️ <a href="?print" target="_blank">Printable card sheets</a> · 🃏 <a href="?gallery" target="_blank">See all cards</a>
      </p>
    </details>
  </div>
</template>

<style scoped>
.soon-card { opacity: 0.5; border-style: dashed; cursor: default; }
.soon-img { display: grid; place-items: center; font: 900 4rem 'Cinzel', serif; color: #b9a37f; background: radial-gradient(circle, #3a2716, #120d0a); }
</style>
