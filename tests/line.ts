import assert from 'node:assert/strict'
import { journey, moment, production, schedule, visitLog, workshop, type Line } from '../src/line/model'

import { encodeSetup, readSetup } from '../src/line/setup'
import { comparisonSetup, comparisons, partTrace } from '../src/line/comparison'

const bench = schedule(workshop)
assert.equal(bench.duration, 29)
assert.deepEqual(
  bench.parts.map((p) => p.done),
  [8, 11, 14, 17, 20, 23, 26, 29],
)
assert.deepEqual(bench.block, { at: 8, id: 5, station: 0 })
assert.deepEqual(journey(bench.parts[4]), {
  active: 8,
  waiting: 8,
  spans: [
    { start: 4, end: 8, waiting: false },
    { start: 8, end: 16, waiting: true },
    { start: 16, end: 20, waiting: false },
  ],
})
const stopped = moment(bench, 8)
assert.deepEqual(
  stopped.stations.map((row) => row.map((p) => p.id)),
  [[5, 6, 7, 8], [3, 4], [2], []],
)
assert.equal(stopped.stations[0][0].state, 'held')
assert.equal(stopped.stations[1][1].state, 'queued')
assert.equal(stopped.done, 1)
assert.deepEqual(
  comparisons.map((r) => r.duration),
  [29, 29, 13],
)
assert.deepEqual(
  comparisons.map((r) => r.block?.at),
  [8, 11, undefined],
)
assert.deepEqual(partTrace(bench, 5).segments, [
  { start: 4, end: 8, state: 'work' },
  { start: 8, end: 10, state: 'held' },
  { start: 10, end: 16, state: 'queue' },
  { start: 16, end: 20, state: 'work' },
])
for (const { id } of bench.parts) {
  const [original, extra, fast] = comparisons.map((run, i) => {
    const trace = partTrace(run, id)
    const route = journey(run.parts[id - 1])
    assert.equal(trace.held + trace.queued, route.waiting)
    assert.equal(trace.done - trace.enter, route.waiting + route.active)
    let cursor = trace.enter
    for (const segment of trace.segments) {
      assert.equal(segment.start, cursor)
      assert.ok(segment.end > segment.start)
      cursor = segment.end
    }
    assert.equal(cursor, trace.done)
    const setup = comparisonSetup(i, id)
    assert.deepEqual(readSetup(encodeSetup(setup)), setup)
    assert.equal(setup.time, Math.min(8, id + 3))
    assert.equal(setup.line, run.line)
    assert.equal(setup.part, id)
    return trace
  })
  assert.equal(original.done, extra.done)
  assert.ok(original.held >= extra.held)
  assert.equal(original.held - extra.held, extra.queued - original.queued)
  assert.equal(fast.held + fast.queued, 0)
  assert.equal(original.done - fast.done, 2 * id)
}
assert.equal(schedule(production).duration, 88.5)
assert.deepEqual(schedule(production).block, { at: 5, id: 2, station: 0 })

for (const source of [workshop, production]) {
  const revised = structuredClone(source)
  revised.stations.find((s) => s.kind === 'machine')!.value = 1
  assert.equal(schedule(revised).duration, source === workshop ? 13 : 63.5)
  if (source === workshop) assert.equal(schedule(revised).block, null)
}

function verify(line: Line) {
  const batch = schedule(line)
  for (const view of ['model', 'plan', 'timing'] as const) {
    const setup = {
      origin: 'mill' as const,
      line,
      selected: line.stations.length - 1,
      part: line.batch,
      time: 2.15,
      view,
    }
    const compact = encodeSetup(setup)
    assert.deepEqual(readSetup(compact), setup)
    assert.equal(encodeSetup({ ...setup, time: 2.1999 }), compact)
  }
  assert.equal(batch.parts.length, line.batch)
  const slots = new Map<string, number>()
  const times = new Set<number>()
  let count = 0
  for (const part of batch.parts) {
    const trace = journey(part)
    assert.equal(trace.active + trace.waiting, part.done - part.enter)
    assert.equal(trace.spans[0].start, part.enter)
    assert.equal(trace.spans.at(-1)!.end, part.done)
    for (const [i, span] of trace.spans.entries()) {
      assert.ok(span.end > span.start)
      if (i) {
        assert.equal(trace.spans[i - 1].end, span.start)
        assert.notEqual(trace.spans[i - 1].waiting, span.waiting)
      }
      const mid = moment(batch, (span.start + span.end) / 2)
        .stations.flat()
        .find((p) => p.id === part.id)!
      assert.equal(mid.state !== 'work', span.waiting)
    }
    let t = part.enter
    for (const v of part.visits) {
      assert.equal(v.start, t)
      assert.ok(v.start <= v.end && v.end <= v.leave)
      const key = v.station + '/' + v.slot
      assert.ok((slots.get(key) || 0) <= v.start)
      slots.set(key, v.leave)
      times.add(v.start)
      times.add(v.end)
      t = v.leave
      count++
    }
    assert.equal(part.done, t)
  }
  assert.equal(visitLog(batch).trim().split('\r\n').length, count + 1)
  for (const time of times) {
    const snap = moment(batch, time)
    const all = snap.stations.flat()
    assert.equal(snap.pending + snap.done + all.length, line.batch)
    assert.ok(all.every((p) => p.progress >= 0 && p.progress <= 1))
    assert.equal(new Set(all.map((p) => p.id)).size, all.length)
  }
  assert.equal(moment(batch, batch.duration).done, line.batch)
}
for (const src of [workshop, production])
  for (const feed of [0.5, 1, 1.25, 4])
    for (const size of [0, 1, 2, 4])
      for (const cycle of [0.5, 2, 3, 6]) {
        const run = structuredClone(src)
        run.feed = feed
        run.stations.find((s) => s.kind === 'buffer')!.value = size
        run.stations.find((s) => s.kind === 'machine')!.value = cycle
        verify(run)
      }
console.log('Passed both Workbench reference runs, their speed changes and 128 edited lines.')
const code = 'mill-8-1-3-5-8-timing-conveyor1x4-buffer2-machine1-inspect1'
assert.equal(readSetup(code)?.line.stations[2].value, 1)
for (const invalid of [
  '',
  code + '-other',
  code + '-',
  'floor-8-1-1-1-0-plan-buffer3',
  code.replace('mill', 'x'),
  code.replace('8-1', '25-1'),
  code.replace('8-1', '0-1'),
  code.replace('1-3', '0-3'),
  code.replace('3-5', '0-5'),
  code.replace('3-5', '5-5'),
  code.replace('3-5', '2-9'),
  code.replace('8-timing', '0.03-timing'),
  code.replace('8-timing', 'Infinity-timing'),
  code.replace('machine1', 'machine7'),
  code.replace('machine1', 'machine1x4'),
  code.replace('conveyor1x4', 'conveyor1'),
  code.replace('conveyor1x4', 'conveyor1x9'),
  code.replace('buffer2', 'buffer5'),
  code.replace('inspect1', 'constructor1'),
  code.replace('inspect1', '<script>'),
  code + '-wash1'.repeat(9),
  code.repeat(999),
])
  assert.equal(readSetup(invalid), undefined)
