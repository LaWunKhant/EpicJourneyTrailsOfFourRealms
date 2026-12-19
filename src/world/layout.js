// ============================================================
//  World map layout: WHERE each of the 40 tiles is drawn.
//  This is only about looks. Tile order and rules live in game/data.js.
//  The world is 1600 x 1000 "world pixels" and is scaled to fit the window.
// ============================================================
export const WORLD = { w: 1600, h: 1000, cx: 800, cy: 500 }

// The trail is one smooth closed curve. Each realm has 10 control points.
// The first point of a realm is its gate. Move a number to bend the trail.
const TRAIL = [
  // Aztec (top left): left gate -> top gate
  [[105, 500], [100, 335], [122, 190], [212, 108], [318, 150], [362, 270], [440, 368], [548, 345], [585, 225], [655, 128]],
  // Egypt (top right): top gate -> right gate
  [[800, 95], [945, 128], [1018, 228], [1052, 348], [1160, 372], [1236, 268], [1285, 148], [1392, 108], [1480, 192], [1500, 335]],
  // Atlantis (bottom right): right gate -> bottom gate
  [[1495, 500], [1500, 665], [1478, 810], [1388, 892], [1282, 850], [1238, 730], [1160, 632], [1052, 655], [1015, 775], [945, 872]],
  // Rome (bottom left): bottom gate -> left gate
  [[800, 905], [655, 872], [582, 772], [548, 652], [440, 628], [364, 732], [315, 852], [208, 892], [120, 808], [100, 665]],
]

/** One point on a Catmull-Rom curve between b and c (t = 0..1). */
function curvePoint(a, b, c, d, t) {
  const f = (k) =>
    0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
  return { x: f(0), y: f(1) }
}

const controls = TRAIL.flat()
const STEPS = 30

/** Fine points along one realm's part of the trail. */
function realmCurve(realmIndex) {
  const out = []
  for (let i = realmIndex * 10; i < realmIndex * 10 + 10; i++) {
    const at = (k) => controls[(k + controls.length) % controls.length]
    for (let s = 0; s < STEPS; s++) out.push(curvePoint(at(i - 1), at(i), at(i + 1), at(i + 2), s / STEPS))
  }
  return out
}

const curves = TRAIL.map((_, r) => realmCurve(r))

/** The whole trail as fine points (used for the road and the running lights). */
export const TRAIL_POINTS = curves.flat()

/** Put 10 tiles at equal distances along each realm's curve. */
export const TILE_POS = curves.flatMap((points, r) => {
  const line = [...points, curves[(r + 1) % curves.length][0]]
  const dist = [0]
  for (let i = 1; i < line.length; i++) dist.push(dist[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y))
  const total = dist[dist.length - 1]
  return Array.from({ length: 10 }, (_, n) => {
    const want = (total * n) / 10
    const i = Math.max(1, dist.findIndex((d) => d >= want))
    const t = (want - dist[i - 1]) / (dist[i] - dist[i - 1])
    return { x: line[i - 1].x + (line[i].x - line[i - 1].x) * t, y: line[i - 1].y + (line[i].y - line[i - 1].y) * t }
  })
})

/** Distance from a spot to the trail (used to keep trees off the road). */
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
