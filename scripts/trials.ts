// Rebuild the public numeric table from a local checkout at the cited revision.
// Run from the site root with npm run trials -- <path to Relative-DPASA>.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { competitors, functions, revision } from '../content/ranks'

const cwd = process.argv[2]
if (!cwd) throw Error('Pass the path to the Relative-DPASA checkout.')
const lines = ['dimensions,function,seed,evaluations_each,first_error,final_error']
for (const n of [10, 30]) {
  const path = 'results/cec2017_D' + n + '.jsonl'
  const file = execFileSync('git', ['show', revision + ':' + path], {
    cwd,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  const pairs = new Map<string, number>()
  const names = [competitors[5], competitors[1]]
  for (const line of file.trimEnd().split('\n')) {
    const { label, problem_key, dim, seed, run, fes, error, feasible } = JSON.parse(line)
    if (!names.includes(label)) continue
    assert.equal(dim, n)
    assert.equal(seed, 1000 + run)
    assert.equal(fes, n * 10000)
    assert.equal(feasible, true)
    assert.ok(Number.isFinite(error) && error >= 0)
    const key = [problem_key, seed, label].join('/')
    assert.ok(!pairs.has(key))
    // Match ERROR_FLOOR in rdpasa/analysis.py before computing any statistic.
    pairs.set(key, error < 1e-8 ? 0 : error)
  }
  for (const f of functions)
    for (let seed = 1000; seed < 1025; seed++) {
      const values = names.map((label) => {
        const key = ['CEC17_F' + f + '_D' + n, seed, label].join('/')
        const error = pairs.get(key)
        assert.ok(pairs.delete(key), 'Missing ' + key)
        return error
      })
      lines.push([n, f, seed, n * 10000, ...values].join(','))
    }
  assert.equal(pairs.size, 0)
}
writeFileSync('public/documents/relative-dpasa-runs.csv', lines.join('\n') + '\n')
console.log('Matched', lines.length - 1, 'pairs from', revision)
