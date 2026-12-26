import assert from 'node:assert/strict'
import {
  cart,
  generate,
  insert,
  limits,
  nearest,
  place,
  review,
  room,
  type Drawing,
  type Station,
} from '../src/plan/geometry'
import { exportDxf } from '../src/plan/drawing'
import { cartTrial, drawingCommand, encodeDrawing, exactFit, readDrawing } from '../src/plan/setup'

assert.equal(drawingCommand(cartTrial(true)), 'node tools/check.mjs blocked')
assert.equal(drawingCommand(readDrawing(exactFit())!), 'node tools/check.mjs blocked --move=-10,0')
assert.equal(drawingCommand(cartTrial(false)), 'node tools/check.mjs clear')

for (let aisle = 100; aisle <= 600; aisle += 10) {
  for (const rows of [2, 3, 4, 5]) {
    const candidate = generate(aisle, rows)
    const edit = { plan: candidate, id: 1 }
    assert.equal(drawingCommand(edit), 'node tools/check.mjs ' + encodeDrawing(edit))
    assert.equal(candidate.machines.length, (aisle <= 400 ? 4 : 2) * rows)
    assert.equal(review(candidate).conflicts.size, 0)
    for (const m of candidate.machines) {
      const edges = limits(m)
      assert.ok(edges.top >= 0 && edges.left >= 0 && edges.bottom <= room.h && edges.right <= room.w)
    }
  }
  const plan = generate(aisle)
  const check = review(plan)
  assert.equal(plan.machines.length, aisle <= 400 ? 12 : 6)
  assert.equal(check.narrow, aisle < 180)
  assert.equal(check.conflicts.size, 0)
  assert.equal(check.clearance, aisle)
  assert.equal(check.stop, check.narrow ? check.entrance : check.exit)
  const dx = exportDxf(plan)
  assert.equal(dx.match(/\bPOLYLINE\b/g)?.length, plan.machines.length + 1)
  assert.equal(dx.match(/\bVERTEX\b/g)?.length, 4 * (plan.machines.length + 1))
  assert.ok(dx.includes('12000 x 8000') && dx.endsWith('EOF\r\n'))
  assert.doesNotMatch(dx, /NaN|undefined|Infinity/)
}
const plan = generate(300),
  piece = plan.machines[5]
function shifted(x: number, y = 400, angle = 0): Drawing {
  return { ...plan, machines: plan.machines.map((m) => (m === piece ? place(m, x, y, angle) : m)) }
}
assert.equal(review(shifted(350)).conflicts.size, 0)
assert.equal(review(shifted(351)).inLane, 1)
assert.equal(review(shifted(410)).obstacle, undefined)
assert.equal(review(shifted(410)).clearance, cart.width)
assert.equal(review(shifted(411)).obstacle?.id, 6)
assert.equal(review(shifted(411)).stop, 547)
assert.equal(review(shifted(436, 400, 90)).stop, 572)
assert.equal(review(shifted(116)).intersections, 1)
assert.deepEqual(limits(place(piece, -200, 900, 90)), { left: 0, top: 600, right: 150, bottom: 800 })
const overlap = shifted(627, 410)
const fixed = nearest(overlap, overlap.machines[5])!
assert.equal(fixed.x, 350)
assert.equal(fixed.y, 410)
assert.ok(!review(shifted(fixed.x, fixed.y)).conflicts.size)

let expanded = plan
for (let id = 13; id <= 20; id++) {
  const next = insert(expanded, { ...piece, id })
  assert.ok(next)
  expanded = next.plan
  assert.equal(expanded.machines.length, id)
  assert.equal(review(expanded).conflicts.size, 0)
}
assert.equal(insert(expanded, { ...piece, id: 21 }), undefined)
assert.equal(plan.machines.length, 12)
assert.equal(plan.machines[5].y, 400)

// Compare the edge solver against an exhaustive 5 cm grid. The chosen
// layouts use multiples of 5 cm so all possible optimum edges are included.
function legal(plan: Drawing, p: Station) {
  const wide = p.angle % 180 === 0
  const x = wide ? 100 : 75,
    y = wide ? 75 : 100
  return (
    p.x >= x &&
    p.x <= 1200 - x &&
    p.y >= y &&
    p.y <= 800 - y &&
    Math.abs(p.x - 600) >= plan.aisle / 2 + x &&
    plan.machines.every(
      (m) =>
        m.id === p.id ||
        Math.abs(p.x - m.x) >= x + (m.angle % 180 ? 75 : 100) ||
        Math.abs(p.y - m.y) >= y + (m.angle % 180 ? 100 : 75),
    )
  )
}
for (let i = 0; i < 40; i++) {
  const input = generate(220 + (i % 7) * 30)
  input.machines = input.machines.map((m, j) => place(m, Math.round(m.x / 5) * 5, m.y, ((j * i) % 4) * 90))
  const example = place(input.machines[0], (i * 125) % room.w, (i * 65) % room.h, (i % 2) * 90)
  const result = nearest(input, example)
  const dist = (x: number, y: number) => (x - example.x) ** 2 + (y - example.y) ** 2
  let minimum = Infinity
  for (let x = 75; x <= 1125; x += 5)
    for (let y = 75; y <= 725; y += 5) {
      if (dist(x, y) < minimum && legal(input, { ...example, x, y })) minimum = dist(x, y)
    }
  if (result) assert.ok(legal(input, result))
  assert.equal(result ? dist(result.x, result.y) : Infinity, minimum)
}
console.log(
  'Validated 204 width and row combinations, cart clearance, edits, DXF geometry and 40 exhaustive placement comparisons.',
)
