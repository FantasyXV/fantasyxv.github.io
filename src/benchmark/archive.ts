import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import type { Group } from './results'

// The SHA is for the public CSV, not the private answers. Check it before
// parsing the known comma-free categorical fields and embedding the counts.
export const verdicts = '/documents/memory-verdicts.csv'
const csv = readFileSync('public' + verdicts, 'utf8')
if (
  createHash('sha256').update(csv).digest('hex') !==
  'a7e1da00bbd7cd54f74ec955685104043b2254f3f893e8f2a7ff7112e5f2a4d4'
)
  throw new Error('Unexpected memory verdict file. Check it against the published benchmark snapshot.')

const groups = new Map<string, Group>()
for (const row of csv.trimEnd().split('\n').slice(1)) {
  const [, type, language, , model, , review, , , outcome] = row.split(',')
  const key = [type, language, model].join('/')
  const counts = groups.get(key) ?? {
    type,
    language,
    model,
    pass: 0,
    excluded_record: 0,
    status: 0,
    record_ids: 0,
    content: 0,
    reviewed: 0,
  }
  counts[outcome as 'pass' | 'excluded_record' | 'status' | 'record_ids' | 'content']++
  if (review) counts.reviewed++
  groups.set(key, counts)
}
export const archive = [...groups.values()]
