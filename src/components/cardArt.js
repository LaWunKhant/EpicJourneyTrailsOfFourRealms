// ============================================================
//  Card illustrations drawn in code (SVG), one per card id.
//  Used by CardView.vue when there is no painted picture in
//  public/assets/cards/<card-id>.jpg. Looks only, no rules.
//  Every picture uses a 200 x 140 canvas; the centre is always visible.
// ============================================================

// ---------- small helpers ----------

/** Repeatable random numbers, so a card looks the same every time. */
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const f = (n) => Math.round(n * 10) / 10

/** Shared gradients and blurs. */
const DEFS = `
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.5"/></filter>
<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.4"/></filter>
<filter id="haze" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>
<linearGradient id="gold" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#fff4c8"/><stop offset=".35" stop-color="#e9b44c"/><stop offset=".7" stop-color="#8a5517"/><stop offset="1" stop-color="#f3c86a"/></linearGradient>
<radialGradient id="goldR" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff6d2"/><stop offset=".4" stop-color="#eebd55"/><stop offset=".85" stop-color="#9a6219"/><stop offset="1" stop-color="#5e3809"/></radialGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f5f8"/><stop offset=".4" stop-color="#8d99a8"/><stop offset=".7" stop-color="#3b434e"/><stop offset="1" stop-color="#b9c3cf"/></linearGradient>
<linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e8476"/><stop offset=".5" stop-color="#564d43"/><stop offset="1" stop-color="#241f1a"/></linearGradient>
<radialGradient id="rock" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b0a291"/><stop offset=".5" stop-color="#5a4f45"/><stop offset="1" stop-color="#1c1714"/></radialGradient>
<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2e14"/><stop offset=".5" stop-color="#a06e3c"/><stop offset="1" stop-color="#3e2610"/></linearGradient>
<linearGradient id="leafG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2ffc4"/><stop offset=".45" stop-color="#58b464"/><stop offset="1" stop-color="#1c5326"/></linearGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
`

/** Wraps a picture: background glow, the drawing, then a dark vignette. */
function scene({ bg, cx = 0.5, cy = 0.45, defs = '', body }) {
  const [a, b, c] = bg
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice">
<defs>${DEFS}<radialGradient id="bg" cx="${cx}" cy="${cy}" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>${defs}</defs>
<rect width="200" height="140" fill="url(#bg)"/>${body}<rect width="200" height="140" fill="url(#vig)"/></svg>`
}

/** Thin light beams fanning out from one point. */
function rays(cx, cy, n, len, color, opacity) {
  let s = ''
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const w = 0.07
    s += `<path d="M${cx} ${cy}L${f(cx + Math.cos(a - w) * len)} ${f(cy + Math.sin(a - w) * len)}L${f(cx + Math.cos(a + w) * len)} ${f(cy + Math.sin(a + w) * len)}Z"/>`
  }
  return `<g fill="${color}" opacity="${opacity}">${s}</g>`
}

/** Floating specks of light. */
function motes(n, seed, color, x0, x1, y0, y1, rMax = 1.6) {
  const r = rng(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${f(x0 + r() * (x1 - x0))}" cy="${f(y0 + r() * (y1 - y0))}" r="${f(0.4 + r() * rMax)}" opacity="${f(0.3 + r() * 0.7)}"/>`
  }
  return `<g fill="${color}">${s}</g>`
}

/** A four-pointed twinkle. */
function sparkle(x, y, s, color = '#fff') {
  const k = s * 0.22
  return `<path fill="${color}" d="M${x} ${y - s}L${x + k} ${y - k}L${x + s} ${y}L${x + k} ${y + k}L${x} ${y + s}L${x - k} ${y + k}L${x - s} ${y}L${x - k} ${y - k}Z"/>`
}

/** A leaf pointing along its rotation. */
function leaf(x, y, rot, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C4 -6 14 -6 20 0C14 6 4 6 0 0Z" fill="url(#leafG)"/><path d="M1 0L18 0" stroke="#1d4a22" stroke-width=".7"/></g>`
}

/** A rough boulder. */
function boulder(x, y, r, seed, rot = 0) {
  const rnd = rng(seed)
  const pts = []
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2
    const k = r * (0.78 + rnd() * 0.3)
    pts.push(`${f(Math.cos(a) * k)} ${f(Math.sin(a) * k)}`)
  }
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${pts.join('L')}Z" fill="url(#rock)" stroke="#120e0b" stroke-width=".8"/><path d="M${f(-r * 0.4)} ${f(-r * 0.2)}L${f(r * 0.05)} ${f(r * 0.1)}L${f(r * 0.1)} ${f(r * 0.5)}" stroke="#1a1410" stroke-width=".8" fill="none"/></g>`
}

// ---------- POWER cards ----------

function healingHerbs() {
  const leaves = [
    leaf(84, 54, -120, 0.9), leaf(116, 48, -60, 0.9), leaf(100, 40, -90, 0.8),
    leaf(72, 70, -160, 0.85), leaf(130, 68, -20, 0.85),
    leaf(92, 70, -140, 0.7), leaf(108, 64, -40, 0.7), leaf(100, 58, -105, 0.6), leaf(100, 58, -75, 0.6),
  ].join('')
  return scene({
    bg: ['#3d8a5c', '#12301f', '#050b07'], cy: 0.5,
    body: `
<ellipse cx="100" cy="76" rx="58" ry="42" fill="#9dffb8" opacity=".25" filter="url(#haze)"/>
${rays(100, 78, 16, 110, '#c8ffd8', 0.07)}
<ellipse cx="100" cy="138" rx="56" ry="6" fill="#000" opacity=".6"/>
<path d="M82 126L118 126L124 138L76 138Z" fill="url(#stone)"/>
<ellipse cx="100" cy="90" rx="50" ry="9" fill="#7d7366" stroke="#2a241e"/>
<ellipse cx="100" cy="90" rx="44" ry="6.5" fill="#142014"/>
<ellipse cx="100" cy="90" rx="30" ry="4" fill="#8dff9f" opacity=".5" filter="url(#soft)"/>
<g stroke="#3f8f45" stroke-width="2.2" fill="none" stroke-linecap="round">
<path d="M100 94Q96 72 84 54"/><path d="M100 94Q104 68 116 48"/><path d="M100 94Q100 66 100 40"/>
<path d="M100 94Q88 80 72 70"/><path d="M100 94Q114 80 130 68"/></g>
${leaves}
<path d="M50 90Q100 108 150 90Q150 124 100 128Q50 124 50 90Z" fill="url(#stone)" stroke="#1c1814"/>
<path d="M50 90Q100 108 150 90" stroke="#b4a693" stroke-width="2" fill="none"/>
<path d="M58 108L66 102L74 108L82 102L90 108L98 102L106 108L114 102L122 108L130 102L138 108L143 104" stroke="#e9b44c" stroke-width="1.3" fill="none" opacity=".75"/>
<circle cx="100" cy="116" r="3" fill="#e9b44c" opacity=".8"/>
${motes(26, 11, '#c9ffd2', 40, 160, 10, 90, 1.4)}
${sparkle(70, 40, 4, '#eaffef')}${sparkle(138, 34, 3, '#eaffef')}`,
  })
}

function elixirOfLife() {
  return scene({
    bg: ['#2a7f8f', '#0c2a33', '#03080b'],
    defs: `
<radialGradient id="glass" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#e8ffff" stop-opacity=".08"/><stop offset=".8" stop-color="#bff" stop-opacity=".2"/><stop offset="1" stop-color="#e6ffff" stop-opacity=".55"/></radialGradient>
<radialGradient id="liquid" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#e4fffb"/><stop offset=".4" stop-color="#36e3d1"/><stop offset="1" stop-color="#086b73"/></radialGradient>
<clipPath id="flask"><circle cx="100" cy="88" r="28.5"/></clipPath>`,
    body: `
<circle cx="100" cy="86" r="46" fill="#5ff7e6" opacity=".3" filter="url(#haze)"/>
${rays(100, 86, 14, 110, '#bffcf4', 0.06)}
<rect x="0" y="118" width="200" height="22" fill="url(#wood)" opacity=".7"/>
<rect x="0" y="118" width="200" height="1.5" fill="#d9a066" opacity=".5"/>
<ellipse cx="100" cy="120" rx="34" ry="5" fill="#000" opacity=".6"/>
<ellipse cx="100" cy="122" rx="26" ry="3" fill="#5ff7e6" opacity=".35" filter="url(#soft)"/>
<g clip-path="url(#flask)">
<path d="M68 84Q84 78 100 84Q116 90 132 84L132 120L68 120Z" fill="url(#liquid)"/>
<circle cx="100" cy="100" r="13" fill="#effffd" opacity=".55" filter="url(#soft)"/>
<g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".7"><circle cx="90" cy="102" r="2"/><circle cx="108" cy="96" r="1.4"/><circle cx="98" cy="92" r="1"/><circle cx="112" cy="108" r="2.4"/></g>
</g>
<rect x="92" y="46" width="16" height="24" fill="url(#glass)" stroke="#bff" stroke-opacity=".5" stroke-width=".8"/>
<circle cx="100" cy="88" r="30" fill="url(#glass)" stroke="#c8ffff" stroke-opacity=".7" stroke-width="1"/>
<rect x="89.5" y="61" width="21" height="5" rx="2" fill="url(#gold)"/>
<rect x="89" y="42" width="22" height="5" rx="2.5" fill="url(#gold)"/>
<rect x="93" y="31" width="14" height="12" rx="2" fill="#8a5a2e" stroke="#3e2410" stroke-width=".8"/>
<path d="M95 35H105M95 39H105" stroke="#5a3818" stroke-width=".7"/>
<path d="M80 74Q74 86 80 100" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".75"/>
<circle cx="84" cy="105" r="1.5" fill="#fff" opacity=".7"/>
<rect x="95" y="49" width="2.5" height="16" rx="1" fill="#fff" opacity=".5"/>
${motes(22, 7, '#c6fff8', 50, 150, 20, 110, 1.3)}
${sparkle(64, 52, 5, '#e9fffc')}${sparkle(140, 62, 3.5, '#e9fffc')}${sparkle(130, 34, 2.5, '#e9fffc')}`,
  })
}

/** An arrow from (x1,y1) pointing at (x2,y2), snapped off at the tip. */
function arrow(x1, y1, x2, y2, shaft = '#6b4a2a', head = '#9aa3ad') {
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const len = Math.hypot(x2 - x1, y2 - y1)
  return `<g transform="translate(${x2} ${y2}) rotate(${f(a)})">
<path d="M${f(-len)} 0L-7 0" stroke="${shaft}" stroke-width="1.8"/>
<path d="M0 0L-8 -3.5L-6 0L-8 3.5Z" fill="${head}"/>
<path d="M${f(-len)} 0L${f(-len - 6)} -4L${f(-len + 6)} -4L${f(-len + 10)} 0L${f(-len + 6)} 4L${f(-len - 6)} 4Z" fill="#c9c1b0" opacity=".85"/></g>`
}

function shieldOfFaith() {
  let sun = ''
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const p = (r, d) => `${f(100 + Math.cos(a + d) * r)} ${f(66 + Math.sin(a + d) * r)}`
    sun += `<path d="M${p(11, -0.16)}L${p(19, 0)}L${p(11, 0.16)}Z"/>`
  }
  return scene({
    bg: ['#3a6ea8', '#10203a', '#04070e'], cy: 0.4,
    defs: `
<linearGradient id="blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fb6ea"/><stop offset=".45" stop-color="#1f4f8a"/><stop offset="1" stop-color="#0b1d3a"/></linearGradient>
<radialGradient id="dome" cx=".5" cy=".55" r=".5"><stop offset=".6" stop-color="#ffe9a0" stop-opacity="0"/><stop offset=".95" stop-color="#ffe9a0" stop-opacity=".35"/><stop offset="1" stop-color="#fff6cf" stop-opacity=".7"/></radialGradient>`,
    body: `
${rays(100, 64, 20, 130, '#ffe7a0', 0.08)}
<ellipse cx="100" cy="74" rx="66" ry="60" fill="url(#dome)"/>
<ellipse cx="100" cy="74" rx="66" ry="60" fill="none" stroke="#fff1b8" stroke-width="3" opacity=".7" filter="url(#soft)"/>
${arrow(-10, 32, 39, 52)}${arrow(-12, 104, 37, 96)}${arrow(212, 44, 163, 58)}${arrow(214, 112, 162, 100)}
${sparkle(38, 52, 6, '#fff6d0')}${sparkle(36, 96, 5, '#fff6d0')}${sparkle(164, 58, 6, '#fff6d0')}${sparkle(163, 100, 5, '#fff6d0')}
<path d="M100 26L136 37Q138 86 100 115Q62 86 64 37Z" fill="#000" opacity=".5" transform="translate(3 4)" filter="url(#soft)"/>
<path d="M100 26L136 37Q138 86 100 115Q62 86 64 37Z" fill="url(#blue)" stroke="url(#gold)" stroke-width="4.5"/>
<path d="M100 34L128 43Q129 82 100 106Q71 82 72 43Z" fill="none" stroke="#e9b44c" stroke-width="1" opacity=".7"/>
<path d="M78 42Q74 70 86 92" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/>
<g fill="#f3c86a" stroke="#7a4a10" stroke-width=".5">${sun}</g>
<circle cx="100" cy="66" r="10" fill="url(#goldR)" stroke="#7a4a10" stroke-width=".8"/>
<circle cx="100" cy="66" r="4" fill="#fff6d2"/>
${motes(20, 21, '#fff2c0', 30, 170, 10, 130, 1.2)}`,
  })
}

function swiftWind() {
  const swoosh = (d, w, o) => `<path d="${d}" stroke="url(#wind)" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${o}"/>`
  const r = rng(5)
  let leaves = ''
  for (let i = 0; i < 9; i++) leaves += leaf(f(30 + r() * 150), f(20 + r() * 100), f(r() * 360), f(0.35 + r() * 0.35))
  return scene({
    bg: ['#6a9fc8', '#173049', '#050a12'], cx: 0.55,
    defs: `<linearGradient id="wind" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#eaf6ff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    body: `
<ellipse cx="110" cy="70" rx="60" ry="34" fill="#cfe9ff" opacity=".25" filter="url(#haze)"/>
<g filter="url(#glow)" opacity=".7">
${swoosh('M0 92C60 60 120 122 200 70', 7, 1)}${swoosh('M0 56C50 36 110 88 200 36', 6, 1)}</g>
${swoosh('M0 92C60 60 120 122 200 70', 3, 1)}
${swoosh('M0 56C50 36 110 88 200 36', 2.6, 0.95)}
${swoosh('M10 118C70 98 130 132 200 100', 2, 0.7)}
${swoosh('M0 28C60 14 120 40 190 12', 1.4, 0.6)}
<path d="M134 70C134 42 74 40 72 68C70 92 112 96 114 76C115 62 96 60 94 70" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
<path d="M134 70C134 42 74 40 72 68C70 92 112 96 114 76" stroke="#bfe4ff" stroke-width="8" fill="none" opacity=".35" filter="url(#glow)"/>
${leaves}
${motes(40, 9, '#f3dcaa', 0, 200, 20, 130, 0.9)}`,
  })
}

function warChariot() {
  const wheel = (cx, o) => {
    let spokes = ''
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2
      spokes += `<path d="M${cx} 92L${f(cx + Math.cos(a) * 28)} ${f(92 + Math.sin(a) * 28)}"/>`
    }
    return `<g opacity="${o}"><circle cx="${cx}" cy="92" r="31" fill="none" stroke="url(#gold)" stroke-width="6"/>
<circle cx="${cx}" cy="92" r="26" fill="none" stroke="#5e3809" stroke-width="1.4"/>
<g stroke="url(#gold)" stroke-width="3">${spokes}</g>
<circle cx="${cx}" cy="92" r="7" fill="url(#goldR)" stroke="#5e3809"/><circle cx="${cx}" cy="92" r="2.5" fill="#3a2208"/></g>`
  }
  return scene({
    bg: ['#e08a3e', '#5a2a10', '#0e0604'], cx: 0.72, cy: 0.35,
    defs: `<linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9563e"/><stop offset="1" stop-color="#4a0f08"/></linearGradient>`,
    body: `
<circle cx="150" cy="44" r="22" fill="#ffd88a" opacity=".7" filter="url(#soft)"/>
<circle cx="150" cy="44" r="36" fill="#ffb35a" opacity=".3" filter="url(#haze)"/>
<path d="M0 116L200 110L200 140L0 140Z" fill="#241207"/>
<g fill="#d9a066" filter="url(#haze)" opacity=".55"><ellipse cx="40" cy="112" rx="40" ry="16"/><ellipse cx="10" cy="98" rx="24" ry="14"/><ellipse cx="70" cy="122" rx="30" ry="10"/></g>
<g stroke="#fff3d6" stroke-linecap="round" opacity=".35"><path d="M0 70H40" stroke-width="1.4"/><path d="M6 84H48" stroke-width="1"/><path d="M0 100H30" stroke-width="1.6"/><path d="M14 60H44" stroke-width=".8"/></g>
${wheel(66, 0.14)}${wheel(80, 0.28)}
<path d="M95 92L200 78" stroke="url(#wood)" stroke-width="4"/>
<path d="M60 64L132 64Q152 60 156 32Q144 42 134 44L72 50Q60 53 60 64Z" fill="url(#red)" stroke="url(#gold)" stroke-width="2.2"/>
<path d="M70 58Q100 52 132 54" stroke="#e9b44c" stroke-width="1" fill="none" stroke-dasharray="3 2"/>
<circle cx="142" cy="46" r="3.5" fill="url(#goldR)"/>
${wheel(96, 1)}
${motes(24, 31, '#ffdca0', 0, 120, 60, 135, 1.2)}`,
  })
}

function fortuneCoin() {
  let sunRays = ''
  let dots = ''
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const p = (r, d) => `${f(Math.cos(a + d) * r)} ${f(Math.sin(a + d) * r)}`
    sunRays += `<path d="M${p(11, -0.18)}L${p(19.5, 0)}L${p(11, 0.18)}Z"/>`
  }
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2
    dots += `<circle cx="${f(Math.cos(a) * 25.5)}" cy="${f(Math.sin(a) * 27.5)}" r=".9"/>`
  }
  return scene({
    bg: ['#b8842e', '#3a240c', '#0b0703'],
    body: `
${rays(100, 70, 22, 130, '#ffe08a', 0.09)}
<circle cx="100" cy="70" r="44" fill="#ffd16a" opacity=".3" filter="url(#haze)"/>
<path d="M30 130Q100 -20 170 130" stroke="#ffe39a" stroke-width="1.2" fill="none" stroke-dasharray="2 5" opacity=".5"/>
<g transform="translate(100 70) rotate(-18)">
<ellipse cx="5" cy="3" rx="32" ry="34" fill="#5e3809"/>
<ellipse cx="3" cy="1.5" rx="32" ry="34" fill="#9a6219"/>
<ellipse rx="32" ry="34" fill="url(#goldR)" stroke="#7a4a10" stroke-width="1"/>
<ellipse rx="28" ry="30" fill="none" stroke="#8a5517" stroke-width="1.4"/>
<g fill="#7a4a10">${dots}</g>
<g fill="#f6cf74" stroke="#7a4a10" stroke-width=".6">${sunRays}</g>
<circle r="10" fill="url(#gold)" stroke="#7a4a10"/>
<circle cx="-3.5" cy="-2" r="1.2" fill="#6b3d0c"/><circle cx="3.5" cy="-2" r="1.2" fill="#6b3d0c"/>
<path d="M-4 3Q0 6.5 4 3" stroke="#6b3d0c" stroke-width="1" fill="none"/>
<path d="M-24 -14Q-18 -28 -4 -31" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/>
</g>
${sparkle(54, 38, 6, '#fff3c8')}${sparkle(146, 96, 5, '#fff3c8')}${sparkle(140, 30, 3, '#fff3c8')}${sparkle(60, 106, 3, '#fff3c8')}
${motes(26, 41, '#ffe7a8', 20, 180, 10, 130, 1.2)}`,
  })
}

function trapBreaker() {
  const link = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="10" ry="5.5" fill="none" stroke="#1b2028" stroke-width="5"/><ellipse rx="10" ry="5.5" fill="none" stroke="url(#steel)" stroke-width="3.2"/></g>`
  let chain = ''
  for (let x = 4; x <= 74; x += 15) chain += link(x, 68 + (x - 4) * 0.08, 6)
  for (let x = 128; x <= 200; x += 15) chain += link(x, 74 - (x - 128) * 0.08, -6)
  let sparks = ''
  const r = rng(77)
  for (let i = 0; i < 18; i++) {
    const a = r() * Math.PI * 2
    const l1 = 8 + r() * 6
    const l2 = l1 + 8 + r() * 20
    sparks += `<path d="M${f(100 + Math.cos(a) * l1)} ${f(70 + Math.sin(a) * l1)}L${f(100 + Math.cos(a) * l2)} ${f(70 + Math.sin(a) * l2)}"/>`
  }
  return scene({
    bg: ['#3b6f9a', '#132538', '#04080d'],
    defs: `<linearGradient id="bronze" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".5" stop-color="#b06a2a"/><stop offset="1" stop-color="#4a250c"/></linearGradient>`,
    body: `
<circle cx="100" cy="70" r="34" fill="#ffc46a" opacity=".45" filter="url(#haze)"/>
${chain}
<g transform="translate(86 66) rotate(28)"><path d="M-9 -5A10 5.5 0 1 1 6 4" fill="none" stroke="url(#steel)" stroke-width="3.2"/></g>
<g transform="translate(116 78) rotate(-34)"><path d="M9 5A10 5.5 0 1 1 -6 -4" fill="none" stroke="url(#steel)" stroke-width="3.2"/></g>
<g stroke="#ffcf6e" stroke-width="1.2" stroke-linecap="round">${sparks}</g>
<circle cx="100" cy="70" r="9" fill="#fff4d6" filter="url(#soft)"/>
${sparkle(100, 70, 16, '#fffbe8')}
<path d="M58 136L106 66" stroke="#000" stroke-width="8" opacity=".4" filter="url(#soft)"/>
<path d="M58 136L106 66Q112 56 104 50" stroke="url(#bronze)" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M60 130L102 70" stroke="#fff1d6" stroke-width="1" opacity=".55"/>
${motes(18, 3, '#ffd88a', 60, 140, 30, 110, 1.1)}`,
  })
}

function shadowSwap() {
  let swirl = ''
  for (let i = 0; i < 6; i++) {
    swirl += `<ellipse cx="100" cy="72" rx="${12 + i * 11}" ry="${7 + i * 7}" fill="none" stroke="#c9a2ff" stroke-width="${2.2 - i * 0.25}" stroke-dasharray="${20 + i * 8} ${10 + i * 6}" opacity="${f(0.85 - i * 0.12)}" transform="rotate(${i * 27} 100 72)"/>`
  }
  const figure = (x, rim) => {
    const d = `M${x - 8} 52Q${x - 10} 34 ${x} 32Q${x + 10} 34 ${x + 8} 52Q${x + 18} 56 ${x + 18} 66Q${x + 20} 86 ${x + 24} 106L${x - 24} 106Q${x - 20} 86 ${x - 18} 66Q${x - 18} 56 ${x - 8} 52Z`
    return `<g><path d="${d}" fill="${rim}" opacity=".55" filter="url(#glow)"/>
<path d="${d}" fill="#07040e" stroke="${rim}" stroke-width="1"/>
<ellipse cx="${x}" cy="45" rx="5" ry="6" fill="#000"/>
<circle cx="${x - 2.2}" cy="45" r="1" fill="${rim}"/><circle cx="${x + 2.2}" cy="45" r="1" fill="${rim}"/>
<path d="M${x - 6} 106L${x - 3} 70M${x + 6} 106L${x + 3} 70" stroke="${rim}" stroke-width=".5" opacity=".5"/></g>`
  }
  return scene({
    bg: ['#6a42a0', '#1d1033', '#06030c'],
    body: `
<circle cx="100" cy="72" r="50" fill="#8e5bd6" opacity=".35" filter="url(#haze)"/>
${swirl}
<circle cx="100" cy="72" r="12" fill="#efe2ff" opacity=".8" filter="url(#glow)"/>
${figure(42, '#ffd27a')}${figure(158, '#7fe3ff')}
<g fill="none" stroke="#efe2ff" stroke-width="2" stroke-linecap="round"><path d="M58 30Q100 4 142 30"/><path d="M142 104Q100 128 58 104"/></g>
<path d="M142 30L132 28L137 22Z" fill="#efe2ff"/><path d="M58 104L68 106L63 112Z" fill="#efe2ff"/>
${motes(22, 13, '#ffd27a', 40, 90, 40, 116, 1.1)}${motes(22, 14, '#7fe3ff', 110, 160, 40, 116, 1.1)}`,
  })
}

function ancientInsight() {
  const glyphs = [
    // ankh, eye, spiral, triangle, sun, wave
    'M0 -6a3 3.5 0 1 1 0.01 0ZM0 0V9M-4 2H4',
    'M-6 0Q0 -5 6 0Q0 5 -6 0ZM0 0m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0',
    'M0 0a2 2 0 1 1 2 2a4 4 0 1 1 -4 -4a6 6 0 1 1 6 6',
    'M0 -6L6 5H-6Z',
    'M0 -3a3 3 0 1 0 0.01 0M0 -7V-5M0 5V7M-7 0H-5M5 0H7',
    'M-6 0Q-3 -4 0 0T6 0',
  ]
  const spots = [[64, 44, 1.2, 0.9], [92, 30, 1, 0.8], [120, 40, 1.3, 0.95], [140, 22, 0.9, 0.6], [76, 18, 0.8, 0.5], [106, 12, 0.9, 0.55]]
  const sym = spots.map(([x, y, s, o], i) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="${glyphs[i]}" stroke="#ffe7a0" stroke-width="2.6" fill="none" filter="url(#soft)"/><path d="${glyphs[i]}" stroke="#fff6d6" stroke-width="1.1" fill="none"/></g>`).join('')
  let lines = ''
  for (let i = 0; i < 5; i++) lines += `<path d="M${56 + (i % 2) * 4} ${70 + i * 7}h${80 - (i % 3) * 10}" stroke="#6b4a24" stroke-width="1.4" stroke-dasharray="${3 + (i % 3)} 2" opacity=".75"/>`
  const roll = (x) => `<rect x="${x}" y="56" width="12" height="58" rx="6" fill="url(#wood)" stroke="#2a1606" stroke-width=".8"/><ellipse cx="${x + 6}" cy="56" rx="7" ry="3" fill="url(#gold)"/><ellipse cx="${x + 6}" cy="114" rx="7" ry="3" fill="url(#gold)"/>`
  return scene({
    bg: ['#a07a40', '#2e1f0f', '#090603'], cy: 0.55,
    defs: `
<linearGradient id="parch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e7c0"/><stop offset="1" stop-color="#c49b5e"/></linearGradient>
<linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></linearGradient>`,
    body: `
<path d="M56 64L144 64L176 -4L24 -4Z" fill="url(#beam)"/>
<ellipse cx="100" cy="86" rx="64" ry="30" fill="#ffd98a" opacity=".3" filter="url(#haze)"/>
<ellipse cx="100" cy="124" rx="70" ry="6" fill="#000" opacity=".6"/>
<path d="M44 62Q100 58 156 62L156 108Q100 112 44 108Z" fill="url(#parch)"/>
${lines}
<circle cx="132" cy="98" r="5" fill="#8a1c14" opacity=".85"/>
${roll(34)}${roll(154)}
${sym}
${motes(24, 17, '#ffe7a8', 40, 160, 0, 70, 1.1)}`,
  })
}

// ---------- TRAP cards ----------

function spikePit() {
  const r = rng(51)
  let stakes = ''
  const xs = [44, 58, 70, 84, 96, 110, 122, 136, 150]
  xs.forEach((x, i) => {
    const back = i % 2 === 0
    const base = back ? 108 : 120
    const tip = base - (26 + r() * 18)
    const w = back ? 4 : 5.5
    const tx = x + (r() - 0.5) * 6
    stakes += `<path d="M${x - w} ${base}L${f(tx)} ${f(tip)}L${x + w} ${base}Z" fill="url(#wood)" opacity="${back ? 0.65 : 1}" stroke="#1a0e06" stroke-width=".6"/>
<path d="M${f(tx - w * 0.35)} ${f(tip + 8)}L${f(tx)} ${f(tip)}L${f(tx + w * 0.35)} ${f(tip + 8)}Z" fill="#e8dcc0" opacity="${back ? 0.6 : 0.95}"/>`
  })
  return scene({
    bg: ['#5b3a6e', '#1e1226', '#060308'], cy: 0.35,
    defs: `
<linearGradient id="earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f3a28"/><stop offset="1" stop-color="#140d08"/></linearGradient>
<radialGradient id="pit" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#2a0f36"/><stop offset=".6" stop-color="#0a050c"/><stop offset="1" stop-color="#000"/></radialGradient>
<clipPath id="pitClip"><path d="M28 96A72 30 0 0 0 172 96L172 0L28 0Z"/></clipPath>`,
    body: `
<path d="M0 64Q100 54 200 64L200 140L0 140Z" fill="url(#earth)"/>
<ellipse cx="100" cy="96" rx="72" ry="30" fill="url(#pit)"/>
<ellipse cx="100" cy="108" rx="44" ry="12" fill="#b36bff" opacity=".45" filter="url(#haze)"/>
<g clip-path="url(#pitClip)">${stakes}</g>
<path d="M28 96A72 30 0 0 0 172 96" stroke="#6e553c" stroke-width="2.5" fill="none"/>
<g stroke="#5a3a1c" stroke-linecap="round" fill="none"><path d="M24 80L92 72" stroke-width="3"/><path d="M96 72L112 76" stroke-width="2.4"/><path d="M118 70L182 84" stroke-width="3"/><path d="M60 88L44 70" stroke-width="2"/><path d="M150 76L160 62" stroke-width="2"/></g>
${leaf(40, 78, -170, 0.6)}${leaf(150, 78, -20, 0.6)}${leaf(76, 74, -100, 0.5)}
${motes(16, 52, '#d6a6ff', 50, 150, 60, 118, 1)}`,
  })
}

function cursedArrow() {
  const r = rng(61)
  let smoke = ''
  for (let i = 0; i < 16; i++) {
    const x = -190 + i * 11
    const s = 3 + (16 - i) * 0.9
    smoke += `<circle cx="${f(x)}" cy="${f((r() - 0.5) * 10)}" r="${f(s)}" fill="${i % 3 ? '#8a3fd6' : '#4fd68a'}" opacity="${f(0.12 + i * 0.025)}"/>`
  }
  let runes = ''
  for (let i = 0; i < 5; i++) runes += `<path d="M${-90 + i * 14} -1.2v2.4" />`
  return scene({
    bg: ['#4a2a6a', '#170d24', '#050208'], cx: 0.6, cy: 0.4,
    body: `
<circle cx="150" cy="44" r="40" fill="#8a3fd6" opacity=".35" filter="url(#haze)"/>
<g transform="translate(150 46) rotate(-30)">
<g filter="url(#glow)">${smoke}</g>
<path d="M-128 0L-10 0" stroke="#0e0610" stroke-width="3.6"/>
<path d="M-128 -.6L-10 -.6" stroke="#5a3a6a" stroke-width=".8"/>
<g stroke="#d9a6ff" stroke-width="1.1">${runes}</g>
<g stroke="#c48bff" stroke-width="1.4" opacity=".8" filter="url(#soft)">${runes}</g>
<path d="M2 0L-16 -8L-11 0L-16 8Z" fill="#c48bff" opacity=".8" filter="url(#glow)"/>
<path d="M2 0L-16 -8L-11 0L-16 8Z" fill="#120818" stroke="#d9a6ff" stroke-width="1"/>
<path d="M-128 0L-138 -8L-118 -7L-110 0L-118 7L-138 8Z" fill="#2a1238" stroke="#a46bdc" stroke-width=".8"/>
</g>
<g opacity=".7"><ellipse cx="44" cy="30" rx="3" ry="1.6" fill="#7dff9e" filter="url(#soft)"/><ellipse cx="58" cy="30" rx="3" ry="1.6" fill="#7dff9e" filter="url(#soft)"/></g>
${motes(24, 62, '#c48bff', 10, 190, 10, 130, 1.1)}`,
  })
}

function huntersNet() {
  // The net is gathered at the top (where the rope pulls it) and spreads out
  // as it falls over the figure. P(u, v): u = across (0..1), v = down (0..1).
  const P = (u, v) => {
    const w = 18 + 124 * Math.pow(v, 0.85)
    const x = 100 + (u - 0.5) * w
    const y = 16 + v * 86 + Math.sin(u * Math.PI) * v * 10
    return `${f(x)} ${f(y)}`
  }
  const N = 10 // diamonds across
  const M = 8 // diamonds down
  let mesh = ''
  for (let k = -M; k <= N; k++) {
    const a = []
    const b = []
    for (let j = 0; j <= M; j++) {
      const u1 = (k + j) / N
      const u2 = (k + M - j) / N
      if (u1 >= 0 && u1 <= 1) a.push(P(u1, j / M))
      if (u2 >= 0 && u2 <= 1) b.push(P(u2, j / M))
    }
    if (a.length > 1) mesh += `<path d="M${a.join('L')}"/>`
    if (b.length > 1) mesh += `<path d="M${b.join('L')}"/>`
  }
  const edge = []
  for (let i = 0; i <= 20; i++) edge.push(P(i / 20, 1))
  let weights = ''
  for (let i = 0; i <= 4; i++) {
    const [x, y] = P(i / 4, 1).split(' ')
    weights += `<circle cx="${x}" cy="${f(+y + 3)}" r="4.2" fill="url(#rock)" stroke="#120e0b" stroke-width=".6"/>`
  }
  const r = rng(71)
  let foliage = ''
  for (let i = 0; i < 18; i++) {
    const x = i % 2 ? r() * 60 : 140 + r() * 60
    foliage += `<g transform="translate(${f(x)} ${f(r() * 22 - 6)}) rotate(${f(30 + r() * 120)}) scale(${f(1.3 + r())})"><path d="M0 0C4 -6 14 -6 20 0C14 6 4 6 0 0Z" fill="#06100a"/></g>`
  }
  const body = 'M78 112Q76 88 88 78Q96 70 108 74Q124 82 124 112Z'
  return scene({
    bg: ['#3a5e48', '#10201a', '#030806'], cy: 0.4,
    body: `
<ellipse cx="100" cy="80" rx="60" ry="40" fill="#7ac48a" opacity=".18" filter="url(#haze)"/>
${rays(100, -20, 18, 170, '#d6ffd0', 0.05)}
<path d="M0 108Q100 98 200 108L200 140L0 140Z" fill="#0a0806"/>
<path d="${body}" fill="#b36bff" opacity=".5" filter="url(#glow)"/>
<path d="${body}" fill="#050403"/>
<circle cx="98" cy="70" r="9" fill="#050403" stroke="#b36bff" stroke-width=".8" stroke-opacity=".7"/>
<path d="M88 96Q80 86 74 76" stroke="#050403" stroke-width="5" stroke-linecap="round" fill="none"/>
<path d="M100 -4L100 17" stroke="#8a6a3a" stroke-width="2.4"/>
<g stroke="#000" stroke-width="2.4" fill="none" opacity=".5" transform="translate(1.2 1.8)">${mesh}</g>
<g stroke="#d2b47e" stroke-width="1.3" fill="none" stroke-linejoin="round">${mesh}</g>
<path d="M${edge.join('L')}" stroke="#8a6a3a" stroke-width="2.6" fill="none"/>
<ellipse cx="100" cy="17" rx="5" ry="3" fill="#8a6a3a" stroke="#3e2a12"/>
${weights}
${foliage}
${motes(14, 72, '#d6ffb0', 0, 200, 10, 100, 0.9)}`,
  })
}

function rockslide() {
  return scene({
    bg: ['#7a5468', '#24161e', '#080406'], cx: 0.3, cy: 0.3,
    body: `
<path d="M124 -2L202 -2L202 142L166 142L154 104L138 74L146 44Z" fill="url(#stone)"/>
<path d="M146 44L156 60L150 84M138 74L160 92M154 104L176 118" stroke="#1a1410" stroke-width="1.2" fill="none"/>
<path d="M0 124L170 116L200 120L200 142L0 142Z" fill="#160f0d"/>
<g fill="#d1b190" filter="url(#haze)" opacity=".4"><ellipse cx="60" cy="112" rx="50" ry="14"/><ellipse cx="112" cy="60" rx="28" ry="20"/><ellipse cx="30" cy="80" rx="20" ry="12"/></g>
<g stroke="#e6cfae" stroke-linecap="round" opacity=".25" filter="url(#glow)"><path d="M118 34L136 16" stroke-width="10"/><path d="M88 66L110 44" stroke-width="14"/><path d="M56 96L72 80" stroke-width="10"/></g>
${boulder(112, 42, 15, 1, 10)}${boulder(78, 76, 21, 2, -20)}${boulder(48, 104, 14, 3, 40)}${boulder(132, 92, 10, 4, 0)}
${boulder(36, 58, 7, 5, 0)}${boulder(64, 40, 5, 6, 0)}${boulder(150, 66, 4, 7, 0)}${boulder(96, 112, 5, 8, 0)}${boulder(20, 96, 4, 9, 0)}
${motes(30, 81, '#c9a98a', 10, 160, 20, 130, 1.1)}`,
  })
}

function collapsingFloor() {
  // perspective floor: rows get wider towards the viewer
  const rows = [42, 52, 64, 79, 98, 121, 148]
  const left = (y) => 100 - (40 + (y - 42) * 1.25)
  const right = (y) => 100 + (40 + (y - 42) * 1.25)
  const cols = 6
  const r = rng(91)
  let tiles = ''
  for (let i = 0; i < rows.length - 1; i++) {
    const y0 = rows[i]
    const y1 = rows[i + 1]
    for (let c = 0; c < cols; c++) {
      const x = (y, t) => f(left(y) + (right(y) - left(y)) * t)
      const t0 = c / cols
      const t1 = (c + 1) / cols
      const shade = Math.round(70 + r() * 30)
      tiles += `<path d="M${x(y0, t0)} ${y0}L${x(y0, t1)} ${y0}L${x(y1, t1)} ${y1}L${x(y1, t0)} ${y1}Z" fill="rgb(${shade},${shade - 8},${shade + 6})" stroke="#120c10" stroke-width="1"/>`
    }
  }
  const falling = [[96, 90, 14, 20, 0.85], [114, 98, 10, -30, 0.6], [84, 100, 8, 50, 0.45], [104, 106, 6, 10, 0.3]]
    .map(([x, y, s, rot, o]) => `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${o}"><path d="M${-s} ${-s * 0.4}L${s} ${-s * 0.5}L${s * 0.8} ${s * 0.4}L${-s * 0.9} ${s * 0.5}Z" fill="url(#stone)" stroke="#0a0608" stroke-width=".8"/></g>`).join('')
  return scene({
    bg: ['#4a2c5c', '#180e20', '#050207'], cy: 0.3,
    defs: `<radialGradient id="abyss" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#3a1450"/><stop offset=".5" stop-color="#0c0410"/><stop offset="1" stop-color="#000"/></radialGradient>`,
    body: `
<g opacity=".95">${tiles}</g>
<rect x="0" y="42" width="200" height="98" fill="#2a1438" opacity=".35"/>
<path d="M62 84L80 70L104 74L124 66L142 82L138 104L118 118L90 116L66 106Z" fill="url(#abyss)" stroke="#0a0608" stroke-width="1.5"/>
<ellipse cx="102" cy="94" rx="28" ry="14" fill="#a65ff0" opacity=".45" filter="url(#haze)"/>
${falling}
<g stroke="#0a0608" stroke-width="1.1" fill="none" stroke-linecap="round"><path d="M80 70L70 56L74 46"/><path d="M124 66L134 52"/><path d="M142 82L162 78L176 70"/><path d="M118 118L128 134"/><path d="M66 106L46 116L34 112"/><path d="M90 116L84 136"/></g>
${motes(26, 92, '#cfa6ff', 60, 145, 40, 120, 1)}`,
  })
}

// ---------- lookup ----------

const DRAW = {
  'healing-herbs': healingHerbs,
  'elixir-of-life': elixirOfLife,
  'shield-of-faith': shieldOfFaith,
  'swift-wind': swiftWind,
  'war-chariot': warChariot,
  'fortune-coin': fortuneCoin,
  'trap-breaker': trapBreaker,
  'shadow-swap': shadowSwap,
  'ancient-insight': ancientInsight,
  'spike-pit': spikePit,
  'cursed-arrow': cursedArrow,
  'hunters-net': huntersNet,
  rockslide,
  'collapsing-floor': collapsingFloor,
}

const cache = {}

/** Returns the card's drawn picture as an image URL, or '' if this card has none yet. */
export function cardArtUri(id) {
  if (!DRAW[id]) return ''
  if (!cache[id]) cache[id] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(DRAW[id]())
  return cache[id]
}
