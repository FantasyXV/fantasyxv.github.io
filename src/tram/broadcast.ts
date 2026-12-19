import { runs } from '../../content/recognition-runs'

// One paired recording at the radio shop. The soundtrack, subtitles and
// illuminated keys all follow the original cuts in the same 16 kHz file.
export const startOfPair = 2.04
const [a, b] = runs.ticket.cuts
const end = b[b.length - 1]

export function onAir(seconds: number) {
  const ms = (seconds - startOfPair) * 1000
  return ms < a[0] - 320 || ms > end + 400 ? -1 : ms < b[0] - 155 ? 0 : 1
}

export function playhead(seconds: number) {
  const ms = (seconds - startOfPair) * 1000
  if (ms < a[0] || ms >= end) return 1
  if (ms < b[0]) return Math.min(0.49, (0.5 * (ms - a[0])) / (a[a.length - 1] - a[0]))
  return 0.5 + (0.5 * (ms - b[0])) / (end - b[0])
}
