<script setup>
// One card face in the "epic" frame. Used in the game (hand, prompts) and on the print sheets.
// Card art: put a picture at public/assets/cards/<card-id>.jpg (see docs/ART_PROMPTS.md).
// Without a picture the card shows a glowing icon instead.
import { computed, ref, watch } from 'vue'
import { CARD_TYPES } from '../game/cards.js'
import { REALMS } from '../game/data.js'
import { cardArtUri } from './cardArt.js'

const props = defineProps({
  card: { type: Object, required: true },
  size: { type: String, default: 'md' }, // 'sm' | 'md' | 'lg' | 'print'
  back: { type: Boolean, default: false },
})

const SIGILS = { legendary: '✦', weapon: '⚔', armour: '⛨', power: '✧', trap: '☠', disaster: '⚡' }

const typeInfo = computed(() => CARD_TYPES[props.card.type])
const realm = computed(() => REALMS.find((r) => r.id === props.card.realm))
const rangeText = computed(() => {
  const c = props.card
  if (c.type !== 'weapon') return ''
  return c.range === 0 ? 'Range · same tile' : `Range · ${c.range} tile${c.range > 1 ? 's' : ''}`
})

const artSrc = computed(() => `./assets/cards/${props.card.id}.jpg`)
const drawnArt = computed(() => cardArtUri(props.card.id)) // picture drawn in code
const hasArt = ref(true)
watch(() => props.card.id, () => (hasArt.value = true))
</script>

<template>
  <!-- card back -->
  <div v-if="back" class="card card-back" :class="size">
    <div class="frame">
      <div class="cb-inner">
        <div class="cb-rays"></div>
        <img :src="'./assets/emblem.png'" alt="" />
        <div class="cb-title">EPIC JOURNEY</div>
        <div class="cb-sub">Trails of Four Realms</div>
      </div>
    </div>
  </div>

  <!-- card face -->
  <div
    v-else
    class="card"
    :class="[size, card.type]"
    :style="{ '--tc': typeInfo.color, '--rc': realm?.color || typeInfo.color }"
  >
    <div class="frame">
      <div class="inner">
        <div class="art">
          <img v-if="hasArt" :src="artSrc" alt="" @error="hasArt = false" />
          <img v-else-if="drawnArt" :src="drawnArt" alt="" />
          <template v-else>
            <div class="art-rays"></div>
            <span class="art-icon">{{ card.icon }}</span>
          </template>
          <div class="art-fade"></div>
          <span v-if="realm" class="realm-tag">{{ realm.short }}</span>
        </div>

        <div class="banner"><span>{{ card.name }}</span></div>

        <div class="type-line">
          <span class="sigil">{{ SIGILS[card.type] }}</span>
          {{ typeInfo.label }}<template v-if="card.reaction"> · Reaction</template>
          <span class="sigil">{{ SIGILS[card.type] }}</span>
        </div>
        <div v-if="rangeText" class="range">{{ rangeText }}</div>

        <div class="text">{{ card.text }}</div>

        <div class="foot"><span class="gem"></span>EPIC JOURNEY<span class="gem"></span></div>
      </div>
      <span class="corner tl"></span><span class="corner tr"></span>
      <span class="corner bl"></span><span class="corner br"></span>
      <span class="type-gem">{{ SIGILS[card.type] }}</span>
    </div>
  </div>
</template>

<style scoped>
.card {
  --w: 150px;
  width: var(--w);
  aspect-ratio: 63 / 88;
  font-size: calc(var(--w) * 0.075);
  position: relative;
  flex: none;
  border-radius: calc(var(--w) * 0.07);
  filter: drop-shadow(0 calc(var(--w) * 0.03) calc(var(--w) * 0.06) rgba(0, 0, 0, 0.6));
  color: #f6ead2;
}
.card.sm { --w: 112px; }
.card.md { --w: 160px; }
.card.lg { --w: 220px; }
.card.print { --w: 63mm; filter: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; }

/* gold bevelled frame */
.frame {
  position: absolute; inset: 0;
  border-radius: inherit;
  padding: calc(var(--w) * 0.035);
  background:
    linear-gradient(135deg, #fff2c4 0%, #d9a13f 18%, #6e4210 38%, #e7b85c 55%, #8a5517 75%, #ffe7a6 100%);
  box-shadow: inset 0 0 0 calc(var(--w) * 0.006) #2a1604;
}
.inner {
  position: relative; height: 100%;
  border-radius: calc(var(--w) * 0.045);
  overflow: hidden;
  display: flex; flex-direction: column;
  background:
    radial-gradient(ellipse at 50% 120%, color-mix(in srgb, var(--tc) 30%, transparent), transparent 60%),
    linear-gradient(180deg, #1d140c, #0e0905);
  box-shadow: inset 0 0 0 calc(var(--w) * 0.008) color-mix(in srgb, var(--tc) 70%, #000);
}

/* art window */
.art {
  position: relative;
  height: 52%;
  flex: none;
  overflow: hidden;
  display: grid; place-items: center;
  background:
    radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--rc) 70%, #fff 0%) 0%, color-mix(in srgb, var(--rc) 35%, #120a05) 38%, #070403 80%);
  border-bottom: calc(var(--w) * 0.012) solid #c99536;
}
.art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.art-rays {
  position: absolute; inset: -50%;
  background: repeating-conic-gradient(from 0deg, #fff1 0deg 6deg, #0000 6deg 18deg);
  animation: spin 40s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.art-icon {
  position: relative; font-size: 3.6em; line-height: 1;
  filter: drop-shadow(0 0 calc(var(--w) * 0.06) var(--rc)) drop-shadow(0 4px 6px #000);
}
.art-fade { position: absolute; inset: auto 0 0 0; height: 30%; background: linear-gradient(transparent, #0e0905cc); }
.realm-tag {
  position: absolute; top: 0.5em; right: 0.55em;
  font: 700 0.62em 'Cinzel', serif; letter-spacing: 0.08em; padding: 0.15em 0.55em;
  border-radius: 1em; color: #1a0f05; background: var(--rc);
  box-shadow: 0 0 0 0.12em #2a1604, 0 0 0.6em var(--rc);
}

/* name banner (ribbon) */
.banner {
  position: relative;
  margin: -0.85em 0.35em 0;
  padding: 0.32em 0.9em;
  text-align: center;
  font: 900 0.98em/1.05 'Cinzel', Georgia, serif;
  color: #ffeec4;
  text-shadow: 0 0.08em 0.15em #000, 0 0 0.6em color-mix(in srgb, var(--tc) 60%, transparent);
  /* gold edge outside, dark metal plate inside (the ::before) */
  background: linear-gradient(180deg, #fff0b8, #c98f34 45%, #6e4210 70%, #e9b44c);
  clip-path: polygon(0 50%, 5% 0, 95% 0, 100% 50%, 95% 100%, 5% 100%);
  z-index: 1;
}
.banner::before {
  content: ''; position: absolute; inset: 0.1em 0.22em; z-index: -1;
  clip-path: polygon(0 50%, 5% 0, 95% 0, 100% 50%, 95% 100%, 5% 100%);
  background: linear-gradient(180deg, color-mix(in srgb, var(--tc) 60%, #000), color-mix(in srgb, var(--tc) 22%, #000) 60%, color-mix(in srgb, var(--tc) 40%, #000));
}
.banner::after {
  content: ''; position: absolute; inset: 0.12em 4%;
  border-top: 0.06em solid #fff6; border-bottom: 0.06em solid #0006;
  pointer-events: none;
}

.type-line {
  margin-top: 0.35em;
  text-align: center;
  font: 700 0.7em 'Cinzel', serif;
  letter-spacing: 0.1em;
  color: color-mix(in srgb, var(--tc) 75%, #fff);
  text-transform: uppercase;
}
.sigil { color: #e9b44c; margin: 0 0.3em; }
.range { text-align: center; font: 700 0.66em 'Lato', sans-serif; color: #ffd98a; margin-top: 0.1em; }

.text {
  margin: 0.35em 0.5em 0;
  padding: 0.4em 0.5em;
  flex: 1 1 auto;
  font: 400 0.8em/1.25 'Lato', sans-serif;
  text-align: center;
  color: #f3e6cf;
  background: linear-gradient(180deg, #0006, #0003);
  border: 0.06em solid color-mix(in srgb, var(--tc) 45%, #6b4a20);
  border-radius: 0.35em;
  display: flex; align-items: center; justify-content: center;
}

.foot {
  display: flex; align-items: center; justify-content: center; gap: 0.5em;
  font: 700 0.48em 'Cinzel', serif; letter-spacing: 0.3em; color: #a88a5a;
  padding: 0.45em 0 0.5em;
}
.gem { width: 0.7em; height: 0.7em; transform: rotate(45deg); background: var(--tc); box-shadow: 0 0 0.6em var(--tc); }

/* frame ornaments */
.corner {
  position: absolute; width: calc(var(--w) * 0.09); height: calc(var(--w) * 0.09);
  border: calc(var(--w) * 0.012) solid #ffe7a6; transform: rotate(45deg);
  background: #3a2208; box-shadow: 0 0 calc(var(--w) * 0.02) #000;
}
.corner.tl { top: calc(var(--w) * -0.02); left: calc(var(--w) * -0.02); }
.corner.tr { top: calc(var(--w) * -0.02); right: calc(var(--w) * -0.02); }
.corner.bl { bottom: calc(var(--w) * -0.02); left: calc(var(--w) * -0.02); }
.corner.br { bottom: calc(var(--w) * -0.02); right: calc(var(--w) * -0.02); }
.type-gem {
  position: absolute; top: calc(var(--w) * 0.05); left: calc(var(--w) * 0.05);
  width: calc(var(--w) * 0.17); height: calc(var(--w) * 0.17);
  display: grid; place-items: center;
  font-size: calc(var(--w) * 0.09); color: #fff;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff8, var(--tc) 40%, color-mix(in srgb, var(--tc) 40%, #000));
  box-shadow: 0 0 0 calc(var(--w) * 0.012) #e2a948, 0 0 0 calc(var(--w) * 0.02) #2a1604, 0 0 calc(var(--w) * 0.06) var(--tc);
  text-shadow: 0 1px 2px #000;
}

/* legendary: brighter frame + moving shine */
.card.legendary .frame {
  background: linear-gradient(115deg, #fff6d6, #e9b44c 20%, #7a4a10 35%, #fff2c0 50%, #c98a2a 65%, #fff6d6 80%, #e9b44c);
  background-size: 300% 300%;
  animation: shine 5s ease-in-out infinite;
}
.card.legendary { filter: drop-shadow(0 0 calc(var(--w) * 0.08) #e9b44caa) drop-shadow(0 4px 8px #000a); }
@keyframes shine { 50% { background-position: 100% 50%; } }
.card.disaster .inner { background: radial-gradient(ellipse at 50% 120%, #e67e2255, transparent 60%), linear-gradient(180deg, #24110a, #0e0605); }

/* print: no animations */
.card.print .art-rays, .card.print.legendary .frame { animation: none; }

/* card back */
.card-back .frame { background: linear-gradient(135deg, #fff2c4, #d9a13f 20%, #6e4210 40%, #e7b85c 60%, #8a5517 80%, #ffe7a6); }
.cb-inner {
  position: relative; height: 100%; border-radius: calc(var(--w) * 0.045); overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  background: radial-gradient(circle at 50% 42%, #3d2a14, #120b06 70%);
  box-shadow: inset 0 0 0 calc(var(--w) * 0.012) #c99536, inset 0 0 calc(var(--w) * 0.15) #000;
}
.cb-rays { position: absolute; inset: -40%; background: repeating-conic-gradient(#e9b44c18 0deg 5deg, #0000 5deg 15deg); }
.cb-inner img { position: relative; width: 72%; filter: drop-shadow(0 0 calc(var(--w) * 0.06) #e9b44c88); }
.cb-title { position: relative; font: 900 1.15em 'Cinzel', serif; color: #ffd98a; margin-top: 0.4em; text-shadow: 0 2px 4px #000; }
.cb-sub { position: relative; font: 700 0.6em 'Cinzel', serif; color: #e9b44c; letter-spacing: 0.12em; }
@media (prefers-reduced-motion: reduce) { .art-rays, .card.legendary .frame { animation: none; } }
</style>
