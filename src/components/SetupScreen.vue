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
    <h2 class="choose-title">Choose your Champions</h2>
    <p class="setup-sub">Pick 2–4 heroes. Everyone plays on this laptop — pass it around on your turn.</p>

    <div class="hero-grid">
      <button
        v-for="hero in HEROES"
        :key="hero.id"
        class="hero-card"
        :class="{ on: playing[hero.id] }"
        :style="{ '--realm': realm(hero).color }"
        @click="playing[hero.id] = !playing[hero.id]"
      >
        <div class="portrait">
          <img :src="hero.image" alt="" />
          <span class="realm-chip">{{ realm(hero).icon }} {{ realm(hero).name }}</span>
          <div class="name-plate">
            <div class="hero-name">{{ hero.name }}</div>
            <div class="hero-title">{{ hero.title }}</div>
          </div>
        </div>
        <div class="hero-info">
          <div class="hearts">❤❤❤<span v-if="hero.id === 'xochitl'" class="extra">❤</span></div>
          <ul class="hero-abilities">
            <li v-for="a in hero.abilities" :key="a">{{ a }}</li>
          </ul>
          <div class="hero-state" :class="{ yes: playing[hero.id] }">{{ playing[hero.id] ? '✔ In the journey' : 'Click to choose' }}</div>
        </div>
      </button>
      <div class="hero-card soon-card">
        <div class="portrait soon-img">?</div>
        <div class="hero-info">
          <div class="hero-name">New Champions</div>
          <p class="soon-text">More heroes from every realm — coming soon.</p>
        </div>
      </div>
    </div>

    <button class="btn-gold big" :disabled="!canStart" @click="start">Begin the Journey</button>

    <details class="how-to">
      <summary>How to play</summary>
      <ul>
        <li><b>Start:</b> everyone rolls; the highest roll moves first and chooses the starting realm; the others follow in order of their rolls.</li>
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
.setup { position: relative; max-width: 1360px; }
.choose-title { font: 900 2rem 'Cinzel', serif; color: #ffd98a; margin: 0; text-shadow: 0 2px 8px #000; }
.hero-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); align-items: stretch; }
@media (max-width: 1100px) { .hero-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); } }
.hero-card {
  display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch; text-align: left;
  border-radius: 16px; background: linear-gradient(180deg, #24180f, #140d08); border: 2px solid #3a2a1a;
}
.portrait { position: relative; aspect-ratio: 4 / 5; overflow: hidden; flex: none; border-bottom: 2px solid var(--realm, #e9b44c); }
.portrait img { width: 100%; height: 100%; object-fit: cover; object-position: center 15%; display: block; transition: transform 0.4s; }
.hero-card:hover .portrait img { transform: scale(1.06); }
.realm-chip {
  position: absolute; top: 10px; left: 10px; padding: 3px 10px; border-radius: 99px; font: 700 0.72rem 'Cinzel', serif;
  color: #1a0f05; background: var(--realm); box-shadow: 0 2px 8px #000a;
}
.name-plate { position: absolute; left: 0; right: 0; bottom: 0; padding: 40px 14px 10px; background: linear-gradient(transparent, #000e); }
.name-plate .hero-name { font: 900 1.6rem 'Cinzel', serif; color: var(--realm); text-shadow: 0 2px 6px #000; line-height: 1.1; }
.name-plate .hero-title { color: #f3e6cf; font-size: 0.85rem; margin: 0; }
.hero-info { flex: 1; display: flex; flex-direction: column; padding: 10px 14px 14px; }
.hearts { color: #ff5a5a; letter-spacing: 2px; }
.hearts .extra { color: #3ddc84; margin-left: 2px; }
.hero-abilities { flex: 1; margin: 6px 0 10px; }
.hero-state { margin-top: auto; text-align: center; padding: 7px; border-radius: 10px; font: 700 0.9rem 'Cinzel', serif; background: #0006; color: #b9a37f; }
.hero-state.yes { background: var(--realm); color: #1a0f05; }
.soon-card { opacity: 0.55; border-style: dashed; cursor: default; }
.soon-img { display: grid; place-items: center; font: 900 4rem 'Cinzel', serif; color: #b9a37f; background: radial-gradient(circle, #3a2716, #120d0a); border-bottom-color: #5a4630; }
.soon-text { color: #b9a37f; font-size: 0.9rem; }
</style>
