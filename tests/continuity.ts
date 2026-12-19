import assert from 'node:assert/strict'
import { generate } from '../src/plan/geometry'
import { cartTrial, encodeDrawing, readDrawing } from '../src/plan/setup'
import { placementFrom } from '../src/reach/geometry'
import { days, journalLink, readJournal } from '../src/town/memory'
import { drawings, trials } from '../src/tram/lab'

for (let aisle = 100; aisle <= 600; aisle += 10) {
  for (const rows of [2, 3, 4, 5]) {
    const plan = generate(aisle, rows)
    const state = { plan, id: plan.machines.at(-1)!.id }
    assert.deepEqual(readDrawing(encodeDrawing(state)), state)
  }
}
for (const i of [0, 1]) {
  const code = i ? 'clear' : 'blocked'
  assert.deepEqual(readDrawing(code), cartTrial(!i))
  assert.deepEqual(readDrawing(code)?.plan, drawings[i].plan)
  assert.deepEqual(placementFrom(i ? 'corners' : 'center'), { x: trials[i].x, y: 0, angle: 0 })
}
for (const day of days)
  for (const borrower of [1, 2] as const)
    for (const returned of [false, true])
      for (const who of [0, 1, 2]) {
        const scene = { day, borrower, returned }
        const code = journalLink(scene, who).split('=')[1]
        assert.deepEqual(readJournal(code), { scene, who })
      }
const m = '1.700.175.0',
  start = '240.2.1_'
for (const code of [
  '',
  start,
  start + m + '_' + m,
  start + '2.700.200.0',
  start + '1.2.2.1',
  start + '1.700.200.4',
  '120.6.1_' + m,
  '111.4.1_' + m,
  '-1.2.1_' + m,
  start + m + '-',
  '1'.repeat(1201),
])
  assert.equal(readDrawing(code), undefined)
for (const code of ['', '17-3-0-1', '28-1-2-2', '16-1-1-3', '25-1-0-0', '28-2-0-0-1'])
  assert.equal(readJournal(code), undefined)
for (const code of ['', '77,3,2', '3,0,-46', '1,39,0', '2,3,', 'NaN,0,0', '0,1,3,2'])
  assert.equal(placementFrom(code), undefined)
assert.deepEqual(placementFrom('-76,38,-45'), { x: -76, y: 38, angle: -45 })
console.log('Reopened 204 plans, 36 journal views and both stopping rules. Rejected malformed links.')
