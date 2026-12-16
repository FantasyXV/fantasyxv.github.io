import assert from 'node:assert/strict'
import { pitchFrame, trace } from '../src/voice/pitch'
import { guide, curve, stroke, floor, ceiling } from '../src/voice/plot'
import { choices } from '../src/voice/search'
import { pitchWave } from '../src/voice/wave'
import { tones } from '../content/demos'

for (const rate of [16000, 32000, 44100, 48000, 96000]) {
  const n = 2 ** Math.ceil(Math.log2(rate * 0.04))
  for (const hz of [75, 93, 110, 130, 153, 191, 220, 262, 349, 440]) {
    const frame = Float32Array.from({ length: n }, (_, i) => {
      const p = (2 * Math.PI * i * hz) / rate
      return 0.15 * Math.sin(p) + 0.09 * Math.sin(2 * p + 0.2) + 0.08 * Math.sin(3 * p - 0.1)
    })
    const estimate = pitchFrame(frame, rate)
    assert.ok(Math.abs(estimate / hz - 1) < 0.025, `${rate} Hz, ${hz} Hz input became ${estimate}`)
  }
  assert.equal(pitchFrame(new Float32Array(n), rate), 0)
  assert.equal(pitchFrame(new Float32Array(n).fill(0.2), rate), 0)
  let seed = 193
  const noise = Float32Array.from(
    { length: n },
    () => ((seed = (seed * 48271) % 2147483647) / 2147483647 - 0.5) * 0.22,
  )
  assert.equal(pitchFrame(noise, rate), 0)
}
assert.equal(choices(1, 'wan').best, 0)
assert.equal(choices(2, 'wan').best, 1)
assert.equal(choices(1, 'bian').best, 0)
assert.equal(choices(2, 'bian').best, 0)
// Independently read the fallback clip and compare its contour against
// the four guides with the same detector used on live microphone samples.
for (const { hz } of tones) {
  const samples = guide(hz)
  const file = pitchWave(samples)
  const header = Buffer.from(file)
  assert.equal(header.toString('ascii', 0, 4), 'RIFF')
  assert.equal(header.readUInt32LE(4), file.byteLength - 8)
  assert.equal(header.toString('ascii', 8, 16), 'WAVEfmt ')
  assert.equal(header.readUInt32LE(40), file.byteLength - 44)
  const rate = header.readUInt32LE(24)
  const pcm = Float32Array.from(new Int16Array(file, 44), (n) => n / 32768)
  assert.equal(pcm.length / rate, 0.87)
  for (let i = 10; i < 100; i += 10) {
    const start = Math.round((pcm.length * i) / 100) - 512
    assert.ok(Math.abs(pitchFrame(pcm.slice(start, start + 1024), rate) - samples[i]) < 5)
  }
}
const target = guide(tones[2].hz)
assert.equal(trace([], target), undefined)
const samples = [0, 0, 145, 149, 150, 140, 120, 116, 0, 0, 0, 0, 119, 130, 143, 145, 160, 161, 0, 0].map(
  (hz, i) => ({ ms: 20 * i, hz }),
)
const reading = trace(samples, target)!
assert.ok(reading)
assert.equal(reading.lines.length, 2)
assert.equal(reading.lines[0][0].x, 0)
assert.equal(reading.lines[1].at(-1)?.x, 1)
assert.ok(reading.lines[0].at(-1)!.x < reading.lines[1][0].x)
assert.equal(reading.low, 116)
assert.equal(reading.high, 161)
const other = trace(
  samples.map((p) => ({ ...p, hz: p.hz * 2 })),
  target,
)!
assert.deepEqual(other.lines, reading.lines)
assert.equal(
  trace(
    samples.filter((_, i) => i % 3 === 0),
    target,
  ),
  undefined,
)
const drawing = Array(101).fill(floor)
stroke(drawing, 0, 100, ceiling)
assert.equal(drawing[100], ceiling)
assert.equal(drawing[25], floor + 0.25 * (ceiling - floor))
stroke(drawing, 100, 50, floor)
assert.equal(drawing[75], (floor + ceiling) / 2)
stroke(drawing, 25, 25, 133)
assert.equal(drawing[25], 133)
assert.doesNotMatch(curve(drawing), /undefined|NaN/)
console.log(
  'Verified the pitch estimator at five sample rates, silent and noisy frames, broken contours and drawing.',
)
