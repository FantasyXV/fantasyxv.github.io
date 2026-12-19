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

export function shortlist(p: Phrase) {
  const record = runs[p.key]
  const { first, second } = readings(p)
  return [
    { seq: first, context: record.context[0] },
    { seq: second, context: record.context[1] },
    ...extraReadings[p.key],
  ]
    .map(({ seq, context }) => ({
      seq,
      score: [...context].reduce((sum: number, x) => sum + x, 0),
      letters: record.letters.findIndex((value) => value === seq) + 1,
      syllables: record.syllables.findIndex((value) => value === seq) + 1,
    }))
    .sort((a, b) => b.score - a.score)
}
