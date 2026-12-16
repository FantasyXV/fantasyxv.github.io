import assert from 'node:assert/strict'
import { moment, production, schedule, visitLog, workshop, type Line } from '../src/line/model'

const bench = schedule(workshop)
assert.equal(bench.duration, 29)
assert.deepEqual(
  bench.parts.map((p) => p.done),
  [8, 11, 14, 17, 20, 23, 26, 29],
)
assert.deepEqual(bench.block, { at: 8, id: 5, station: 0 })
const stopped = moment(bench, 8)
assert.deepEqual(
  stopped.stations.map((row) => row.map((p) => p.id)),
  [[5, 6, 7, 8], [3, 4], [2], []],
)
assert.equal(stopped.stations[0][0].state, 'held')
assert.equal(stopped.stations[1][1].state, 'queued')
assert.equal(stopped.done, 1)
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
  assert.equal(batch.parts.length, line.batch)
  const slots = new Map<string, number>()
  const times = new Set<number>()
  let count = 0
  for (const part of batch.parts) {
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
