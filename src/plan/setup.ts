import { axle, footprint, generate, limits, place, room, type Drawing, type Station } from './geometry'

export type Edit = { plan: Drawing; id: number }

// The two tram positions are 40 cm apart, on exactly the editor's grid.
export function cartTrial(blocked: boolean): Edit {
  const plan = generate(240, 2)
  const moved = plan.machines[1]
  const gap = plan.aisle / 2 - (blocked ? 40 : 0)
  plan.machines[1] = place(moved, axle - gap - footprint.w / 2, moved.y)
  return { plan, id: moved.id }
}

export function encodeDrawing({ plan, id }: Edit) {
  return [
    [plan.aisle, plan.rows ?? 3, id].join('.'),
    ...plan.machines.map((m) => [m.id, m.x, m.y, m.angle / 90].join('.')),
  ].join('_')
}

// Use readable commands for the three featured positions. Any edit, even
// a change of selection, must survive the trip back to the desktop.
export function exactFit() {
  const edit = cartTrial(true)
  const machine = edit.plan.machines.find((m) => m.id === edit.id)!
  machine.x -= 10
  return encodeDrawing(edit)
}
const examples = new Map([
  [encodeDrawing(cartTrial(true)), 'blocked'],
  [exactFit(), 'blocked --move=-10,0'],
  [encodeDrawing(cartTrial(false)), 'clear'],
])
export function drawingCommand(edit: Edit) {
  const code = encodeDrawing(edit)
  return 'node tools/check.mjs ' + (examples.get(code) ?? code)
}

// A copied drawing contains only integer centimetres and quarter turns.
// Overlaps are valid experiments. Out-of-room coordinates and ambiguous
// IDs would break selection and DXF export, so reject the entire snapshot.
export function readDrawing(code: string): Edit | undefined {
  if (code === 'blocked' || code === 'clear') return cartTrial(code === 'blocked')
  if (code.length > 1200) return
  const [meta, ...items] = code.split('_')
  if (!/^\d{3}\.[2-5]\.[1-9]\d?$/.test(meta) || !items.length || items.length > 64) return
  const [aisle, rows, id] = meta.split('.').map(Number)
  if (aisle < 100 || aisle > 600 || aisle % 10) return
  const machines: Station[] = []
  const seen = new Set<number>()
  for (const item of items) {
    if (!/^[1-9]\d?\.\d{1,4}\.\d{1,3}\.[0-3]$/.test(item)) return
    const [key, x, y, turns] = item.split('.').map(Number)
    if (seen.has(key)) return
    const m = { id: key, x, y, angle: turns * 90 }
    const e = limits(m)
    if (e.left < 0 || e.right > room.w || e.top < 0 || e.bottom > room.h) return
    seen.add(key)
    machines.push(m)
  }
  if (!seen.has(id)) return
  return { id, plan: { aisle, rows, machines } }
}
