import { floorPlan } from '../models'

// Integer centimetres in the browser. Origin at the top left of our invented
// room, y increases down the sheet. Only the CAD export uses millimetres.
export const room = { w: 1200, h: 800 }
export const axle = room.w / 2
export const cart = { width: 180, length: 140 }
export const footprint = { w: 200, h: 150 }
export interface Station {
  id: number
  x: number
  y: number
  angle: number
}
export interface Drawing {
  aisle: number
  rows?: number
  machines: Station[]
}
export const label = (id: number) => 'M' + String(id).padStart(2, '0')
export const metres = (cm: number) => (cm / 100).toFixed(cm % 10 === 0 ? 1 : 2) + ' m'

export function generate(aisle: number, rows = 3): Drawing {
  const { banks } = floorPlan(aisle / 100)
  const side = (room.w - aisle) / 2
  const gap = Math.floor((side - banks * footprint.w) / (banks + 1))
  const machines: Station[] = []
  // Preserve the three-row example with extra service space between rows.
  const centers =
    rows === 3
      ? [145, 400, 655]
      : Array.from({ length: rows }, (_, i) => Math.round(((i + 0.5) * room.h) / rows))
  for (const y of centers) {
    for (let i = 0; i < banks * 2; i++) {
      const right = i >= banks
      const index = right ? banks * 2 - i - 1 : i
      const offset = gap + index * (gap + footprint.w) + footprint.w / 2
      machines.push({
        id: machines.length + 1,
        x: right ? room.w - offset : offset,
        y,
        angle: y === centers.at(-1) ? 180 : 0,
      })
    }
  }
  return { aisle, rows, machines }
}

function half(angle: number) {
  return angle % 180 ? { w: footprint.h / 2, h: footprint.w / 2 } : { w: footprint.w / 2, h: footprint.h / 2 }
}
export function limits(m: Station) {
  const { w, h } = half(m.angle)
  return { left: m.x - w, right: m.x + w, top: m.y - h, bottom: m.y + h }
}
export function place(m: Station, x: number, y: number, angle = m.angle): Station {
  const { w, h } = half(angle)
  return {
    ...m,
    angle: (angle + 360) % 360,
    x: Math.min(room.w - w, Math.max(w, Math.round(x))),
    y: Math.min(room.h - h, Math.max(h, Math.round(y))),
  }
}
function touch(a: Station, b: Station) {
  const x = limits(a),
    y = limits(b)
  return x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top
}
function freeWidth(m: Station) {
  return 2 * Math.max(0, Math.abs(m.x - axle) - half(m.angle).w)
}
export function review(plan: Drawing) {
  const conflicts = new Set<number>()
  let clearance = plan.aisle
  let obstacle: Station | undefined
  let intersections = 0,
    inLane = 0
  plan.machines.forEach((m, i) => {
    for (let j = 0; j < i; j++) {
      const b = plan.machines[j]
      if (touch(m, b)) {
        conflicts.add(m.id)
        conflicts.add(b.id)
        intersections++
      }
    }
    const width = freeWidth(m)
    if (width < plan.aisle) {
      conflicts.add(m.id)
      inLane++
    }
    clearance = Math.min(clearance, width)
    if (width < cart.width && (!obstacle || limits(m).bottom > limits(obstacle).bottom)) obstacle = m
  })
  const narrow = plan.aisle < cart.width
  // The cart approaches from the bottom. Stop its front just before contact.
  const entrance = room.h + cart.length / 2
  const exit = -cart.length / 2
  const stop = narrow
    ? entrance
    : obstacle
      ? Math.min(entrance, limits(obstacle).bottom + cart.length / 2 + 2)
      : exit
  return { intersections, inLane, conflicts, clearance, obstacle, narrow, entrance, exit, stop }
}
export type Review = ReturnType<typeof review>

// Candidate edges are the walls, the aisle and the other footprints. For
// axis-aligned rectangles the nearest feasible center lies on one of these
// edges, a corner, or the original x or y. No pixel grid or search service.
export function nearest(plan: Drawing, target: Station) {
  const { w, h } = half(target.angle)
  const others = plan.machines.filter((m) => m.id !== target.id)
  const xs = new Set([target.x, w, room.w - w, axle - plan.aisle / 2 - w, axle + plan.aisle / 2 + w])
  const ys = new Set([target.y, h, room.h - h])
  for (const m of others) {
    const edge = limits(m)
    xs.add(edge.left - w).add(edge.right + w)
    ys.add(edge.top - h).add(edge.bottom + h)
  }
  let best: Station | undefined,
    distance = Infinity
  for (const x of xs)
    for (const y of ys) {
      if (x < w || x > room.w - w || y < h || y > room.h - h) continue
      const d = (target.x - x) ** 2 + (target.y - y) ** 2
      if (d >= distance) continue
      const candidate = { ...target, x, y }
      if (freeWidth(candidate) >= plan.aisle && !others.some((m) => touch(m, candidate))) {
        distance = d
        best = candidate
      }
    }
  return best
}

// There may be plenty of total space and no single gap large enough for a
// new machine. Try respacing one existing column before declining the edit.
export function insert(plan: Drawing, m: Station) {
  const direct = nearest(plan, m)
  if (direct) return { plan: { ...plan, machines: [...plan.machines, direct] }, spaced: false }
  const columns = [...new Set(plan.machines.map((b) => b.x))].sort(
    (a, b) => Math.abs(m.x - a) - Math.abs(m.x - b),
  )
  for (const x of columns) {
    const items = [...plan.machines, { ...m, x }]
    const column = items.filter((b) => b.x === x).sort((a, b) => a.y - b.y)
    const gap = (room.h - column.reduce((sum, b) => sum + half(b.angle).h * 2, 0)) / (column.length + 1)
    if (gap < 0) continue
    let y = gap
    const centers = new Map<number, number>()
    for (const b of column) {
      const { h, w } = half(b.angle)
      if (x - w < 0 || x + w > room.w) break
      centers.set(b.id, Math.round(y + h))
      y += 2 * h + gap
    }
    if (centers.size !== column.length) continue
    const next = { ...plan, machines: items.map((b) => (b.x === x ? { ...b, y: centers.get(b.id)! } : b)) }
    if (!review(next).conflicts.size) return { plan: next, spaced: true }
  }
}
