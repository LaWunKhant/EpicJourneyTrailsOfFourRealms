<script setup>
// Small moving lights on the map: fireflies, sand, bubbles, embers,
// water flowing to the centre, and lights that run along the trail.
import { onMounted, onUnmounted, ref } from 'vue'
import { TRAIL_POINTS, WORLD, SLICES, DISC_R, CORE_R } from './layout.js'

const canvas = ref(null)
let frame = 0
const R = Math.random

// A box around the middle of each realm slice
const AREAS = SLICES.map((s) => [s.center.x - DISC_R * 0.32, s.center.y - DISC_R * 0.32, DISC_R * 0.64, DISC_R * 0.64])
const KINDS = [
  { n: 26, color: '190,255,120', size: 2.6, vx: 0, vy: -4, wander: 16 }, // fireflies
  { n: 26, color: '255,226,160', size: 1.9, vx: 46, vy: 5, wander: 6 }, // sand in the wind
  { n: 26, color: '190,250,255', size: 3.4, vx: 0, vy: -22, wander: 7, ring: true }, // bubbles
  { n: 26, color: '255,140,60', size: 2.3, vx: 6, vy: -20, wander: 10 }, // embers
]

function spawn(realm) {
  const [x, y, w, h] = AREAS[realm]
  return { realm, x: x + R() * w, y: y + R() * h, age: 0, life: 3 + R() * 5, seed: R() * 6.28 }
}
const bits = KINDS.flatMap((k, realm) => Array.from({ length: k.n }, () => ({ ...spawn(realm), age: R() * 3 })))
const flow = Array.from({ length: 44 }, (_, i) => ({ side: i % 4, d: R(), off: (R() - 0.5) * 18, v: 0.05 + R() * 0.05 }))

function drawBit(c, b, dt) {
  const k = KINDS[b.realm]
  b.age += dt
  if (b.age > b.life) Object.assign(b, spawn(b.realm))
  b.x += (k.vx + Math.sin(b.age * 1.7 + b.seed) * k.wander) * dt
  b.y += (k.vy + Math.cos(b.age * 1.3 + b.seed) * k.wander * 0.6) * dt
  const alpha = Math.sin((b.age / b.life) * Math.PI)
  c.beginPath()
  c.arc(b.x, b.y, k.size, 0, 6.29)
  if (k.ring) {
    c.strokeStyle = `rgba(${k.color},${alpha * 0.8})`
    c.stroke()
    return
  }
  c.fillStyle = `rgba(${k.color},${alpha * 0.9})`
  c.fill()
  c.beginPath()
  c.arc(b.x, b.y, k.size * 3, 0, 6.29)
  c.fillStyle = `rgba(${k.color},${alpha * 0.16})`
  c.fill()
}

/** Foam on the four rivers, running into the centre. */
function drawFlow(c, f, dt) {
  f.d += f.v * dt * (1 + f.d)
  if (f.d > 1) f.d = 0
  // sparks flow along the cracks (slice borders) into the core
  const a = (SLICES[f.side % SLICES.length].a0 * Math.PI) / 180
  const [dx, dy] = [Math.cos(a), Math.sin(a)]
  const far = DISC_R - 20
  const r = far + (CORE_R - far) * f.d
  const x = WORLD.cx + dx * r + dy * f.off
  const y = WORLD.cy + dy * r + dx * f.off
  c.strokeStyle = `rgba(255,230,160,${Math.sin(f.d * Math.PI) * 0.7})`
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x + dx * 16, y + dy * 16)
  c.stroke()
}

/** Four golden lights show which way the trail goes. */
function drawRunners(c, time) {
  const total = TRAIL_POINTS.length
  for (let i = 0; i < 4; i++) {
    for (let t = 0; t < 26; t++) {
      const p = TRAIL_POINTS[(Math.floor(time * 34 + (i * total) / 4) - t + total) % total]
      c.fillStyle = `rgba(255,222,130,${0.5 * (1 - t / 26)})`
      c.beginPath()
      c.arc(p.x, p.y, 8 * (1 - t / 32), 0, 6.29)
      c.fill()
    }
  }
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = canvas.value.getContext('2d')
  c.scale(canvas.value.width / WORLD.w, canvas.value.height / WORLD.h)
  c.lineWidth = 2
  let last = performance.now()
  const tick = (now) => {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
    last = now
    c.clearRect(0, 0, WORLD.w, WORLD.h)
    flow.forEach((f) => drawFlow(c, f, dt))
    drawRunners(c, now / 1000)
    bits.forEach((b) => drawBit(c, b, dt))
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
})
onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template><canvas ref="canvas" class="w-layer" :width="WORLD.w * 0.75" :height="WORLD.h * 0.75"></canvas></template>
