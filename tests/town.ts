import assert from 'node:assert/strict'
import { days, journals, journal, storyControl, residents } from '../src/town/memory'
for (const l of ['en', 'zh'] as const)
  for (const borrower of [1, 2] as const)
    for (const returned of [true, false]) {
      const initial = journals(l, { borrower, returned, day: 16 })[0][0]
      for (const day of days) {
        const scene = { borrower, returned, day }
        const books = journals(l, scene)
        const target = day === 16 || !returned ? 1 : 2
        assert.equal(books[0].length, target)
        assert.equal(books[3 - borrower].length, 0)
        assert.deepEqual(books[0][0], initial)
        assert.ok(initial.line.includes(residents[borrower][l]))
        assert.deepEqual(books[0], books[borrower])
        assert.notEqual(books[0][0], books[borrower][0])
        assert.equal(initial.speaker, 0)
        assert.equal(initial.listener, borrower)
        if (target > 1) {
          const answer = books[0][1]
          assert.equal(answer.speaker, borrower)
          assert.equal(answer.listener, 0)
        }
        for (let who = 0; who < 3; who++) {
          const leaf = journal(l, scene, who)
          assert.equal(leaf.count, books[who].length)
          if (day === 28) assert.equal(leaf.words.includes(initial.line), who === 0 || who === borrower)
          assert.ok(leaf.words && leaf.note && leaf.slot.includes(day.toString()))
        }
        assert.equal(storyControl(l, scene).options.length, day === 28 ? 0 : 2)
      }
    }
console.log(
  'Verified both borrowers, return choices and private journal entries over three days in both languages.',
)
