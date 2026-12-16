import assert from 'node:assert/strict'
import { trips } from '../content/route-map'
import { busLimit, busWidth, onFilm, onRoad, roadY } from '../src/sketchbook/lens'

for (let x = 0; x <= busLimit; x++) {
  const [u] = onFilm(x, roadY)
  assert.equal(onRoad(u), x)
  assert.equal(busWidth(x), busWidth(-x))
  assert.ok(busWidth(x) > 0)
  if (x > 0) assert.ok(busWidth(x) <= busWidth(x - 1))
}
assert.equal(busWidth(0), 100)
assert.ok(busWidth(busLimit) < 30)
const served = new Set<string>()
let distance = 0
for (const trip of trips) {
  const points = trip.points.split(' ')
  assert.equal(points[0], '40,40')
  assert.equal(points.at(-1), points[0])
  assert.equal(trip.margin.length, points.length - 2)
  assert.ok(trip.margin.every((x) => Number.isInteger(x) && x >= 0))
  for (const point of points.slice(1, -1)) served.add(point)
  let length = 0
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i].split(',').map(Number)
    const [a, b] = points[i - 1].split(',').map(Number)
    length += Math.hypot(x - a, y - b)
  }
  distance += length
  assert.equal(trip.distance, Number(length.toFixed(2)))
  // All stops in the saved plan have zero waiting time and take 90 units to serve.
  assert.equal(trip.returnMargin, Math.floor(1236 - length - 90 * trip.margin.length))
}
assert.equal(served.size, 100)
assert.equal(distance.toFixed(2), '828.94')
console.log('Checked fisheye inverse projection and distances and depot times for all 100 deliveries.')
