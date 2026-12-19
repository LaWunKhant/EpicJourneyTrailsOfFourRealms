// ============================================================
//  Buildings, trees and corals, drawn as SVG text.
//  Everything is made from a few simple shapes (boxes, pyramids, columns).
// ============================================================
import { distanceToTrail, seeded, WORLD } from './layout.js'

const pts = (list) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
const poly = (list, fill, extra = '') => `<polygon points="${pts(list)}" fill="${fill}" ${extra}/>`
const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`
const shadow = (x, y, rx, ry) => ell(x, y, rx, ry, '#000', 'opacity=".38"')

// ---------- building blocks ----------
/** A box seen from its corner. (x, y) = front bottom corner, w = half width. */
function box(x, y, w, h, [top, left, right]) {
  return (
    poly([[x, y], [x - w, y - w / 2], [x - w, y - w / 2 - h], [x, y - h]], left) +
    poly([[x, y], [x + w, y - w / 2], [x + w, y - w / 2 - h], [x, y - h]], right) +
    poly([[x, y - h], [x - w, y - w / 2 - h], [x, y - w - h], [x + w, y - w / 2 - h]], top)
  )
}

function column(x, y, h, r, light, dark) {
  return (
    rect(x - r, y - h, r, h, light) + rect(x, y - h, r, h, dark) +
    rect(x - r * 1.6, y - h - r, r * 3.2, r * 1.3, light) + rect(x - r * 1.6, y - r * 0.6, r * 3.2, r * 1.3, dark)
  )
}

// ---------- Aztec ----------
function stepPyramid(x, y, w, tiers) {
  const th = w * 0.24
  const inset = w / (tiers + 0.9)
  let s = shadow(x + w * 0.22, y - w * 0.38, w * 1.15, w * 0.58)
  let cy = y, cw = w
  for (let i = 0; i < tiers; i++) {
    s += box(x, cy, cw, th, ['#a9b58a', '#7d8c69', '#465540'])
    // carved band + stairs on the left side
    s += poly([[x, cy - th * 0.62], [x - cw, cy - cw / 2 - th * 0.62], [x - cw, cy - cw / 2 - th * 0.8], [x, cy - th * 0.8]], '#5d6b4e')
    for (let k = 0; k < 4; k++) {
      const yy = -th * (k / 4)
      const a = cw / 2 + w * 0.13, b = cw / 2 - w * 0.13
      s += poly([[x - a, cy - a / 2 + yy], [x - b, cy - b / 2 + yy], [x - b, cy - b / 2 + yy - th / 4], [x - a, cy - a / 2 + yy - th / 4]], k % 2 ? '#cdd3a6' : '#93a078')
    }
    cy -= th + inset / 2
    cw -= inset
  }
  // little temple with a fire inside
  s += box(x, cy, cw * 0.95, th * 1.2, ['#c9cfa0', '#8f9c74', '#4c5a44'])
  s += poly([[x - cw * 0.3, cy - cw * 0.15], [x - cw * 0.65, cy - cw * 0.33], [x - cw * 0.65, cy - cw * 0.33 - th * 0.85], [x - cw * 0.3, cy - cw * 0.15 - th * 0.85]], '#ffc44d')
  s += ell(x - cw * 0.48, cy - cw * 0.6, w * 0.2, w * 0.2, 'url(#glowFire)')
  // moss
  s += ell(x + w * 0.5, y - w * 0.3, w * 0.22, w * 0.09, '#3f7a3c', 'opacity=".8"') + ell(x - w * 0.82, y - w * 0.42, w * 0.16, w * 0.08, '#4b8a44', 'opacity=".85"')
  return s
}

function totem(x, y) {
  let s = shadow(x + 8, y, 24, 9) + box(x, y + 4, 20, 8, ['#a9b58a', '#7d8c69', '#465540'])
  ;['#8f9c74', '#a3ad82', '#8f9c74'].forEach((c, i) => {
    const t = y - 14 - i * 24
    s += rect(x - 14, t - 20, 28, 22, c, 'rx="4"') + rect(x + 4, t - 20, 10, 22, '#4c5a44', 'rx="4" opacity=".6"')
    s += ell(x - 6, t - 12, 3.4, 3.4, '#48ffb0') + ell(x + 5, t - 12, 3.4, 3.4, '#48ffb0') + rect(x - 7, t - 5, 14, 3, '#2c3a2a')
  })
  return s + poly([[x - 24, y - 88], [x, y - 104], [x + 24, y - 88], [x + 12, y - 80], [x - 12, y - 80]], '#3fae6d')
}

function jungleTree(x, y, k) {
  return (
    shadow(x + 6, y, 20 * k, 8 * k) + rect(x - 3 * k, y - 18 * k, 6 * k, 18 * k, '#4a3320') +
    ell(x, y - 28 * k, 21 * k, 17 * k, '#14492c') + ell(x - 5 * k, y - 33 * k, 16 * k, 13 * k, '#247542') +
    ell(x - 8 * k, y - 38 * k, 9 * k, 7 * k, '#46a85a')
  )
}

// ---------- Egypt ----------
function pyramid(x, y, w, h) {
  const top = [x, y - w / 2 - h]
  const on = (a, t) => [a[0] + (top[0] - a[0]) * t, a[1] + (top[1] - a[1]) * t]
  const L = [x - w, y - w / 2], R = [x + w, y - w / 2], F = [x, y]
  let s = poly([[x, y], R, [x + w * 2, y - w * 0.12], [x + w * 0.9, y + w * 0.16]], '#4a2c08', 'opacity=".35"')
  s += poly([F, L, top], '#f3cd80') + poly([F, R, top], '#96622a')
  const rows = Math.round((w + h) / 13)
  for (let i = 1; i < rows; i++) {
    const t = i / rows
    s += `<polyline points="${pts([on(L, t), on(F, t), on(R, t)])}" fill="none" stroke="#5c390f" stroke-opacity=".38" stroke-width="1.2"/>`
  }
  return s + poly([on(F, 0.86), on(L, 0.86), top], '#fff3bf') + poly([on(F, 0.86), on(R, 0.86), top], '#e0a93f')
}

function obelisk(x, y, h) {
  return (
    shadow(x + 14, y - 4, 28, 9) + box(x, y + 4, 22, 9, ['#e8c27a', '#c99a50', '#86592a']) +
    poly([[x, y - 8], [x - 11, y - 13], [x - 7, y - h], [x, y - h + 4]], '#e6bd72') + poly([[x, y - 8], [x + 11, y - 13], [x + 7, y - h], [x, y - h + 4]], '#8d6030') +
    poly([[x - 7, y - h], [x, y - h + 4], [x, y - h - 18]], '#fff0b0') + poly([[x + 7, y - h], [x, y - h + 4], [x, y - h - 18]], '#d89d35') +
    [0.3, 0.45, 0.6, 0.75].map((t) => rect(x - 6, y - 8 - h * t, 3.5, 5, '#7a4d1d')).join('')
  )
}

function palm(x, y, k) {
  let s = shadow(x + 6, y, 17 * k, 6 * k) + `<path d="M${x} ${y} q${5 * k} ${-18 * k} ${-2 * k} ${-38 * k}" stroke="#7c5327" stroke-width="${4.5 * k}" fill="none" stroke-linecap="round"/>`
  ;[[-24, 5], [-20, -9], [-6, -17], [10, -15], [22, -4], [19, 9]].forEach(([dx, dy], i) => {
    s += `<path d="M${x - 2 * k} ${y - 38 * k} q${dx * 0.5 * k} ${(dy - 12) * k} ${dx * k} ${dy * k} q${-dx * 0.4 * k} ${-6 * k} ${-dx * k} ${-dy * k}" fill="${i % 2 ? '#2f8a45' : '#1d6636'}"/>`
  })
  return s
}

const oasis = (x, y) =>
  ell(x, y, 40, 17, '#6f8f3f') + ell(x, y, 32, 12, '#2aa3b5') + ell(x - 6, y - 3, 17, 4, '#9ff0ee', 'opacity=".55"') + palm(x - 36, y - 2, 0.85) + palm(x + 35, y + 4, 0.95)

// ---------- Atlantis ----------
function rotunda(x, y, r) {
  let s = ell(x, y, r * 1.5, r * 0.8, 'url(#glowSea)')
  ;[[1.15, 0], [1.02, 9], [0.9, 18]].forEach(([k, up]) => {
    s += ell(x, y - up + 8, r * k, r * k * 0.44, '#3d8391') + ell(x, y - up, r * k, r * k * 0.44, '#bfe9e4')
  })
  const floor = y - 18, h = r * 0.78
  const col = (a, l, d) => column(x + Math.cos(a) * r * 0.72, floor + Math.sin(a) * r * 0.3, h, 4.6, l, d)
  ;[3.6, 4.2, 4.7, 5.2, 5.8].forEach((a) => (s += col(a, '#6db4b8', '#3b8088')))
  s += ell(x, floor - h * 0.45, r * 0.36, r * 0.42, 'url(#glowSea)')
  ;[-0.1, 0.5, 1.1, 2.04, 2.64, 3.24].forEach((a) => (s += col(a, '#f1fffa', '#8fcac9')))
  const t = floor - h - 5
  s += ell(x, t + 6, r * 0.86, r * 0.37, '#5aa3aa') + ell(x, t, r * 0.86, r * 0.37, '#dcf7f0')
  s += `<path d="M${x - r * 0.68} ${t - 2} A${r * 0.68} ${r * 0.72} 0 0 1 ${x + r * 0.68} ${t - 2} A${r * 0.68} ${r * 0.27} 0 0 1 ${x - r * 0.68} ${t - 2}" fill="url(#domeSea)"/>`
  const p = t - r * 0.72
  return s + `<path d="M${x} ${p + 2} v-34 M${x - 10} ${p - 30} q0 13 10 13 q10 0 10 -13" stroke="#ffe08a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
}

function crystals(x, y, k, a = '#7df3ff', b = '#1c7fc4') {
  return (
    ell(x, y, 34 * k, 13 * k, 'url(#glowSea)') +
    [[-15, 26, -8], [13, 30, 8], [0, 48, 0], [-6, 18, -14], [8, 16, 14]].map(([dx, h, lean]) =>
      poly([[x + (dx - 6) * k, y], [x + dx * k, y + 4 * k], [x + (dx + lean) * k, y - h * k], [x + (dx + lean - 6) * k, y - h * 0.72 * k]], a, 'opacity=".95"') +
      poly([[x + dx * k, y + 4 * k], [x + (dx + 7) * k, y], [x + (dx + lean + 5) * k, y - h * 0.72 * k], [x + (dx + lean) * k, y - h * k]], b)).join('')
  )
}

function coral(x, y, k, color) {
  return (
    `<g stroke="${color}" stroke-width="${4 * k}" stroke-linecap="round" fill="none"><path d="M${x} ${y} v${-22 * k} M${x} ${y - 8 * k} q${-11 * k} ${-2 * k} ${-12 * k} ${-15 * k} M${x} ${y - 12 * k} q${10 * k} 0 ${11 * k} ${-13 * k} M${x - 11 * k} ${y - 16 * k} l${-6 * k} ${-5 * k}"/></g>` +
    ell(x, y + 1, 9 * k, 3 * k, color, 'opacity=".6"')
  )
}

const ruins = (x, y) =>
  ell(x, y, 62, 22, '#0b4a66', 'opacity=".55"') + column(x - 36, y, 44, 5, '#eafaf3', '#83b9ba') + column(x - 12, y - 8, 56, 5, '#eafaf3', '#83b9ba') + column(x + 12, y - 1, 24, 5, '#eafaf3', '#83b9ba') +
  `<g transform="rotate(78 ${x + 46} ${y})">${column(x + 46, y + 18, 38, 5, '#d4ece6', '#76aab0')}</g>` + poly([[x - 46, y - 48], [x - 4, y - 62], [x - 4, y - 70], [x - 46, y - 56]], '#c9ebe4')

// ---------- Rome ----------
function colosseum(x, y, R) {
  const r = R * 0.5, H = R * 0.72
  let s = shadow(x + 14, y + 6, R * 1.15, r * 1.12)
  s += `<path d="M${x - R} ${y - H} V${y} A${R} ${r} 0 0 0 ${x + R} ${y} V${y - H} Z" fill="url(#wallRome)"/>`
  for (let row = 0; row < 3; row++) {
    const base = y - (H * row) / 3
    s += `<path d="M${x - R} ${base - H / 3} A${R} ${r} 0 0 0 ${x + R} ${base - H / 3}" fill="none" stroke="#f6dcb0" stroke-opacity=".75" stroke-width="2.4"/>`
    for (let i = 1; i < 16; i++) {
      const a = (Math.PI * i) / 16
      const ax = x - Math.cos(a) * R, ay = base + Math.sin(a) * r - 3
      const aw = Math.max(1.5, Math.sin(a) * R * 0.065), ah = H * 0.2
      s += `<path d="M${ax - aw} ${ay} v${-ah + aw} a${aw} ${aw} 0 0 1 ${aw * 2} 0 v${ah - aw} z" fill="${i % 5 === 2 ? '#ff9b3d' : '#47190f'}"/>`
    }
  }
  const t = y - H
  s += ell(x, t, R, r, '#f3d7a8') + ell(x, t + 2, R * 0.91, r * 0.89, '#7a3f26')
  ;[['#c98e5c', 0.86], ['#93573a', 0.76], ['#c98e5c', 0.67], ['#93573a', 0.58]].forEach(([c, k]) => (s += ell(x, t + 5 + (1 - k) * 18, R * k, r * k * 0.95, c)))
  return s + ell(x, t + 14, R * 0.47, r * 0.42, '#eac687') + ell(x, t + 14, R * 0.16, r * 0.14, '#a33126')
}

function romanTemple(x, y, w) {
  const h = w * 0.85
  let s = shadow(x + 12, y - w * 0.35, w * 1.2, w * 0.6) + box(x, y, w, 8, ['#f5e6cb', '#d9bf98', '#9b7452']) + box(x, y - 10, w * 0.9, 6, ['#fff3dc', '#e6cfa8', '#a8805c'])
  const f = y - 17, cw = w * 0.82
  s += box(x, f - 4, cw * 0.72, h, ['#b98', '#7c3a2a', '#54231b'])
  for (let i = 0; i <= 4; i++) s += column(x + cw * (i / 4), f - (cw / 2) * (i / 4), h, 3.6, '#e2cba6', '#94704f')
  for (let i = 3; i >= 0; i--) s += column(x - cw * ((4 - i) / 4), f - (cw / 2) * ((4 - i) / 4), h, 3.6, '#fff3dc', '#cfb189')
  const t = f - h - 3
  s += box(x, t, cw * 1.08, 7, ['#f5e6cb', '#fff0d4', '#a8805c'])
  const k = cw * 1.08, rise = w * 0.42
  const a = [x - k, t - 7 - k / 2], b = [x, t - 7], c = [x + k, t - 7 - k / 2], m = [x - k / 2, t - 7 - k / 4 - rise], n = [x + k / 2, t - 7 - k * 0.75 - rise]
  s += poly([b, c, n, m], '#b8402c') + poly([a, b, m], '#f3ddb8') + poly([[a[0] + 12, a[1] + 2], [b[0] - 8, b[1] - 7], [m[0], m[1] + 9]], '#a3563c')
  for (let i = 1; i < 6; i++) s += `<line x1="${b[0] + (c[0] - b[0]) * (i / 6)}" y1="${b[1] + (c[1] - b[1]) * (i / 6)}" x2="${m[0] + (n[0] - m[0]) * (i / 6)}" y2="${m[1] + (n[1] - m[1]) * (i / 6)}" stroke="#7d2318" stroke-width="1.6"/>`
  return s
}

const cypress = (x, y, k) =>
  shadow(x + 6, y, 12 * k, 5 * k) + `<path d="M${x} ${y - 58 * k} Q${x + 14 * k} ${y - 18 * k} ${x + 5 * k} ${y} H${x - 5 * k} Q${x - 14 * k} ${y - 18 * k} ${x} ${y - 58 * k}" fill="#23452a"/>` +
  `<path d="M${x} ${y - 58 * k} Q${x - 1 * k} ${y - 20 * k} ${x - 2 * k} ${y - 2 * k} H${x - 5 * k} Q${x - 14 * k} ${y - 18 * k} ${x} ${y - 58 * k}" fill="#4a7a42"/>`

const banner = (x, y) =>
  shadow(x + 4, y, 9, 4) + rect(x - 1.5, y - 60, 3, 60, '#d9a441') + `<path d="M${x - 13} ${y - 54} h26 v32 l-13 -8 l-13 8 z" fill="#c22f24"/>` + ell(x, y - 43, 5, 5, '#ffd98a') + ell(x, y - 62, 4, 4, '#ffd98a')

// ---------- place everything ----------
const LANDMARKS = [
  { y: 440, s: () => stepPyramid(248, 440, 84, 5), keep: [248, 385, 108] },
  { y: 290, s: () => totem(474, 285), keep: [474, 265, 48] },
  { y: 430, s: () => pyramid(1362, 432, 82, 112), keep: [1362, 375, 112] },
  { y: 462, s: () => pyramid(1262, 456, 42, 56), keep: [1262, 430, 62] },
  { y: 300, s: () => obelisk(1142, 300, 80), keep: [1142, 280, 42] },
  { y: 205, s: () => oasis(1145, 160), keep: [1145, 155, 70] },
  { y: 735, s: () => rotunda(1362, 735, 74), keep: [1362, 690, 118] },
  { y: 850, s: () => crystals(1128, 835, 1.35), keep: [1128, 815, 66] },
  { y: 560, s: () => ruins(1270, 590), keep: [1270, 575, 80] },
  { y: 745, s: () => colosseum(232, 738, 76), keep: [242, 705, 122] },
  { y: 870, s: () => romanTemple(466, 868, 48), keep: [466, 825, 82] },
  { y: 735, s: () => banner(408, 800) + banner(524, 800), keep: [466, 800, 70] },
]
// Keep free space for the realm names
const LABELS = [[430, 448], [1130, 448], [1130, 560], [430, 560]]

const PLANTS = [
  (x, y, r) => (r() < 0.8 ? jungleTree(x, y, 0.8 + r() * 0.6) : palm(x, y, 1 + r() * 0.3)),
  (x, y, r) => palm(x, y, 0.8 + r() * 0.5),
  (x, y, r) => (r() < 0.25 ? crystals(x, y, 0.5 + r() * 0.3) : coral(x, y, 0.8 + r() * 0.6, ['#ff7aa8', '#b678ff', '#ff9d5c', '#5ff0c8'][(r() * 4) | 0])),
  (x, y, r) => cypress(x, y, 0.75 + r() * 0.45),
]
const AMOUNT = [46, 13, 34, 30]

function scatter() {
  const r = seeded(2026)
  const out = []
  AMOUNT.forEach((amount, realm) => {
    const left = realm === 0 || realm === 3, top = realm < 2
    const mine = []
    for (let tries = 0; tries < 900 && mine.length < amount; tries++) {
      const x = (left ? 55 : WORLD.cx + 45) + r() * 700
      const y = (top ? 80 : WORLD.cy + 60) + r() * 385
      if (x > WORLD.w - 55 || y > WORLD.h - 45) continue
      if (distanceToTrail(x, y) < 66 || distanceToTrail(x, y - 25) < 56) continue
      if (Math.hypot(x - WORLD.cx, y - WORLD.cy) < 225) continue
      if (LANDMARKS.some(({ keep: k }) => Math.hypot(x - k[0], y - k[1]) < k[2])) continue
      if (LABELS.some(([lx, ly]) => Math.abs(x - lx) < 120 && y > ly - 34 && y < ly + 62)) continue
      if (mine.some((m) => Math.hypot(m.x - x, m.y - y) < 24)) continue
      mine.push({ x, y })
    }
    mine.forEach(({ x, y }) => out.push({ y, s: () => PLANTS[realm](Math.round(x), Math.round(y), r) }))
  })
  return out
}

const DEFS = `<defs>
  <radialGradient id="glowFire"><stop offset="0" stop-color="#ffd257" stop-opacity=".85"/><stop offset="1" stop-color="#ff8a1f" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowSea"><stop offset="0" stop-color="#aefcff" stop-opacity=".75"/><stop offset="1" stop-color="#2fd0ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="domeSea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9fff2"/><stop offset=".45" stop-color="#2fb3b8"/><stop offset="1" stop-color="#0f5672"/></linearGradient>
  <linearGradient id="wallRome"><stop offset="0" stop-color="#f0cf9c"/><stop offset=".5" stop-color="#cf9868"/><stop offset="1" stop-color="#7c4630"/></linearGradient>
</defs>`

/** All scenery, drawn back to front. */
export function scenerySvg() {
  return DEFS + [...LANDMARKS, ...scatter()].sort((a, b) => a.y - b.y).map((o) => o.s()).join('')
}
