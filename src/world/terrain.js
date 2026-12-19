// ============================================================
//  Paints the landscape (jungle, dunes, sea, red earth) pixel by pixel.
//  1) give every pixel a height and a colour, 2) light it from the top left.
//  It is painted once and then reused.
// ============================================================
import { WORLD, distanceToTrail, seeded } from './layout.js'

const { w: W, h: H, cx: CX, cy: CY } = WORLD
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// ---------- noise ----------
const rand = seeded(77)
const table = Float32Array.from({ length: 65536 }, rand)
const cell = (x, y) => table[((y & 255) << 8) | (x & 255)]
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y)
  let u = x - xi, v = y - yi
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  const a = cell(xi, yi), b = cell(xi + 1, yi), c = cell(xi, yi + 1), d = cell(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 9, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 5) * 0.15 + noise(x * 8.7, y * 8.7) * 0.08

/** Round bumps (tree tops seen from above): 1 in the middle of a bump, 0 between. */
function bumps(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y)
  let best = 9
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const dx = xi + i + cell(xi + i, yi + j) - x
      const dy = yi + j + cell(xi + i + 91, yi + j + 37) - y
      const d = dx * dx + dy * dy
      if (d < best) best = d
    }
  return clamp01(1 - best * 1.6)
}

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

// ---------- realms: each returns a height and a colour ----------
function jungle(x, y, n) {
  const forest = smooth(0.4, 0.52, n)
  const b = bumps(x / 17, y / 14)
  const ground = mix([58, 104, 44], [104, 142, 62], noise(x / 22, y / 22))
  const leaves = mix([12, 52, 30], [58, 132, 58], b)
  return { h: 5 + forest * (4 + b * 9), c: mix(ground, leaves, forest) }
}
function desert(x, y, n) {
  const wave = Math.abs(Math.sin((x * 0.55 + y * 1.1) / 44 + n * 8))
  const dune = Math.pow(1 - wave, 1.4)
  return { h: 5 + dune * 11 + noise(x / 5, y / 5) * 0.7, c: mix([196, 138, 62], [242, 198, 116], dune * 0.7 + n * 0.4) }
}
function sea(x, y, n) {
  const line = 1 - Math.abs(noise(x / 26 + n * 2, y / 20) * 2 - 1)
  const light = Math.pow(line, 7)
  const sand = smooth(0.57, 0.62, n)
  const water = mix(mix([8, 74, 118], [28, 164, 182], smooth(0.3, 0.6, n)), [150, 240, 236], light * 0.45)
  return { h: sand * 6 + light * 0.6, c: mix(water, [224, 204, 150], sand) }
}
function empire(x, y, n) {
  const hill = noise(x / 70 + 3, y / 60)
  const field = smooth(0.52, 0.56, noise(x / 85 + 40, y / 70))
  const rows = Math.sin((x * 0.9 - y * 0.5) / 3.2) * 0.5 + 0.5
  const earth = mix([104, 34, 26], [186, 82, 52], n * 1.1)
  const crop = mix([128, 70, 34], [176, 122, 58], rows)
  return { h: 5 + hill * 9 + field * rows * 1.1 + noise(x / 9, y / 9) * 2, c: mix(earth, crop, field * 0.75) }
}
const ROAD = [[128, 130, 92], [214, 170, 104], [92, 186, 190], [176, 122, 92]]
const PAINT = [jungle, desert, sea, empire]

// Distance to the trail on a coarse grid (fast), read back smoothly.
const STEP = 8
const GW = W / STEP + 2
const GH = H / STEP + 2
function trailGrid() {
  const g = new Float32Array(GW * GH)
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) g[j * GW + i] = distanceToTrail(i * STEP, j * STEP)
  return g
}
function readGrid(g, x, y) {
  const i = (x / STEP) | 0, j = (y / STEP) | 0
  const u = x / STEP - i, v = y / STEP - j, k = j * GW + i
  return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + GW] * (1 - u) + g[k + GW + 1] * u) * v
}

/** Distance to the edge of the world, with big round corners. */
function edgeDistance(x, y) {
  const round = 190
  const qx = Math.abs(x - CX) - (CX - round)
  const qy = Math.abs(y - CY) - (CY - round)
  return round - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0)
}

function paint() {
  const heights = new Float32Array(W * H)
  const image = new ImageData(W, H)
  const px = image.data
  const trail = trailGrid()

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = y * W + x
      const n = fbm(x / 130, y / 130)
      const shore = (fbm(x / 60 + 30, y / 60 + 12) - 0.5) * 60
      const wx = x - CX + (noise(x / 90, y / 90 + 50) - 0.5) * 50
      const wy = y - CY + (noise(x / 90 + 50, y / 90) - 0.5) * 50
      const realm = wx < 0 ? (wy < 0 ? 0 : 3) : wy < 0 ? 1 : 2

      // How far this pixel is from water: rivers, centre lake, world edge
      const river = Math.min(Math.abs(wx), Math.abs(wy)) - 17
      const lake = Math.hypot(x - CX, y - CY) - 172 + shore * 0.35
      const rim = edgeDistance(x, y)
      const edge = rim - 32 + shore * 1.1
      const inland = Math.min(river, lake, edge)
      const land = smooth(-3, 7, inland)

      const deep = mix([7, 34, 56], [26, 122, 148], smooth(-70, 0, inland))
      const glint = Math.pow(1 - Math.abs(noise(x / 24, y / 15) * 2 - 1), 8)
      let c = mix(deep, [140, 226, 232], glint * 0.22)
      let h = glint * 0.5

      if (land > 0) {
        const a = PAINT[realm](x, y, n)
        // beach around the land
        const beach = realm === 2 ? 0 : 1 - smooth(4, 17, inland)
        a.c = mix(a.c, [214, 186, 128], beach * 0.75)
        a.h = a.h * (1 - beach * 0.7)
        // the road
        const d = readGrid(trail, x, y) + (noise(x / 12, y / 12) - 0.5) * 12
        const road = 1 - smooth(46, 55, d)
        if (road > 0) {
          const stones = bumps(x / 10, y / 8)
          a.c = mix(a.c, mix(ROAD[realm].map((v) => v * 0.72), ROAD[realm], stones), road * 0.85)
          a.h = a.h * (1 - road) + (3 + stones * 1.6) * road
        }
        const verge = smooth(44, 54, d) * (1 - smooth(54, 72, d))
        a.c = mix(a.c, [20, 14, 10], verge * 0.35)
        c = mix(c, a.c, land)
        h = h + (a.h - h) * land
      }
      // foam where water meets land
      const foam = smooth(-9, -3, inland) * (1 - smooth(-3, 2, inland))
      c = mix(c, [222, 248, 246], foam * 0.55)

      heights[k] = h
      px[k * 4] = c[0]
      px[k * 4 + 1] = c[1]
      px[k * 4 + 2] = c[2]
      px[k * 4 + 3] = 255 * smooth(0, 30, rim)
    }
  }

  // Light from the top left
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const k = y * W + x
      const slope = heights[k + 1] - heights[k - 1] + (heights[k + W] - heights[k - W])
      const light = Math.min(1.45, Math.max(0.5, 1 + slope * 0.1))
      for (let q = 0; q < 3; q++) px[k * 4 + q] *= light
    }
  }
  return image
}

let painted = null
/** The finished landscape as a canvas (painted the first time you ask). */
export function getTerrain() {
  if (!painted) {
    painted = document.createElement('canvas')
    painted.width = W
    painted.height = H
    painted.getContext('2d').putImageData(paint(), 0, 0)
  }
  return painted
}
