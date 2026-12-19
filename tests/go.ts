import assert from 'node:assert/strict'
import { problems } from '../content/problems'
import { coord, group, play, whiteLiberties } from '../src/go/rules'

const points = Array.from({ length: 25 }, (_, i) => i)
assert.equal(coord(0), 'A5')
assert.equal(coord(13), 'D3')
assert.equal(coord(24), 'E1')
let replies = 0
for (const p of problems) {
  const start = p.rows.join('')
  const target = points.filter((i) => start[i] === 'W')
  const captured = (position: string) => target.every((i) => position[i] !== 'W')
  assert.match(start, /^[BW.]{25}$/)
  for (const i of points) if (start[i] !== '.') assert.ok(group(start, i).liberties.size)
  const wins = points.filter((i) => {
    const first = play(start, i, 'B')
    if (!first) return false
    if (captured(first.board)) return true
    if (p.line.length === 1) return false
    // Include White passing, then every move White can make. All branches
    // must admit a legal capture of the original stones on the next play.
    let forced = true
    for (const j of [-1, ...points]) {
      const reply = j === -1 ? first : play(first.board, j, 'W', start)
      if (!reply) continue
      replies++
      if (
        !points.some((k) => {
          const end = play(reply.board, k, 'B', first.board)
          return end && captured(end.board)
        })
      )
        forced = false
    }
    return forced
  })
  assert.deepEqual(wins, [p.line[0]])
  let board = start,
    previous = ''
  for (const [step, i] of p.line.entries()) {
    const rings = whiteLiberties(board)
    const open = new Set<number>()
    for (const point of points)
      if (board[point] === 'W') {
        for (const key of group(board, point).liberties) open.add(key)
      }
    assert.deepEqual(new Set(rings.keys()), open)
    for (const [key, stones] of rings) {
      assert.ok(stones.every((s) => board[s] === 'W' && [1, 5].includes(Math.abs(s - key))))
    }
    const next = play(board, i, step % 2 ? 'W' : 'B', previous)
    assert.ok(next)
    previous = board
    board = next.board
  }
  assert.ok(!board.includes('W'))
  assert.equal(whiteLiberties(board).size, 0)
}
assert.equal(whiteLiberties(problems[1].rows.join('')).get(12)?.length, 4)
// A ko in the corner. Repeating the previous board immediately is illegal.
const ko = ['.WB..', 'WB...', '.....', '.....', '.....'].join('')
const atari = play(ko, 0, 'B')
assert.ok(atari)
assert.equal(play(atari.board, 1, 'W', ko), null)
assert.equal(play(atari.board, 1, 'W')?.board, ko)
assert.equal(play('WB...B...................', 0, 'B'), null)
assert.equal(play('.W...W...................', 0, 'B'), null)
console.log('Proved a unique winning move in each Go position against', replies, 'legal continuations.')
