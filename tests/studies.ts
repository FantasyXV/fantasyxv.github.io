import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { byRank, functions, ranks } from '../content/ranks'
import { studios } from '../content/studios'
import { check, example } from '../src/benchmark/score'
import { archive, verdicts } from '../src/benchmark/archive'
import { all, models, readFilters, results, trialMarks, types } from '../src/benchmark/results'
import { cutLink, opening, frameAt, restoreCut, runtime } from '../src/cinema/edit'
import { dispatch } from '../src/delivery/limits'
import { readReview, reviewSettings } from '../src/instructions/review'
import { size, generations, swarm } from '../src/delivery/optimize'
import {
  clients,
  report,
  original,
  capacity,
  sharedPlan,
  planQuery,
  verifiedPlan,
} from '../src/delivery/schedule'
import { examples, numerals, raster } from '../src/digits/ink'
import { baseline, impact } from '../src/digits/impact'
import { updates } from '../src/digits/lessons'
import { correct, decode, readDigit } from '../src/digits/network'
import { confusion } from '../src/digits/scorecard'
import { finding } from '../src/fieldnotes/edition'
import { authorize, deliver, run } from '../src/hikari/run'
import { observe, pose } from '../src/piguardian/response'
import { maps } from '../src/search/moves'
import { runs } from '../src/search/archive'
import { axisFor, defaultProblem, trialSummary, runValues } from '../src/search/trials'
import { align, seeds } from '../src/search/plates'
import { schedule } from '../src/tram/route'
import { stillsFor, lines } from '../src/tram/lines'

for (const line of lines)
  for (const l of ['en', 'zh'] as const) {
    const stops = schedule(l, line)
    assert.equal(stops.length, 5)
    assert.equal(new Set(stops.map((s) => s.id)).size, stops.length)
    const stills = 'dist' + stillsFor(line)
    for (const s of stops) {
      assert.ok(existsSync(stills + 'view-' + s.id + '.webp'))
      const project = studios.find((p) => p.id === s.id)
      assert.equal(s.options.length, s.choices.length)
      s.choices.forEach((choice, i) => {
        assert.ok(choice.label && choice.text && choice.mark)
        assert.ok(existsSync(stills + s.id + '-' + i + '.webp'))
        if (project) assert.equal(new URLSearchParams(choice.query).get(project.parameter), project.values[i])
      })
    }
  }
for (const first of [0, 1, 2]) {
  const cut = opening(first)
  cut[1] = { ...cut[1], start: 3, end: 38, close: true }
  assert.equal(runtime(cut), 119)
  assert.equal(frameAt(cut, 42).i, 1)
  assert.equal(frameAt(cut, 120).u, 1)
  const key = new URLSearchParams(cutLink(cut, true)).get('cut')!
  assert.deepEqual(restoreCut(key, first), cut)
  assert.equal(restoreCut(key, (first + 1) % 3), null)
  assert.equal(restoreCut(key.replace('0338', '0333') + '.', first), null)
  assert.equal(restoreCut(key.replace('0338', '0339').replace('0042', '3942'), first), null)
}
for (const correction of [false, true])
  for (const l of ['en', 'zh'] as const) {
    assert.deepEqual(
      [0, 1, 2].map((i) => finding(l, i, correction).v),
      [0, correction ? 1 : 0, 2],
    )
  }
for (const id of [1, 3]) {
  const held = run(id)
  assert.equal(held.receipt, null)
  assert.equal(deliver(held).receipt, null)
  const done = authorize(held)
  assert.deepEqual(done.receipt, held.note)
  assert.equal(deliver(done).event, 'already')
}
const unconfirmed = run(4)
assert.equal(unconfirmed.confirmed, false)
assert.ok(unconfirmed.receipt)
const recovered = deliver(unconfirmed)
assert.equal(recovered.event, 'found')
assert.equal(recovered.receipt, unconfirmed.receipt)
assert.equal(deliver(recovered).event, 'already')

assert.deepEqual(
  [0, 1, 2].map((i) => check(example(i)).strict),
  [false, false, true],
)
for (const renewed of [true, false])
  for (const day of [0, 1])
    for (const citation of [0, 1, 2, 3])
      for (const status of [0, 1, 2]) {
        const s = check({ day, status, renewed, citation })
        assert.equal(s.answer, renewed ? day === 1 : day === 0)
        assert.equal(s.strict, s.answer && status === 0 && citation === (renewed ? 2 : 0))
      }
// Count directly from the published binary verdict fields, independent of
// the chart's categories. Check all 126 views, including small ten-reply slices.
const records = readFileSync('dist' + verdicts, 'utf8')
  .trimEnd()
  .split('\n')
  .slice(1)
  .map((line) => line.split(','))
assert.equal(records.length, 600)
assert.equal(archive.length, 60)
for (const question of ['', ...types])
  for (const language of ['', 'en', 'zh'])
    for (const model of ['', ...models]) {
      const query = { question, language, model }
      assert.deepEqual(readFilters(new URLSearchParams(query)), query)
      const rows = records.filter(
        (r) =>
          (!question || r[1] === question) && (!language || r[2] === language) && (!model || r[4] === model),
      )
      const scores = results(archive, query)
      assert.equal(scores.n, rows.length)
      assert.equal(scores.content, rows.filter((r) => r[7] === '1').length)
      assert.equal(scores.strict, rows.filter((r) => r[8] === '1').length)
      assert.equal(scores.gap, rows.filter((r) => r[7] !== r[8]).length)
      assert.equal(scores.reviewed, rows.filter((r) => r[6]).length)
      assert.equal(scores.automatic, scores.n - scores.reviewed)
      if (question) assert.equal(trialMarks(scores).match(/M/g)?.length, rows.length)
    }
assert.deepEqual(results(archive, all), {
  n: 600,
  content: 572,
  strict: 535,
  gap: 37,
  excluded: 19,
  status: 14,
  ids: 4,
  incorrect: 28,
  reviewed: 309,
  automatic: 291,
})
assert.deepEqual(readFilters(new URLSearchParams('question=constructor&language=bad&model=M6')), all)
for (let tick = 0; tick <= 80; tick++) {
  const visitor = observe(1, tick, false)
  assert.equal(visitor.mail, tick >= 10)
  assert.equal(visitor.led, tick >= 10 && tick < 60)
  assert.equal(observe(2, tick, false).detected, false)
  assert.equal(observe(0, tick, false).greeting, tick >= 10)
  assert.equal(observe(1, tick, true).mail, false)
  assert.equal(observe(0, tick, true).led, visitor.led)
  for (let j = 0; j < 10; j++)
    assert.ok(pose(observe(0, tick + j / 10, false).x).legs.every((d) => !d.includes('NaN')))
}
assert.equal(
  confusion.flat().reduce((a, b) => a + b, 0),
  10000,
)
assert.equal(
  confusion.reduce((a, row, i) => a + row[i], 0),
  9871,
)
const model = decode(Uint8Array.from(readFileSync('dist/models/digits.bin')).buffer)
assert.equal(updates.length, 300)
assert.equal(baseline, 9871)
assert.deepEqual(
  readFileSync('dist/documents/digit-updates.csv'),
  readFileSync('public/documents/digit-updates.csv'),
)
assert.throws(() => decode(new ArrayBuffer(102740)))
for (const [i, pen] of examples.entries()) {
  const input = raster(pen)
  const guess = readDigit(model, input)
  assert.equal(guess.guess, [2, 4, 8][i])
  assert.ok(Math.abs(guess.scores.reduce((a, b) => a + b, 0) - 1) < 1e-7)
  const copy = correct(model, guess, 9)
  const after = readDigit(copy, input)
  // One update raises the chosen score. A very confident 2 stays a 2.
  assert.ok(after.scores[9] > guess.scores[9])
  assert.equal(after.guess, [2, 9, 9][i])
  for (let label = 0; label <= 9; label++) {
    const run = impact(updates, numerals[i], label)
    const final = readDigit(correct(model, guess, label), input)
    assert.equal(run.guess, final.guess)
    assert.equal(run.correct, baseline + run.fixed - run.broken)
    assert.equal(run.results.length, 10)
    for (const [n, [, , top, digit, correctCount, fixed, broken, other]] of run.results.entries()) {
      assert.equal(digit, n)
      assert.equal(top, run.guess)
      const row = confusion[n]
      assert.equal(correctCount, row[n] + fixed - broken)
      assert.ok(broken <= row[n] && fixed + other <= row.reduce((a, b) => a + b, 0) - row[n])
    }
    if (label === numerals[i]) assert.equal(run.broken + run.fixed + run.other, 0)
    if (numerals[i] === 4 && label === 9) {
      assert.deepEqual([run.correct, run.broken, run.fixed, run.other], [9182, 715, 26, 11])
      assert.equal(run.results[4][4], 359)
      assert.equal(run.results[9][4], 1009)
    }
  }
  assert.equal(readDigit(model, input).guess, guess.guess)
}
for (const d of [0, 1]) {
  assert.equal(ranks[d].length, functions.length)
  for (const row of ranks[d])
    assert.equal(
      row.reduce((a, b) => a + b),
      36,
    )
  const mean = byRank(d, -1)
  assert.equal(mean[1].name, 'R-DPASA')
  assert.equal(mean[1].value.toFixed(2), ['2.38', '2.21'][d])
  assert.equal(mean[5].index, 5)
  const higherError: number[] = []
  for (const [i, series] of runs[d].entries()) {
    assert.ok(series.every((row) => row.length === 25 && row.every((n) => Number.isFinite(n) && n >= 0)))
    const [first, final] = trialSummary(series).stats
    const axis = axisFor(series)
    for (const n of series.flat()) {
      for (const log of [true, false]) {
        const height = axis.height(n, log)
        assert.ok(height >= 0 && height <= 100)
        if (n > 0 && log === axis.compressed) assert.ok(height >= 1)
      }
    }
    for (let run = 1; run <= 25; run++) {
      const [a, b] = [...runValues('en', series, run).matchAll(/<b>([^<]+)<\/b>/g)].map((item) =>
        Number(item[1]),
      )
      assert.equal(Math.sign(a - b), Math.sign(series[0][run - 1] - series[1][run - 1]))
    }
    assert.equal(Math.sign(final.mean - first.mean), Math.sign(ranks[d][i][1] - ranks[d][i][5]))
    if (final.mean > first.mean) higherError.push(functions[i])
  }
  assert.deepEqual(higherError, d === 0 ? [6, 24] : [])
  const example = runs[d][defaultProblem]
  const summary = trialSummary(example)
  assert.equal(summary.better, [21, 25][d])
  assert.equal(summary.stats[0].mean.toFixed(2), ['188.25', '268.23'][d])
  assert.ok(example[1].every((n) => n === 200))
}
for (const seed of seeds)
  for (const target of maps) {
    const shifted = align(target, 'relative', seed)
    assert.ok(shifted.fits.every((n) => n === 12))
    const control = align(target, 'original', seed)
    if (target !== maps[0]) assert.ok(control.fits.some((n) => n !== 12))
    if (target.scale !== 1) {
      assert.deepEqual(
        shifted.frames.map((frame) => frame.best.loss),
        shifted.base.map((frame) => frame.best.loss),
      )
      assert.deepEqual(
        shifted.local,
        shifted.base.map((frame) => frame.points),
      )
      assert.deepEqual(control.local[0], control.base[0].points)
    }
  }
for (const arm of ['asked', 'drawing', 'revised']) {
  const saved = { base: 'checked', arm, shade: 'checked' }
  assert.deepEqual(reviewSettings(readReview(new URLSearchParams(saved))), saved)
}
assert.deepEqual(readReview(new URLSearchParams('base=asked&arm=checked&shade=revised')), [
  'pending',
  'pending',
  'pending',
])
for (let delay = 0; delay <= 45; delay++) {
  const checks = report(original, delay)
  assert.equal(checks.distance.toFixed(2), '828.94')
  for (const [i, truck] of checks.trucks.entries()) {
    const lightweight = dispatch(i, delay)
    assert.equal(truck.missed, lightweight.missed)
    assert.equal(truck.returned, lightweight.returned)
  }
}
assert.equal(size * (generations + 1), 20040)
const onTime = report(original, 0)
const compact = planQuery(onTime)
assert.deepEqual(sharedPlan(compact, 0), onTime)
assert.equal(sharedPlan(compact, 1), undefined)
for (const bad of [
  '',
  '-',
  '1',
  '1.'.repeat(1200),
  compact + '.1',
  compact + '-',
  compact.replace('.', '..'),
  compact.replace(/^\d+/, '0'),
  compact.replace(/^\d+/, '101'),
  compact.replace(/^\d+\./, ''),
  compact.replace(/^(\d+)\.\d+/, '$1.$1'),
  compact.replaceAll('.', '-'),
  compact.replaceAll('-', '.'),
]) {
  assert.equal(sharedPlan(bad, 0), undefined)
}
assert.equal(verifiedPlan([...original, []], 0), undefined)
const expected = clients.map((_, i) => i).slice(1)
let previous = Infinity
for (const snapshot of swarm(1, 1001)) {
  if (!snapshot.changed) continue
  const { distance, missed, returns, trucks } = report(snapshot.routes, 1)
  assert.equal(verifiedPlan(snapshot.routes, 1)?.distance, distance)
  assert.ok(distance < previous)
  assert.ok(Math.abs(distance - snapshot.distance) < 1e-7)
  assert.equal(missed, 0)
  assert.equal(returns, 0)
  assert.ok(trucks.every((t) => t.load <= capacity))
  assert.deepEqual(
    snapshot.routes.flat().sort((a, b) => a - b),
    expected,
  )
  previous = distance
}
assert.equal(previous.toFixed(2), '850.57')
console.log('Project stops, editing, model, scoring and schedule checks passed.')
