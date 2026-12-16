// Invented conditional weights for a tiny trigram example. They illustrate
// why keeping an extra path matters, without using speakers or model data.
export const branches = [
  { token: 'hai', prior: 0.6, wan: 0.2, bian: 0.7 },
  { token: 'tai', prior: 0.4, wan: 0.8, bian: 0.05 },
]
export type FinalSyllable = 'wan' | 'bian'
export function choices(keep: number, last: FinalSyllable) {
  const scores = branches.map((b, i) => (i < keep ? b.prior * b[last] : 0))
  const best = scores.indexOf(Math.max(...scores))
  return { scores, best }
}
