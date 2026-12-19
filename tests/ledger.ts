import assert from 'node:assert/strict'
import { sales, lots, closeSale } from '../src/ledger/lots'
import { balance, accountLink, readColumns, keyFor } from '../src/ledger/paper'

for (const [i, s] of sales.entries()) {
  assert.equal(s.cash, 90)
  assert.equal(s.gain, [44, 56, 24][i])
  assert.equal(keyFor(s.sold), i)
}
let cases = 0
for (const fee of [0, 2]) {
  for (let n = 1; n <= 12; n++) {
    const fifo = closeSale(lots, 18, n, 'fifo', [], fee)
    const low = closeSale(lots, 18, n, 'low', [], fee)
    assert.deepEqual(fifo.moves, [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2].slice(0, n))
    assert.deepEqual(low.moves, [1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 2, 2].slice(0, n))
    for (let a = 0; a <= 4; a++)
      for (let b = 0; b <= 4; b++) {
        const c = n - a - b
        if (c < 0 || c > 4) continue
        const r = balance([a, b, c], fee)
        assert.equal(r.net, 96 - fee)
        assert.equal(r.cash, 18 * n - fee)
        assert.equal(r.gain, 8 * a + 12 * b + 4 * c - fee)
        assert.equal(r.basis + r.matched, 120)
        assert.ok(r.gain <= low.gain)
        const url = new URLSearchParams(accountLink(r.sold, fee))
        assert.deepEqual(readColumns(url, Math.max(0, keyFor(r.sold))), [a, b, c])
        cases++
      }
  }
}
assert.equal(cases, 248)
for (const input of ['12345', '1x2', '-3', '000', '3335', '555']) {
  assert.deepEqual(readColumns(new URLSearchParams({ sold: input }), 0), sales[0].sold)
}
for (const selection of [
  [1, 2, 0],
  [3, 4, 0],
  [0, 5, 0],
  [-1, 3, 3],
  [2.5, 2.5, 0],
]) {
  assert.throws(() => closeSale(lots, 18, 5, 'pick', selection))
}
console.log('Ledger balances verified for ' + cases + ' allocations with and without the sale fee.')
