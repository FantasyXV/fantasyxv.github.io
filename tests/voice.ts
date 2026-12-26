import assert from 'node:assert/strict'
import { pitchFrame, trace } from '../src/voice/pitch'
import { guide, curve, stroke, floor, ceiling } from '../src/voice/plot'
import { parseLists, readings, winner, shortlist } from '../src/voice/search'
import { bookAudio, bookCuts, spans } from '../src/voice/playback'
import { phrases, phraseAudio } from '../content/mandarin'
import { alignment, repair } from '../content/ctc'
import { lineScore } from '../src/voice/repair'
import { runs, air } from '../content/recognition-runs'
import { readFileSync } from 'node:fs'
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
for (const [i, p] of phrases.entries()) {
  const rec = runs[p.key]
  const { first, second, letterRank, syllableRank, factor } = readings(p)
  const ranked = shortlist(p)
  for (let a = 0; a <= 5; a++)
    for (let b = 0; b <= 5; b++) {
      const limits = parseLists(p, new URLSearchParams(`letters=${a}&syllables=${b}`))
      if (!a && !b) {
        assert.equal(limits, undefined)
        continue
      }
      assert.ok(limits)
      assert.equal(limits.letters, Math.min(a, rec.letters.length))
      assert.equal(limits.syllables, Math.min(b, rec.syllables.length))
      const cut = shortlist(p, limits)
      const expected = ranked
        .map((r) => ({
          ...r,
          letters: r.letters > a ? 0 : r.letters,
          syllables: r.syllables > b ? 0 : r.syllables,
        }))
        .filter((r) => r.letters || r.syllables)
      assert.deepEqual(cut, expected)
      assert.ok(cut.length > 0)
    }
  for (const raw of [
    '',
    'letters=3',
    'letters=1&syllables=6',
    'letters=-2&syllables=1',
    'letters=1&syllables=01',
    'letters=1&syllables=NaN',
  ]) {
    assert.equal(parseLists(p, new URLSearchParams(raw)), undefined)
  }
  assert.ok(ranked.every((r) => r.letters || r.syllables))
  assert.deepEqual(
    ranked.map((r) => r.seq).sort(),
    [...new Set([...rec.letters, ...rec.syllables])]
      .filter((x) => !x.includes(' yaog ') && !x.includes(' zon '))
      .sort(),
  )
  assert.equal(
    ranked.findIndex((r) => r.seq === second),
    i === 0 ? 2 : 0,
  )
  assert.equal(ranked[0].seq, i ? second : 'wo yao mai diao')
  const time = alignment[p.key]
  assert.equal(time.letters.length, rec.letters[0].replaceAll(' ', '').length)
  assert.equal(time.syllables.length, rec.han.length)
  for (const marks of [time.letters, time.syllables])
    assert.ok(marks.every((v, j) => v >= 0 && v < time.frames && (j === 0 || v > marks[j - 1])))
  assert.equal(rec.han, p.han)
  assert.equal(first, rec.letters[0])
  assert.equal(first.split(' ')[p.at], p.heard)
  assert.equal(second.split(' ')[p.at], p.target)
  assert.equal(second, p.pinyin.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
  assert.deepEqual(
    [letterRank, syllableRank],
    [
      [2, 5],
      [0, 2],
      [0, 2],
      [2, 2],
    ][i],
  )
  assert.equal(Math.round(factor), [2, 413, 170, 73][i])
  assert.equal(winner(p, 1), first)
  assert.equal(winner(p, 2), second)
  const bytes = readFileSync('public' + phraseAudio(p))
  assert.equal(bytes.readUInt32LE(24), 16000)
  const duration = bytes.readUInt32LE(40) / 32
  const both = spans(p, {})
  assert.ok(both[0].until < both[1].from && both[1].until <= duration)
  for (const [j, clip] of both.entries()) {
    assert.equal(clip.cuts.length, p.han.length + 1)
    for (let k = 0; k < p.han.length; k++) {
      const segment = spans(p, { syllable: k })[j]
      assert.ok(segment.from >= clip.from && segment.until <= clip.until && segment.until > segment.from)
      assert.equal(rec.waves[j][k].length, 40)
    }
  }
}
const books = readFileSync('public' + bookAudio)
assert.equal(books.readUInt32LE(24), 16000)
assert.equal(books.readUInt32LE(40), 68000 * 2)
const pair = spans(phrases[0], { book: 'pair' })
assert.equal(pair.length, 2)
for (const take of [0, 1] as const) {
  const cuts = bookCuts[take]
  const [whole] = spans(phrases[0], { book: take })
  const [mai] = spans(phrases[0], { book: take, syllable: 1 })
  assert.deepEqual(mai, pair[take])
  assert.deepEqual([whole.from, mai.from, mai.until, whole.until], cuts)
  assert.ok(whole.from >= take * 2125 && whole.until <= (take + 1) * 2125)
  assert.ok(whole.from < mai.from && mai.from < mai.until && mai.until < whole.until)
}
const clip = readFileSync('public' + phraseAudio(repair))
assert.equal(clip.readUInt32LE(40), alignment.repair.samples * 2)
assert.equal(spans(phrases[0], { analysis: 'repair' })[0].until, 2050)
assert.equal(repair.letters.replace('yaog', 'yao'), repair.syllables)
assert.equal(repair.letters.replaceAll(' ', '')[alignment.repair.letters.indexOf(32)], 'g')
assert.equal(repair.syllables.split(' ')[alignment.repair.syllables.indexOf(29)], 'yao')
assert.deepEqual(repair.scores.yao, runs.ticket.context[1])
assert.ok(Math.abs(lineScore('yao') + 37.564964) < 1e-6)
assert.ok(Math.abs(lineScore('yang') + 50.462764) < 1e-6)
assert.deepEqual(
  air.slice(8, 11).map((r) => r.slice(0, 2)),
  [
    ['piao', 'piao'],
    ['biao', 'biao'],
    ['gao', 'biao'],
  ],
)
assert.equal(readFileSync('public/media/pinyin/aspiration.wav').readUInt32LE(40), air.length * 526 * 32)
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
