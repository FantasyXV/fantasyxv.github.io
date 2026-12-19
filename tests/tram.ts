import { playhead, onAir } from '../src/tram/broadcast'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readSetup } from '../src/line/setup'
import { schedule } from '../src/line/model'
import { fit, flight, frameAt, near } from '../src/tram/camera'
import { races, trials, drawings, memories } from '../src/tram/lab'
import { count, examples, itinerary, outcome, stops } from '../src/tram/route'

assert.deepEqual(
  races.map((r) => r.duration),
  [27, 29, 13, 29],
)
for (const r of races) {
  const share = readSetup(r.setup)
  assert.ok(share)
  assert.equal(schedule(share.line).duration, r.duration)
  assert.equal(share.view, 'timing')
}
assert.deepEqual(
  trials.map((t) => [t.x, t.margin]),
  [
    [28, -14],
    [14, 0],
  ],
)
assert.deepEqual(
  drawings.map((d) => [d.clearance, !!d.obstacle]),
  [
    [160, true],
    [240, false],
  ],
)
for (const l of ['en', 'zh'] as const) {
  const route = itinerary(l)
  assert.deepEqual(
    route.map((s) => s.options.length),
    count,
  )
  for (const j of [0, 1]) {
    assert.deepEqual(
      memories(l, j).map((book) => book.length > 0),
      [true, j === 0, j === 1],
    )
  }
  for (const [i, stop] of stops.entries()) {
    assert.ok(examples[i] >= 0 && examples[i] < count[i])
    for (const key of [stop, 'view-' + stop]) assert.ok(existsSync('dist/images/rail/' + key + '.webp'))
    for (let j = 0; j < count[i]; j++) {
      const result = outcome(l, i, j)
      assert.ok(result.mark && result.text)
      assert.doesNotMatch(result.mark + result.text, /NaN|undefined/)
      assert.ok(existsSync('dist/images/rail/' + stop + '-' + j + '.webp'))
    }
  }
}
// Both takes fall inside the same stop. The final frame restores the sign.
assert.deepEqual([1.4, 2.5, 4.6, 6.5].map(onAir), [-1, 0, 1, -1])
assert.ok(playhead(3.28) > 0.3 && playhead(3.28) < 0.5)
assert.ok(playhead(5.38) > 0.8 && playhead(5.38) < 1)
assert.equal(playhead(6.25), 1)
assert.equal(examples[0], 0)

// Skipping a station turns the dial along the shorter arc. A portrait
// viewport must fit the same landmarks as a wide screen.
for (const aspect of [0.46, 1, 1.78, 2.6]) {
  for (let from = -1; from < 5; from++)
    for (let to = -1; to < 5; to++) {
      const a = fit(frameAt(from), aspect),
        b = fit(frameAt(to), aspect)
      assert.ok(b.span * aspect >= (to === -1 ? 20 : 6.49))
      for (const t of [0, 0.125, 0.5, 0.875, 1]) {
        const frame = flight(a, b, t)
        assert.ok(Object.values(frame).every(Number.isFinite))
        assert.ok(Math.abs(frame.angle - a.angle) <= Math.PI + 0.0001)
        if (t === 1) assert.ok(Math.abs(near(b.angle, frame.angle) - b.angle) < 1e-6)
      }
    }
}
console.log('Checked 13 station choices, shared editor timing, 144 camera routes and fallback pictures.')
