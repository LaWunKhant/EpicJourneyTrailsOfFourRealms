<script setup>
// Everything before the game: Loading → Title → Story / Realm Atlas / How to win → Hero select.
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { REALMS, HEROES } from '../game/data.js'
import { LORE_PAGES, REALM_INFO, HOW_TO_WIN, TIPS, PRIZE, ATLAS_ORDER, FUTURE_REALMS } from '../game/lore.js'
import { CARDS } from '../game/cards.js'
import CardView from './CardView.vue'
import SetupScreen from './SetupScreen.vue'
import { ui } from '../game/ui.js'

// Coming back from a game ("New game"): go to the title, not the loading screen.
if (ui.loadedOnce) ui.view = 'title'

// ---------- loading: preload the pictures ----------
const ASSETS = ['./assets/board.jpg', './assets/emblem.png', './assets/map.jpg', ...HEROES.map((h) => h.image)]
const loaded = ref(0)
const progress = computed(() => Math.round((loaded.value / ASSETS.length) * 100))
const tip = ref(TIPS[Math.floor(Math.random() * TIPS.length)])
let tipTimer = 0

onMounted(() => {
  if (ui.loadedOnce) return
  const started = performance.now()
  let done = 0
  for (const src of ASSETS) {
    const img = new Image()
    const finish = () => {
      done++
      loaded.value = done
      if (done === ASSETS.length) {
        // show the loading screen at least 1.6 s so it doesn't flash
        const wait = Math.max(0, 1600 - (performance.now() - started))
        setTimeout(() => {
          ui.loadedOnce = true
          if (ui.view === 'loading') ui.view = 'title'
        }, wait)
      }
    }
    img.onload = finish
    img.onerror = finish
    img.src = src
  }
  tipTimer = setInterval(() => (tip.value = TIPS[Math.floor(Math.random() * TIPS.length)]), 3500)
})
onUnmounted(() => clearInterval(tipTimer))

// ---------- story pages ----------
const page = ref(0)
function openStory() {
  page.value = 0
  ui.view = 'story'
}
function nextPage() {
  if (page.value < LORE_PAGES.length - 1) page.value++
  else ui.view = 'title'
}

// ---------- realm atlas ----------
// Realm pictures: public/assets/realms/atlas/<realm-id>.jpg (your Canva/Gemini realm images).
// Without a picture, a realm shows its part of the board (or a glowing icon for future realms).
const atlasRealms = ATLAS_ORDER.map((id) => ({ ...REALMS.find((r) => r.id === id), ...REALM_INFO[id] }))
const realmHero = (id) => HEROES.filter((h) => h.home === id)
const realmCards = (id) => CARDS.filter((c) => c.realm === id)
const hasArt = reactive({})
for (const id of [...ATLAS_ORDER, ...FUTURE_REALMS.map((r) => r.id)]) {
  const img = new Image()
  img.onload = () => (hasArt[id] = true)
  img.src = `./assets/realms/atlas/${id}.jpg`
}
function artStyle(id) {
  if (hasArt[id]) return { backgroundImage: `url('./assets/realms/atlas/${id}.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }
  const info = REALM_INFO[id]
  if (!info) return {}
  const [qx, qy] = info.quarter
  return { backgroundImage: "url('./assets/board.jpg')", backgroundSize: '200% 200%', backgroundPosition: `${qx * 100}% ${qy * 100}%` }
}
const openRealm = ref(null)
const detail = computed(() => atlasRealms.find((r) => r.id === openRealm.value))
function showRealm(id) {
  openRealm.value = id
  ui.view = 'realm'
}
</script>

<template>
  <!-- LOADING -->
  <div v-if="ui.view === 'loading'" class="intro loading">
    <img class="load-emblem" :src="'./assets/emblem.png'" alt="" />
    <div class="brand-title">EPIC JOURNEY</div>
    <div class="brand-sub">Trails of Four Realms</div>
    <div class="bar"><div class="fill" :style="{ width: progress + '%' }"></div></div>
    <div class="load-text">The realms are colliding… {{ progress }}%</div>
    <div class="tip">💡 {{ tip }}</div>
  </div>

  <!-- TITLE -->
  <div v-else-if="ui.view === 'title'" class="intro title" :style="{ backgroundImage: `url('./assets/board.jpg')` }">
    <div class="title-shade"></div>
    <div class="title-box">
      <img class="title-emblem" :src="'./assets/emblem.png'" alt="" />
      <h1 class="brand-title big">EPIC JOURNEY</h1>
      <div class="brand-sub big">Trails of Four Realms</div>
      <p class="title-line">The Gods are watching. The {{ PRIZE.name }} awaits.</p>
      <div class="menu">
        <button class="btn-gold big" @click="ui.view = 'heroes'">⚔️ Begin the Journey</button>
        <button class="btn-dark" @click="openStory">📜 Game Lore</button>
        <button class="btn-dark" @click="ui.view = 'realms'">🗺️ Realm Atlas</button>
        <button class="btn-dark" @click="ui.view = 'howto'">👑 How to Win</button>
      </div>
    </div>
  </div>

  <!-- GAME LORE -->
  <div v-else-if="ui.view === 'story'" class="intro epic">
    <div class="backdrop">
      <div class="bd-board" :style="{ backgroundImage: `url('./assets/board.jpg')` }"></div>
      <div class="bd-hero left" :style="{ backgroundImage: `url(${HEROES[page % HEROES.length].image})` }"></div>
      <div class="bd-hero right" :style="{ backgroundImage: `url(${HEROES[(page + 1) % HEROES.length].image})` }"></div>
      <div class="bd-embers"></div>
    </div>
    <div class="scroll" :key="page">
      <div class="scroll-ribbon">Game Lore</div>
      <div class="scroll-sub">Epic Journey: Trails of Four Realms</div>
      <div class="scroll-head">{{ LORE_PAGES[page].title }}</div>
      <template v-if="LORE_PAGES[page].realms">
        <div v-for="r in atlasRealms" :key="r.id" class="lore-realm" :style="{ '--rc': r.color }">
          <b>{{ r.icon }} {{ r.name }}</b>
          <span>{{ r.text }}</span>
        </div>
      </template>
      <p v-for="(t, i) in LORE_PAGES[page].text" :key="i" class="lore-p" :style="{ animationDelay: `${i * 0.6}s` }">{{ t }}</p>
      <p v-if="LORE_PAGES[page].finale" class="finale" :style="{ animationDelay: `${LORE_PAGES[page].text.length * 0.6 + 0.4}s` }">
        <span class="orn">✦</span>{{ LORE_PAGES[page].finale }}<span class="orn">✦</span>
      </p>
      <div class="scroll-nav">
        <span class="dots"><i v-for="(p, i) in LORE_PAGES" :key="i" :class="{ on: i === page }"></i></span>
        <button class="btn-link" @click="ui.view = 'title'">Skip</button>
        <button class="btn-gold" @click="nextPage">{{ page < LORE_PAGES.length - 1 ? 'Next ›' : 'Finish' }}</button>
      </div>
    </div>
  </div>

  <!-- REALM ATLAS -->
  <div v-else-if="ui.view === 'realms'" class="intro atlas-page">
    <h2 class="screen-title">Realm Atlas</h2>
    <p class="atlas-intro">Every realm is a piece of a different Earth of the multiverse — now crashing together into one world. Choose a realm to explore it.</p>
    <div class="atlas">
      <button v-for="r in atlasRealms" :key="r.id" class="atlas-card" :style="{ '--rc': r.color }" @click="showRealm(r.id)">
        <div class="atlas-art" :style="artStyle(r.id)"><span class="atlas-name">{{ r.name }}</span></div>
        <div class="atlas-body">
          <div class="atlas-tag">{{ r.tagline }}</div>
          <div class="atlas-earth">🌍 {{ r.earth }}</div>
          <div class="atlas-heroes">
            <div v-for="h in realmHero(r.id)" :key="h.id" class="atlas-hero">
              <span class="av" :style="{ backgroundImage: `url(${h.image})` }"></span>
              <span><b>{{ h.name }}</b><br /><small>{{ h.title }}</small></span>
            </div>
            <div class="atlas-hero soon"><span class="av">?</span><span><b>New champion</b><br /><small>coming soon</small></span></div>
          </div>
          <div class="explore">Explore ›</div>
        </div>
      </button>
    </div>

    <h3 class="soon-title">Coming soon — new Earths</h3>
    <div class="future">
      <div v-for="r in FUTURE_REALMS" :key="r.id" class="future-card" :style="{ '--rc': r.color }">
        <div class="future-art" :style="artStyle(r.id)">
          <span v-if="!hasArt[r.id]" class="future-icon">{{ r.icon }}</span>
          <span class="soon-badge">Coming soon</span>
        </div>
        <b>{{ r.name }}</b>
        <small>{{ r.tagline }}</small>
      </div>
    </div>
    <div class="physical">🎲 <b>Real board game edition — coming soon.</b> Build your own world: add the realms you love, one board piece at a time.</div>
    <button class="btn-gold" @click="ui.view = 'title'">‹ Back</button>
  </div>

  <!-- ONE REALM -->
  <div v-else-if="ui.view === 'realm' && detail" class="realm-page" :style="{ '--rc': detail.color }">
    <div class="realm-hero-art" :style="artStyle(detail.id)">
      <div class="realm-hero-shade"></div>
      <div class="realm-hero-text">
        <div class="realm-kicker">{{ detail.icon }} {{ detail.earth }}</div>
        <h1>{{ detail.name }}</h1>
        <div class="realm-tagline">{{ detail.tagline }}</div>
      </div>
    </div>
    <div class="realm-content">
      <section class="realm-col">
        <h3>The realm</h3>
        <p>{{ detail.text }}</p>
        <p class="god">✨ Watched over by <b>{{ detail.god }}</b></p>
        <h3>Realm cards</h3>
        <div class="realm-cards">
          <CardView v-for="c in realmCards(detail.id)" :key="c.id" :card="c" size="sm" />
        </div>
      </section>
      <section class="realm-col">
        <h3>Champions</h3>
        <div v-for="h in realmHero(detail.id)" :key="h.id" class="champ">
          <div class="champ-img" :style="{ backgroundImage: `url(${h.image})` }"></div>
          <div>
            <div class="champ-name">{{ h.name }} <small>{{ h.title }}</small></div>
            <p class="champ-quote">{{ h.quote }}</p>
            <ul><li v-for="a in h.abilities" :key="a">{{ a }}</li></ul>
          </div>
        </div>
        <div class="champ soon"><div class="champ-img q">?</div><div><div class="champ-name">New champion</div><p>Another hero from this realm is coming soon.</p></div></div>
      </section>
    </div>
    <div class="realm-nav">
      <button class="btn-dark" @click="ui.view = 'realms'">‹ All realms</button>
      <button class="btn-gold" @click="ui.view = 'heroes'">⚔️ Begin the Journey</button>
    </div>
  </div>

  <!-- HOW TO WIN -->
  <div v-else-if="ui.view === 'howto'" class="intro epic howto">
    <div class="backdrop">
      <div class="bd-board" :style="{ backgroundImage: `url('./assets/board.jpg')` }"></div>
      <div class="bd-hero left" :style="{ backgroundImage: `url(${HEROES[2].image})` }"></div>
      <div class="bd-hero right" :style="{ backgroundImage: `url(${HEROES[3].image})` }"></div>
      <div class="bd-embers"></div>
    </div>
    <h2 class="screen-title">How to Win</h2>
    <div class="goal">
      <span class="goal-gem">{{ PRIZE.icon }}</span>
      <div>
        <div class="goal-kicker">Your goal</div>
        <div class="goal-text">Seize the {{ PRIZE.name }} and survive the Final Lap.</div>
      </div>
    </div>
    <div class="journey">
      <div class="journey-line"></div>
      <div v-for="(s, i) in HOW_TO_WIN" :key="i" class="jstep" :style="{ animationDelay: `${0.15 + i * 0.18}s` }">
        <div class="medal"><span class="medal-icon">{{ s.icon }}</span><span class="medal-num">{{ i + 1 }}</span></div>
        <div class="jtitle">{{ s.title }}</div>
        <p>{{ s.text }}</p>
      </div>
    </div>
    <div class="howto-nav">
      <button class="btn-dark" @click="ui.view = 'title'">‹ Back</button>
      <button class="btn-gold" @click="ui.view = 'heroes'">⚔️ Begin the Journey</button>
    </div>
  </div>

  <!-- HERO SELECT -->
  <div v-else class="heroes-wrap">
    <div class="backdrop fixed"><div class="bd-board" :style="{ backgroundImage: `url('./assets/board.jpg')` }"></div><div class="bd-embers"></div></div>
    <button class="btn-link back-title" @click="ui.view = 'title'">‹ Title</button>
    <SetupScreen />
  </div>
</template>

<style scoped>
.intro {
  min-height: 100vh; padding: 40px 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
  text-align: center; position: relative; overflow: hidden;
}
/* loading */
.loading { background: radial-gradient(circle at 50% 40%, #2a1a3e, #0a0612 70%); }
.load-emblem { width: 200px; animation: glow 2.4s ease-in-out infinite alternate; }
@keyframes glow { from { filter: drop-shadow(0 0 10px #e9b44c66); transform: scale(0.97); } to { filter: drop-shadow(0 0 40px #e9b44c); transform: scale(1.03); } }
.bar { width: min(420px, 80vw); height: 10px; border-radius: 99px; background: #ffffff18; border: 1px solid #e9b44c66; overflow: hidden; }
.fill { height: 100%; background: linear-gradient(90deg, #8a5517, #ffd98a); transition: width 0.3s; }
.load-text { color: #b9a37f; font-family: 'Cinzel', serif; }
.tip { color: #f3e6cf; max-width: 520px; font-size: 0.95rem; opacity: 0.9; }

/* title */
.title { background-size: cover; background-position: center; }
.title-shade { position: absolute; inset: 0; background: radial-gradient(circle, #0008 10%, #000d 75%); }
.title-box { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.title-emblem { width: 190px; filter: drop-shadow(0 0 30px #e9b44c88); animation: glow 3s ease-in-out infinite alternate; }
.brand-title.big { font-size: clamp(2.6rem, 6vw, 4.6rem); }
.brand-sub.big { font-size: clamp(1rem, 2vw, 1.4rem); letter-spacing: 6px; }
.title-line { color: #f3e6cf; font-style: italic; text-shadow: 0 2px 6px #000; margin: 6px 0 14px; }
.menu { display: flex; flex-direction: column; gap: 10px; width: min(320px, 80vw); }
.menu .btn-dark { padding: 12px; font-family: 'Cinzel', serif; font-weight: 700; background: #1b120bdd; }
.menu .btn-dark:hover { border-color: #e9b44c; }

/* story scroll */
.scroll-bg { background: radial-gradient(circle at 50% 30%, #2a1a0e, #0a0604 75%); }
.scroll {
  width: min(760px, 94vw); padding: 36px 44px 24px; text-align: left; color: #3a2408;
  background: radial-gradient(ellipse at center, #f3dfb0, #d9b97a 70%, #b48a48);
  border-radius: 12px; box-shadow: 0 0 0 4px #6b4210, 0 0 60px #e9b44c55, inset 0 0 60px #8a551766;
  animation: unroll 0.5s ease-out;
}
@keyframes unroll { from { transform: scaleY(0.2); opacity: 0; } to { transform: none; opacity: 1; } }
.scroll-head { text-align: center; font: 900 2rem 'Cinzel', serif; color: #4a2a06; margin-bottom: 14px; }
.lore-p { font-size: 1.15rem; line-height: 1.6; margin: 0 0 12px; opacity: 0; animation: fadein 0.8s forwards; }
@keyframes fadein { to { opacity: 1; } }
.lore-realm { display: flex; flex-direction: column; margin-bottom: 12px; font-size: 1.05rem; line-height: 1.5; border-left: 5px solid var(--rc); padding-left: 12px; }
.lore-realm b { font-family: 'Cinzel', serif; color: #2a1604; }
.scroll-nav { display: flex; align-items: center; gap: 14px; justify-content: flex-end; margin-top: 18px; }
.scroll-nav .btn-link { color: #6b4210; margin: 0; }
.dots { margin-right: auto; display: flex; gap: 6px; }
.dots i { width: 9px; height: 9px; border-radius: 50%; background: #8a551766; }
.dots i.on { background: #6b4210; }

/* atlas */
.screen-title { font: 900 2.2rem 'Cinzel', serif; color: #ffd98a; margin: 0; }
.atlas-intro { max-width: 760px; color: #f3e6cf; margin: -6px 0 4px; }
.atlas-card { padding: 0; cursor: pointer; transition: transform 0.15s, box-shadow 0.15s; color: #f3e6cf; font: inherit; }
.atlas-card:hover { transform: translateY(-4px); box-shadow: 0 0 34px color-mix(in srgb, var(--rc) 55%, transparent); }
.atlas-earth { font-size: 0.88rem; color: #f3e6cf; margin: 6px 0 10px; font-style: italic; }
.explore { text-align: right; font: 700 0.9rem 'Cinzel', serif; color: var(--rc); margin-top: 8px; }
.soon-title { font: 900 1.4rem 'Cinzel', serif; color: #ffd98a; margin: 18px 0 0; }
.future { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; width: min(1000px, 96vw); }
.future-card { display: flex; flex-direction: column; gap: 4px; text-align: center; color: #f3e6cf; }
.future-card b { font-family: 'Cinzel', serif; color: var(--rc); }
.future-card small { color: #b9a37f; }
.future-art {
  position: relative; aspect-ratio: 1; border-radius: 12px; border: 2px dashed var(--rc); overflow: hidden; display: grid; place-items: center;
  background: radial-gradient(circle, color-mix(in srgb, var(--rc) 35%, #120d0a), #0a0604 75%); filter: saturate(0.85);
}
.future-icon { font-size: 4rem; filter: drop-shadow(0 0 16px var(--rc)); }
.soon-badge { position: absolute; top: 10px; right: -34px; transform: rotate(35deg); background: #e9b44c; color: #2a1704; font: 900 0.7rem 'Cinzel', serif; padding: 3px 40px; }
.physical { max-width: 760px; padding: 12px 18px; border: 1px solid #e9b44c88; border-radius: 12px; background: #1b120bdd; color: #f3e6cf; }

/* one realm */
.realm-page { min-height: 100vh; color: #f3e6cf; padding-bottom: 30px; }
.realm-hero-art { position: relative; height: 46vh; min-height: 280px; background-size: cover; background-position: center; }
.realm-hero-shade { position: absolute; inset: 0; background: linear-gradient(transparent 30%, #120d0a 98%); }
.realm-hero-text { position: absolute; left: 0; right: 0; bottom: 20px; text-align: center; }
.realm-hero-text h1 { font: 900 clamp(2.4rem, 5vw, 4rem) 'Cinzel', serif; color: var(--rc); margin: 4px 0; text-shadow: 0 3px 10px #000, 0 0 30px color-mix(in srgb, var(--rc) 50%, transparent); }
.realm-kicker { font-style: italic; text-shadow: 0 2px 6px #000; }
.realm-tagline { font: 700 1.1rem 'Cinzel', serif; color: #ffd98a; text-shadow: 0 2px 6px #000; }
.realm-content { display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 24px; width: min(1100px, 94vw); margin: 10px auto 0; }
.realm-col h3 { font: 900 1.3rem 'Cinzel', serif; color: var(--rc); margin: 14px 0 8px; }
.realm-col p { line-height: 1.55; }
.realm-col .god { color: #b9a37f; }
.realm-cards { display: flex; gap: 12px; flex-wrap: wrap; }
.champ { display: flex; gap: 14px; background: #1b120bf2; border: 1px solid color-mix(in srgb, var(--rc) 60%, transparent); border-radius: 12px; padding: 12px; margin-bottom: 12px; }
.champ-img { width: 110px; height: 130px; flex: none; border-radius: 10px; background-size: cover; background-position: center 20%; border: 2px solid var(--rc); }
.champ-img.q { display: grid; place-items: center; font: 900 3rem 'Cinzel', serif; color: #b9a37f; border-style: dashed; background: #0006; }
.champ.soon { opacity: 0.55; }
.champ-name { font: 900 1.2rem 'Cinzel', serif; color: var(--rc); }
.champ-name small { font: 400 0.8rem 'Lato', sans-serif; color: #b9a37f; margin-left: 6px; }
.champ-quote { font-style: italic; color: #d8c7a6; margin: 4px 0; font-size: 0.9rem; }
.champ ul { margin: 4px 0 0; padding-left: 18px; font-size: 0.88rem; line-height: 1.4; }
.realm-nav { display: flex; gap: 12px; justify-content: center; margin-top: 18px; }
.atlas { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 18px; width: min(1000px, 96vw); }
.atlas-card { background: #1b120bf2; border: 2px solid var(--rc); border-radius: 14px; overflow: hidden; text-align: left; box-shadow: 0 0 20px color-mix(in srgb, var(--rc) 30%, transparent); }
.atlas-art { height: 200px; position: relative; }
.atlas-name {
  position: absolute; left: 0; right: 0; bottom: 0; padding: 30px 14px 10px; font: 900 1.4rem 'Cinzel', serif; color: var(--rc);
  background: linear-gradient(transparent, #000d); text-shadow: 0 2px 4px #000;
}
.atlas-body { padding: 12px 16px 16px; }
.atlas-tag { font-family: 'Cinzel', serif; color: #ffd98a; font-weight: 700; }
.atlas-body p { margin: 6px 0; line-height: 1.45; font-size: 0.92rem; }
.atlas-god { font-size: 0.85rem; color: #b9a37f; margin-bottom: 10px; }
.atlas-heroes { display: flex; gap: 10px; flex-wrap: wrap; }
.atlas-hero { display: flex; gap: 8px; align-items: center; font-size: 0.85rem; }
.atlas-hero .av { width: 42px; height: 42px; border-radius: 50%; background-size: cover; background-position: center 20%; border: 2px solid var(--rc); display: grid; place-items: center; font-weight: 900; color: #b9a37f; }
.atlas-hero.soon { opacity: 0.55; }
.atlas-hero.soon .av { border-style: dashed; background: #0006; }

/* epic backdrop (board + heroes + embers) */
.epic { isolation: isolate; }
.backdrop { position: absolute; inset: 0; z-index: -1; overflow: hidden; background: #0a0604; }
.backdrop.fixed { position: fixed; }
.bd-board {
  position: absolute; inset: -6%; background-position: center; background-size: cover;
  filter: blur(3px) brightness(0.45) saturate(1.2); animation: kenburns 40s ease-in-out infinite alternate;
}
@keyframes kenburns { from { transform: scale(1) rotate(0deg); } to { transform: scale(1.12) rotate(3deg); } }
.bd-hero {
  position: absolute; top: 0; bottom: 0; width: 36vw; background-size: cover; background-position: center 18%;
  opacity: 0.75; animation: drift 12s ease-in-out infinite alternate;
}
.bd-hero.left { left: 0; -webkit-mask: linear-gradient(90deg, #000 30%, transparent); mask: linear-gradient(90deg, #000 30%, transparent); }
.bd-hero.right { right: 0; -webkit-mask: linear-gradient(270deg, #000 30%, transparent); mask: linear-gradient(270deg, #000 30%, transparent); }
@keyframes drift { to { transform: translateY(-14px) scale(1.03); } }
.bd-embers {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    radial-gradient(2px 2px at 10% 90%, #ffb347, transparent), radial-gradient(2px 2px at 30% 80%, #ffd98a, transparent),
    radial-gradient(3px 3px at 55% 95%, #ff8a3d, transparent), radial-gradient(2px 2px at 75% 85%, #ffd98a, transparent),
    radial-gradient(2px 2px at 90% 92%, #ffb347, transparent), radial-gradient(3px 3px at 45% 70%, #ffcf6a, transparent);
  background-size: 100% 100%; animation: embers 9s linear infinite; opacity: 0.8;
}
@keyframes embers { from { transform: translateY(0); opacity: 0.9; } to { transform: translateY(-60vh); opacity: 0; } }
.epic::after { content: ''; position: absolute; inset: 0; z-index: -1; background: radial-gradient(ellipse at center, transparent 30%, #000c 100%); pointer-events: none; }

/* lore scroll extras */
.scroll { position: relative; }
.scroll-ribbon {
  position: absolute; top: -26px; left: 50%; transform: translateX(-50%); padding: 8px 46px;
  font: 900 1.6rem 'Cinzel Decorative', 'Cinzel', serif; color: #3a2006;
  background: linear-gradient(180deg, #c9965a, #8a5a2a); border: 2px solid #5a3410; border-radius: 10px;
  box-shadow: 0 6px 16px #000a, inset 0 0 12px #3a200688; white-space: nowrap;
}
.scroll-sub { text-align: center; font: 700 1rem 'Cinzel', serif; color: #6b4210; margin: 18px 0 4px; letter-spacing: 1px; }
.finale {
  margin: 18px 0 6px; text-align: center; opacity: 0; animation: finale 1.2s forwards;
  font: 900 1.45rem/1.45 'Cinzel Decorative', 'Cinzel', serif; color: #4a2404;
  text-shadow: 0 0 14px #ffcf6a, 0 1px 0 #fff5d6;
}
.finale .orn { color: #a8701c; margin: 0 10px; }
@keyframes finale { from { opacity: 0; transform: scale(0.94); letter-spacing: 4px; } to { opacity: 1; transform: none; letter-spacing: 0; } }

/* how to win — journey */
.howto { gap: 22px; }
.goal {
  display: flex; align-items: center; gap: 18px; padding: 14px 28px; border-radius: 16px;
  background: #1b120bdd; border: 2px solid #e9b44c; box-shadow: 0 0 30px #e9b44c55;
}
.goal-gem { font-size: 3.4rem; filter: drop-shadow(0 0 16px #7fe0ff); animation: drift 2.4s ease-in-out infinite alternate; }
.goal-kicker { font: 700 0.85rem 'Cinzel', serif; color: #b9a37f; letter-spacing: 3px; text-transform: uppercase; text-align: left; }
.goal-text { font: 900 1.5rem 'Cinzel Decorative', 'Cinzel', serif; color: #ffd98a; text-align: left; }
.journey { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; width: min(1300px, 96vw); }
@media (max-width: 1000px) { .journey { grid-template-columns: repeat(3, 1fr); } .journey-line { display: none; } }
.journey-line {
  position: absolute; left: 8%; right: 8%; top: 52px; height: 4px; border-radius: 4px;
  background: repeating-linear-gradient(90deg, #ffd98a 0 14px, transparent 14px 26px); filter: drop-shadow(0 0 6px #ffcf6a);
  animation: march 1.2s linear infinite;
}
@keyframes march { to { background-position: 26px 0; } }
.jstep { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; opacity: 0; animation: rise 0.6s forwards; }
@keyframes rise { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
.medal {
  position: relative; width: 104px; height: 104px; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(circle at 38% 32%, #fffdf2, #ece3c8 45%, #a99d80); border: 5px solid #e2a948;
  box-shadow: 0 0 0 3px #2a1806, 0 0 24px #ffcf6a88, inset 0 -8px 14px #0005;
}
.medal-icon { font-size: 2.6rem; }
.medal-num {
  position: absolute; bottom: -6px; right: -6px; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
  font: 900 1rem 'Cinzel', serif; color: #2a1704; background: linear-gradient(#ffe9ae, #e9b44c); border: 2px solid #6b4210;
}
.jtitle { margin-top: 12px; font: 900 1.05rem 'Cinzel', serif; color: #ffd98a; text-shadow: 0 2px 4px #000; }
.jstep p { margin: 6px 0 0; font-size: 0.9rem; line-height: 1.45; color: #f3e6cf; text-shadow: 0 1px 3px #000; }
.howto-nav { display: flex; gap: 12px; }

/* how to win (old) */
.steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px; width: min(1100px, 96vw); text-align: left; }
.step { display: flex; gap: 14px; background: #1b120bf2; border: 1px solid #e9b44c55; border-radius: 12px; padding: 14px 16px; }
.step-icon { font-size: 2rem; }
.step b { font-family: 'Cinzel', serif; color: #ffd98a; }
.step p { margin: 4px 0 0; line-height: 1.45; font-size: 0.92rem; }

.heroes-wrap { position: relative; isolation: isolate; }
.back-title { position: absolute; top: 14px; left: 18px; z-index: 2; }
@media (prefers-reduced-motion: reduce) { .load-emblem, .title-emblem, .scroll, .lore-p, .finale, .jstep, .bd-board, .bd-hero, .bd-embers, .journey-line, .goal-gem { animation: none; opacity: 1; } }
</style>
