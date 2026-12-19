import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { matcher } from '../src/voice/match'
import { rate, samples as decode } from '../src/voice/pcm'

const base = 'public/media/pinyin/booth-'
const data = new Uint8Array(readFileSync(base + '96.bin'))
assert.throws(() => matcher(data.slice(0, -1).buffer), /Invalid phrase/)
assert.throws(() => matcher(new Uint8Array([...data, 0]).buffer), /file size/)
const run = matcher(data.buffer)
assert.equal(run(new Float32Array(rate * 6)), null)
assert.equal(run(new Float32Array(rate / 5).fill(0.1)), null)
assert.equal(run(new Float32Array(rate * 9)), null)

// Distances measured independently using a NumPy implementation. A voice
// plays only one role in this test, either reference or new sample.
const expected = [
  [3.45732032, 4.50408059, 4.28185011, 4.40003317],
  [4.60792366, 2.80879529, 3.85761418, 4.3100084],
  [4.74901518, 3.99016892, 3.53447645, 4.33288221],
  [4.61404819, 4.17626928, 4.16865187, 3.10385938],
]
for (const [i, line] of expected.entries()) {
  const wav = readFileSync(base + i + '.wav')
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  assert.equal(wav.toString('ascii', 8, 16), 'WAVEfmt ')
  assert.equal(wav.readUInt16LE(20), 1)
  assert.equal(wav.readUInt16LE(22), 1)
  assert.equal(wav.readUInt32LE(24), rate)
  assert.equal(wav.readUInt16LE(34), 16)
  assert.equal(wav.readUInt32LE(40), wav.length - 44)
  const samples = Float32Array.from(
    { length: (wav.length - 44) / 2 },
    (_, j) => wav.readInt16LE(44 + j * 2) / 32768,
  )
  const original = new Uint8Array(wav)
  assert.deepEqual(decode(original.buffer), samples)
  assert.throws(() => decode(original.slice(0, -2).buffer), /PCM16/)
  const match = run(samples)
  assert.ok(match?.clear)
  assert.equal(match.ranked[0].id, i)
  for (const m of match.ranked)
    assert.ok(Math.abs(m.distance - line[m.id]) < 1e-5, m.distance + ' vs ' + line[m.id])
  const buffered = new Float32Array(rate * 5)
  buffered.set(
    samples.map((v) => v * 0.22),
    Math.round(rate * 0.82),
  )
  const quiet = run(buffered)
  assert.ok(quiet?.clear)
  assert.equal(quiet.ranked[0].id, i)
}
let seed = 156
const noise = Float32Array.from(
  { length: rate * 2 },
  () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5) * 0.15,
)
assert.ok(!run(noise)?.clear)
