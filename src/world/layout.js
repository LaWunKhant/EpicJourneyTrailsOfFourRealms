// ============================================================
//  World layout: the ROUND world (v3, 20 Dec 2026).
//  Pieces of different worlds crash together into one disc.
//  Each realm is one slice of the disc; a winding trail runs through all slices.
//  The number of slices follows REALMS in game/data.js (4 now, 5–6 later).
//  This file is only about looks. Tile order and rules live in game/data.js.
// ============================================================
import { REALMS, RULES } from '../game/data.js'

export const WORLD = { w: 1500, h: 1400, cx: 750, cy: 700 }
export const DISC_R = 655 // outer edge of the world
export const CORE_R = 150 // the portal in the middle
const PATH_R = 548 // the trail is a round orbit around the core (like a moon's path)
const WAVE = 0 // set above 0 to make the trail swing in and out inside each slice

const N = REALMS.length
const DEG = Math.PI / 180
export const SLICE_DEG = 360 / N
/** Screen angle (0° = right, clockwise) where slice i starts. Aztec starts on the left. */
export const sliceStart = (i) => 180 + SLICE_DEG * i

/** One slice per realm: angles and a point in its middle (for labels, effects). */
export const SLICES = REALMS.map((realm, i) => {
  const a0 = sliceStart(i)
  const a1 = a0 + SLICE_DEG
  const mid = (a0 + a1) / 2
  const at = (r) => ({ x: WORLD.cx + Math.cos(mid * DEG) * r, y: WORLD.cy + Math.sin(mid * DEG) * r })
  return { realm, index: i, a0, a1, mid, center: at(DISC_R * 0.56), label: at(DISC_R + 52) }
})

/** Point on the trail inside slice i, u = 0..1 across the slice. */
function trailPoint(i, u) {
  const a = (sliceStart(i) + SLICE_DEG * u) * DEG
  const r = PATH_R + WAVE * Math.sin(u * Math.PI * 3) // in, out, in — meets the next slice at PATH_R
  return { x: WORLD.cx + Math.cos(a) * r, y: WORLD.cy + Math.sin(a) * r }
}

const STEPS = 240
const curves = REALMS.map((_, i) => Array.from({ length: STEPS + 1 }, (_, s) => trailPoint(i, s / STEPS)))

/** The whole trail as fine points (road, running lights). */
export const TRAIL_POINTS = curves.flatMap((c) => c.slice(0, STEPS))

/** Tiles at equal distances along each slice's trail. The first tile of a realm (its gate) sits on the crack. */
export const TILE_POS = curves.flatMap((line) => {
  const dist = [0]
  for (let i = 1; i < line.length; i++) dist.push(dist[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y))
  const total = dist[dist.length - 1]
  const n = RULES.tilesPerRealm
  return Array.from({ length: n }, (_, k) => {
    const want = (total * k) / n
    const j = Math.max(1, dist.findIndex((d) => d >= want))
    const t = (want - dist[j - 1]) / (dist[j] - dist[j - 1] || 1)
    return { x: line[j - 1].x + (line[j].x - line[j - 1].x) * t, y: line[j - 1].y + (line[j].y - line[j - 1].y) * t }
  })
})

/** SVG path of a slice (a wedge between the core and the rim), shrunk by `gap` to leave a crack. */
export function wedgePath(i, gap = 0) {
  const s = SLICES[i]
  const pad = (r) => (gap / r) / DEG // angle that equals `gap` pixels at radius r
  const p = (deg, r) => `${(WORLD.cx + Math.cos(deg * DEG) * r).toFixed(1)} ${(WORLD.cy + Math.sin(deg * DEG) * r).toFixed(1)}`
  const rIn = CORE_R - 20
  const rOut = DISC_R
  const large = SLICE_DEG > 180 ? 1 : 0
  return `M${p(s.a0 + pad(rIn), rIn)} L${p(s.a0 + pad(rOut), rOut)} A${rOut} ${rOut} 0 ${large} 1 ${p(s.a1 - pad(rOut), rOut)} L${p(s.a1 - pad(rIn), rIn)} A${rIn} ${rIn} 0 ${large} 0 ${p(s.a0 + pad(rIn), rIn)} Z`
}

/** Distance from a spot to the trail. */
export function distanceToTrail(x, y) {
  let best = Infinity
  for (let i = 0; i < TRAIL_POINTS.length; i += 4) {
    const p = TRAIL_POINTS[i]
    const d = (p.x - x) ** 2 + (p.y - y) ** 2
    if (d < best) best = d
  }
  return Math.sqrt(best)
}

/** Small random generator with a seed, so the map looks the same every time. */
export function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
