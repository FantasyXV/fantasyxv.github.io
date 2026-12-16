import { W, H, brush, quay } from './quay'
import type { Choice } from './memory'
import { bakery } from './bakery'

export function street(canvas: HTMLCanvasElement, first: Choice) {
  const c = canvas.getContext('2d', { alpha: false })
  if (!c) return
  const still = document.createElement('canvas')
  still.width = W
  still.height = H
  const base = still.getContext('2d', { alpha: false })
  if (!base) return
  const { r, oval, line } = brush(c)
  const ash = '#232036',
    cream = '#ffe6aa',
    orange = '#ef8d44'
  let scene = first
  function draw(t: number) {
    c!.drawImage(still, 0, 0)
    const noon = scene.day === 17
    // Smoke, broken reflections, floating petals and swallows.
    for (let i = 0; i < 34; i++) {
      const x = 211 + ((i * 89) % 190)
      r(x + Math.sin(i + t * 1.6) * 3, 127 + ((i * 43) % 22), 3 + Math.cos(i + t * 2) * 2, 1, '#ffe4a66b')
    }
    for (let i = 0; i < 2; i++) {
      const x = 210 + ((t * 8 + i * 14) % 148),
        y = 33 + i * 6 + Math.sin(t * 0.7 + i * 0.25) * 5
      const lift = Math.round(Math.sin(t * 7 + i) * 2)
      line(x - 4, y + lift, x, y, ash)
      line(x, y, x + 4, y + lift, ash)
    }
    const late = noon && !scene.returned
    const x = late ? 333 + Math.sin(t * 0.52) * 6 : 286 + Math.sin(t * 0.19) * 58
    const y = 142 + Math.round(Math.sin(t * 1.9))
    for (let i = 0; i < 7; i++) {
      const u = 25 - i
      r(x - u, y - 4 + i, 2 * u, 1, i < 2 ? cream : i === 2 ? orange : ash)
    }
    r(x - 18, y - 12, 36, 8, cream)
    r(x - 20, y - 13, 40, 2, ash)
    r(x - 16, y - 17, 6, 4, ash)
    r(x - 16, y - 17, 6, 2, orange)
    for (let i = -3; i <= 3; i++) r(x + i * 5 - 1, y - 10, 3, 5, noon ? ash : '#f59841')
    r(x + 10, y - 21, 1, 8, ash)
    r(x + 4, y - 20, 6, 3, '#e5474d')
    for (let i = 0; i < 12; i++) {
      const d = (t * 4 + 13 * i) % 16
      r(x - 11 - d + i * 1.45, y + 3 + (i % 3), 4, 1, '#fffdcf9b')
    }
    for (let i = 0; i < 6; i++) {
      const d = (t * 0.88 + i * 0.89) % 6
      oval(x - 14 - d * 1.4, y - 20 - d * 1.6, 2 + Math.floor(d * 0.6), 1 + Math.floor(d * 0.47), '#fff2cf52')
    }
    // A cat on the bench surveys the boat.
    const cy = 170
    const flick = Math.round(Math.sin(t * 2) * 3)
    r(369, cy - 3, 11, 9, '#b95238')
    r(369, cy - 5, 2, 3, ash)
    r(377, cy - 5, 2, 3, ash)
    r(373, cy - 2, 3, 8, cream)
    oval(381, cy + 3, 6, 4, orange)
    r(371, cy + 5, 12, 2, cream)
    if (t % 6 < 5.7) {
      r(370, cy, 1, 2, ash)
      r(376, cy, 1, 2, ash)
    }
    line(385, cy + 4, 391, cy + 1 + flick, orange, 2)
    r(391, cy + 1 + flick, 2, 2, cream)
    for (let i = 0; i < 21; i++) {
      const ph = t * 0.05 + 0.083 * i
      const a = 445 - (ph % 1) * 188 + Math.sin(t * 1.45 + i) * 12 + ((i * 17) % 71)
      const v = 17 + ((ph * 1.42 + i * 0.28) % 1) * 236
      if (a > 480 || a < 186) continue
      r(a, v, Math.sin(t * 5 + i) > 0 ? 3 : 2, 1, '#ffd3b0')
      r(a + Math.sin(t * 3), v + 1, 2, 1, '#ef7895')
    }
  }
  function paint(next: Choice, time: number) {
    if (next.day !== scene.day) bakery(base!, quay(base!, next.day), next.day)
    scene = next
    draw(time)
  }
  bakery(base, quay(base, first.day), first.day)
  draw(0)
  return { draw, paint }
}
