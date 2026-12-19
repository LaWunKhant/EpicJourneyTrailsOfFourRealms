<script setup>
// Printable card sheets: open the game with ?print (all 60 cards, A4, 9 per page)
// or ?gallery (one of each card, for sharing). Use the browser's Print → Save as PDF.
import { computed } from 'vue'
import CardView from './CardView.vue'
import { CARDS, fullDeckList } from '../game/cards.js'

defineProps({ mode: { type: String, default: 'print' } })
const doPrint = () => window.print()

const pages = computed(() => {
  const all = fullDeckList()
  const out = []
  for (let i = 0; i < all.length; i += 9) out.push(all.slice(i, i + 9))
  return out
})
</script>

<template>
  <div v-if="mode === 'gallery'" class="gallery">
    <div class="g-head">
      <img :src="'./assets/emblem.png'" alt="" />
      <div>
        <h1>EPIC JOURNEY — The Deck</h1>
        <p>60 cards · 4 Legendary · 16 Weapons · 20 Power · 20 Traps</p>
      </div>
    </div>
    <div class="g-grid">
      <div v-for="c in CARDS" :key="c.id" class="g-cell">
        <CardView :card="c" size="md" />
        <div class="g-copies">×{{ c.copies }}</div>
      </div>
    </div>
  </div>

  <div v-else class="sheets">
    <div class="no-print toolbar">
      <b>Printable cards</b> — print on A4 at 100% scale (no "fit to page"). Cut on the lines.
      Print the backs page and glue, or sleeve the cards with any card behind them.
      <button class="btn-gold" @click="doPrint">Print / Save as PDF</button>
    </div>
    <section v-for="(page, p) in pages" :key="p" class="page">
      <CardView v-for="(c, i) in page" :key="i" :card="c" size="print" />
    </section>
    <section class="page">
      <CardView v-for="n in 9" :key="'b' + n" :card="CARDS[0]" size="print" back />
    </section>
  </div>
</template>

<style>
@page { size: A4; margin: 0; }
.sheets { background: #555; padding: 10px 0; }
.toolbar { max-width: 210mm; margin: 0 auto 10px; color: #fff; font-size: 14px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.page {
  width: 210mm; height: 297mm; margin: 0 auto 10px; background: #fff;
  display: grid; grid-template-columns: repeat(3, 63mm); grid-auto-rows: 88mm;
  gap: 2mm; justify-content: center; align-content: center;
  page-break-after: always; break-after: page;
}
.page .card { outline: 0.2mm dashed #999; outline-offset: 0.6mm; }
@media print {
  html, body { background: #fff !important; }
  .sheets { background: none; padding: 0; }
  .no-print { display: none !important; }
  .page { margin: 0; }
}

.gallery { width: 1600px; padding: 40px; background: radial-gradient(ellipse at top, #2a1a0e, #120d0a 70%); }
.g-head { display: flex; gap: 24px; align-items: center; margin-bottom: 28px; }
.g-head img { width: 120px; }
.g-head h1 { font-family: 'Cinzel', serif; color: #ffd98a; margin: 0; font-size: 44px; }
.g-head p { color: #e9b44c; margin: 6px 0 0; font-size: 20px; }
.g-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 22px 16px; }
.g-cell { position: relative; display: flex; justify-content: center; }
.g-cell .card { --w: 190px; }
.g-copies {
  position: absolute; top: -8px; right: 6px; background: #e9b44c; color: #1a0f05;
  font-weight: 900; border-radius: 12px; padding: 2px 8px; font-size: 14px;
}
</style>
