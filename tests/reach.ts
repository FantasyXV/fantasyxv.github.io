import assert from 'node:assert/strict'
import { inspect, move, stopAt, sample } from '../src/reach/geometry'
import { readFileSync } from 'node:fs'

assert.equal(inspect(sample).margin, -4)
assert.deepEqual(move(500, -100, 25), { x: 76, y: -38, angle: 25 })
assert.equal(stopAt(0, 0), 28)
assert.equal(stopAt(0, 1), 14)
assert.equal(stopAt(45, 1), 8)
let total = 0
const measurements = readFileSync('dist/documents/stop-positions.csv', 'utf8').trim().split(/\r?\n/).slice(1)
assert.equal(measurements.length, 91)
for (let angle = -45; angle <= 45; angle++) {
  const a = (angle * Math.PI) / 180
  // Enumerating the four transformed corners checks the compact support
  // formula against the same shapes visitors move on the plate.
  for (let x = -76; x <= 76; x += 4)
    for (let y = -38; y <= 38; y += 2) {
      const points = [-14, 14].flatMap((u) =>
        [-14, 14].map((v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]),
      )
      const margin = Math.min(...points.flat().map((v) => 28 - Math.abs(v)))
      const actual = inspect({ x, y, angle })
      assert.ok(Math.abs(margin - actual.margin) < 1e-8)
      assert.equal(actual.inside[0], Math.abs(x) <= 28 && Math.abs(y) <= 28)
      assert.equal(actual.inside[1], margin >= -1e-9)
      total++
    }
  for (const i of [0, 1]) {
    const x = stopAt(angle, i)
    assert.equal(inspect({ x, angle, y: 0 }).inside[i], true)
    assert.equal(inspect({ x: x + 1, angle, y: 0 }).inside[i], false)
  }
  const end = stopAt(angle, 1)
  assert.equal(measurements[angle + 45], [angle, 28, end, 28 - end].join(','))
}
console.log('Checked', total, 'rotated placements and the first accepted step of both stopping rules.')
