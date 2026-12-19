import assert from 'node:assert/strict'
import { statSync, readFileSync } from 'node:fs'
import { measureInk } from '../src/piano/engraving'
import { measures, nocturne, noteName, midiFile, durationOf } from '../src/piano/score'
import { rootFor } from '../src/piano/sound'

const files = new Set<string>()
for (let pitch = 48; pitch <= 84; pitch++) {
  const root = rootFor(pitch)
  assert.ok(Math.abs(pitch - root) <= 2)
  files.add('dist/media/keys/' + noteName(root).replace('♯', 's') + '.mp3')
}
assert.equal(files.size, 10)
for (const file of files) assert.ok(statSync(file).size > 60000)
assert.equal(measures.length, 8)
assert.deepEqual(
  measures.map((m) => m.shape),
  [0, 1, 2, 3, 0, 1, 2, 3],
)
assert.equal(nocturne.length, 79)
for (const [i, m] of measures.entries()) {
  for (const width of [263, 426, 440]) {
    const printed = Array.from(
      measureInk(i, width).matchAll(/data-head="(\d+)" data-pitch="(\d+)"/g),
      ([, id, key]) => [Number(id), Number(key)],
    )
    assert.deepEqual(
      printed.sort((a, b) => a[0] - b[0]),
      m.notes.map((n, j) => [j, n.midi]),
    )
  }
}
assert.equal(readFileSync('dist/documents/Taipei-in-Four-Tones.pdf').toString('ascii', 0, 5), '%PDF-')
assert.ok(
  readFileSync('dist/documents/Taipei-at-Dusk.pdf').equals(
    readFileSync('dist/documents/Taipei-in-Four-Tones.pdf'),
  ),
)
assert.equal(Math.ceil(durationOf(nocturne)), 20)
for (const [index, note] of nocturne.entries()) {
  if (index) assert.ok(note.time >= nocturne[index - 1].time)
  assert.ok(note.strength > 0 && note.strength <= 1)
  assert.ok(note.duration > 0 && note.duration < 4)
  assert.ok(note.midi >= 48 && note.midi <= 84)
}

// Decode the one-track file independently of the encoder. Each release must
// correspond to a currently depressed key, with no orphaned notes.
function readPiano(bytes: Uint8Array) {
  const b = Buffer.from(bytes)
  assert.equal(b.toString('ascii', 0, 4), 'MThd')
  assert.equal(b.readUInt32BE(4), 6)
  assert.equal(b.readUInt16BE(8), 0)
  assert.equal(b.readUInt16BE(10), 1)
  assert.equal(b.readUInt16BE(12), 480)
  assert.equal(b.toString('ascii', 14, 18), 'MTrk')
  assert.equal(b.readUInt32BE(18), b.length - 22)
  let pos = 22,
    tick = 0
  const held = new Map<number, number>()
  const notes: number[][] = []
  while (pos < b.length) {
    let delta = 0
    do {
      delta = delta * 128 + (b[pos] & 127)
    } while (b[pos++] & 128)
    tick += delta
    const event = b[pos++]
    if (event === 255) {
      const meta = b[pos++]
      const size = b[pos++]
      if (meta === 47) {
        assert.equal(size, 0)
        assert.equal(pos, b.length)
        assert.equal(held.size, 0)
        return notes
      }
      assert.equal(meta, 81)
      assert.equal(b.readUIntBE(pos, size), 500000)
      pos += size
    } else if (event === 192) {
      assert.equal(b[pos++], 0)
    } else {
      const key = b[pos++],
        velocity = b[pos++]
      if (event === 144) {
        assert.ok(velocity > 0 && velocity <= 127)
        assert.ok(!held.has(key))
        held.set(key, tick)
      } else {
        assert.equal(event, 128)
        const start = held.get(key)!
        assert.ok(start < tick)
        notes.push([key, start, tick])
        held.delete(key)
      }
    }
  }
  throw new Error('Missing end of track')
}
const music = readPiano(midiFile(nocturne))
assert.equal(music.length, nocturne.length)
assert.deepEqual(
  music.map(([key, tick]) => [key, tick]).sort(),
  nocturne.map((n) => [n.midi, Math.round(n.time * 960)]).sort(),
)
assert.deepEqual(
  readPiano(midiFile([0, 0.1, 0.1, 27].map((time) => ({ time, duration: 0.25, strength: 0.82, midi: 60 })))),
  [
    [60, 0, 96],
    [60, 96, 336],
    [60, 25920, 26160],
  ],
)
console.log('Read back the 79-note étude, overlapping keys and a long rest. Checked all 37 piano pitches.')
