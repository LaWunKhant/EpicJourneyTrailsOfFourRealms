<script setup>
// One card face. Used in the game (hand, prompts) and on the print sheets.
import { computed } from 'vue'
import { CARD_TYPES } from '../game/cards.js'
import { REALMS } from '../game/data.js'

const props = defineProps({
  card: { type: Object, required: true },
  size: { type: String, default: 'md' }, // 'sm' | 'md' | 'print'
  back: { type: Boolean, default: false },
})

const typeInfo = computed(() => CARD_TYPES[props.card.type])
const realm = computed(() => REALMS.find((r) => r.id === props.card.realm))
const rangeText = computed(() => {
  const c = props.card
  if (c.type !== 'weapon') return ''
  return c.range === 0 ? 'Range: same tile' : `Range: ${c.range} tile${c.range > 1 ? 's' : ''}`
})
</script>

<template>
  <div v-if="back" class="card card-back" :class="size">
    <img :src="'./assets/emblem.png'" alt="" />
    <div class="cb-title">EPIC JOURNEY</div>
    <div class="cb-sub">Trails of Four Realms</div>
  </div>

  <div v-else class="card" :class="[size, card.type]" :style="{ '--tc': typeInfo.color, '--rc': realm?.color || typeInfo.color }">
    <div class="c-head">
      <span class="c-name">{{ card.name }}</span>
    </div>
    <div class="c-art">
      <span class="c-icon">{{ card.icon }}</span>
      <span v-if="realm" class="c-realm">{{ realm.short }}</span>
    </div>
    <div class="c-type">
      {{ typeInfo.label }}<template v-if="card.reaction"> · Reaction</template>
      <span v-if="rangeText" class="c-range">{{ rangeText }}</span>
    </div>
    <div class="c-text">{{ card.text }}</div>
    <div class="c-foot">EPIC JOURNEY</div>
  </div>
</template>

<style scoped>
.card {
  --w: 150px;
  width: var(--w);
  aspect-ratio: 63 / 88;
  border-radius: calc(var(--w) * 0.06);
  background: linear-gradient(180deg, #2e2015, #17100a);
  border: calc(var(--w) * 0.025) solid var(--tc);
  color: #f3e6cf;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-size: calc(var(--w) * 0.075);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  position: relative;
  flex: none;
}
.card.sm { --w: 110px; }
.card.md { --w: 150px; }
.card.print { --w: 63mm; box-shadow: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; }

.c-head {
  background: var(--tc);
  color: #1a0f05;
  padding: 0.35em 0.5em;
  font-family: 'Cinzel', Georgia, serif;
  font-weight: 900;
  font-size: 1.05em;
  line-height: 1.1;
  text-align: center;
}
.c-art {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  place-items: center;
  position: relative;
  background: radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--rc) 45%, transparent), transparent 70%);
}
.c-icon { font-size: 3.4em; line-height: 1; filter: drop-shadow(0 3px 4px rgba(0,0,0,.6)); }
.c-realm {
  position: absolute; top: 0.4em; right: 0.4em;
  font-size: 0.7em; font-weight: 700; padding: 0.1em 0.45em; border-radius: 0.6em;
  background: var(--rc); color: #1a0f05;
}
.c-type {
  text-align: center;
  font-family: 'Cinzel', serif;
  font-weight: 700;
  font-size: 0.78em;
  color: var(--tc);
  border-top: 1px solid color-mix(in srgb, var(--tc) 50%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--tc) 50%, transparent);
  padding: 0.2em 0.3em;
  background: rgba(0, 0, 0, 0.25);
}
.c-range { display: block; font-family: 'Lato', sans-serif; color: #f3e6cf; font-size: 0.95em; }
.c-text {
  padding: 0.45em 0.55em;
  font-size: 0.86em;
  line-height: 1.25;
  min-height: 4.2em;
  text-align: center;
}
.c-foot {
  margin-top: auto;
  text-align: center;
  font-family: 'Cinzel', serif;
  font-size: 0.55em;
  letter-spacing: 0.2em;
  color: #8a7457;
  padding-bottom: 0.4em;
}
.card.legendary { background: linear-gradient(180deg, #4a3413, #1d1408); box-shadow: 0 0 calc(var(--w) * 0.08) rgba(233, 180, 76, 0.5); }

.card-back {
  border: calc(var(--w) * 0.025) solid #e9b44c;
  background: radial-gradient(circle at 50% 40%, #3a2716, #120d0a 75%);
  align-items: center;
  justify-content: center;
  text-align: center;
}
.card-back img { width: 70%; }
.cb-title { font-family: 'Cinzel', serif; font-weight: 900; color: #ffd98a; font-size: 1.2em; margin-top: 0.4em; }
.cb-sub { font-family: 'Cinzel', serif; color: #e9b44c; font-size: 0.65em; letter-spacing: 0.1em; }
</style>
