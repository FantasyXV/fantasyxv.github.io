import { extraReadings } from '../../content/shortlist'
import type { Phrase } from '../../content/mandarin'
import { runs } from '../../content/recognition-runs'

// A two-path replay. These are archived per-token log2 probabilities from
// the trained trigram model. They are not calibrated ASR confidence scores.
export function readings(p: Phrase) {
  const record = runs[p.key]
  const tokens = record.syllables[0].split(' ')
  const second = tokens.map((text, i) => (i === p.at ? p.target : text)).join(' ')
  const scores = record.context.map((row) => [...row].reduce((sum: number, x) => sum + x, 0))
  return {
    first: tokens.join(' '),
    second,
    scores,
    factor: 2 ** (scores[1] - scores[0]),
    letterRank: record.letters.findIndex((seq) => seq === second) + 1,
    syllableRank: record.syllables.findIndex((seq) => seq === second) + 1,
  }
}
export function winner(p: Phrase, keep: number) {
  const { first, second, scores } = readings(p)
  return keep > 1 && scores[1] > scores[0] ? second : first
}

export type Limits = { letters: number; syllables: number }

export function fullLists(p: Phrase): Limits {
  const { letters, syllables } = runs[p.key]
  return { letters: letters.length, syllables: syllables.length }
}

// These limits are on complete sequences at the input. They are independent
// of the beam width used inside the original project.
export function parseLists(p: Phrase, params: URLSearchParams): Limits | undefined {
  const a = params.get('letters')
  const b = params.get('syllables')
  if (!a || !b || !/^[0-5]$/.test(a) || !/^[0-5]$/.test(b) || (+a === 0 && +b === 0)) return
  const available = fullLists(p)
  return { letters: Math.min(+a, available.letters), syllables: Math.min(+b, available.syllables) }
}

export function shortlist(p: Phrase, limits = fullLists(p)) {
  const record = runs[p.key]
  const letters = record.letters.slice(0, limits.letters)
  const syllables = record.syllables.slice(0, limits.syllables)
  const { first, second } = readings(p)
  return [
    { seq: first, context: record.context[0] },
    { seq: second, context: record.context[1] },
    ...extraReadings[p.key],
  ]
    .map(({ seq, context }) => ({
      seq,
      score: [...context].reduce((sum: number, x) => sum + x, 0),
      letters: letters.findIndex((value) => value === seq) + 1,
      syllables: syllables.findIndex((value) => value === seq) + 1,
    }))
    .filter((row) => row.letters || row.syllables)
    .sort((a, b) => b.score - a.score)
}
