// The pitch demo maps the same two half-contours to sound and to the plot.
export function pitch(hz: number[], u: number) {
  const i = u < 0.5 ? 0 : 1
  const monotone = (hz[1] - hz[0]) * (hz[2] - hz[1]) > 0
  const a = monotone ? u * 2 - i : (1 - Math.cos((u * 2 - i) * Math.PI)) / 2
  return hz[i] * (1 - a) + hz[i + 1] * a
}
export function tonePath(hz: number[]) {
  return Array.from(
    { length: 101 },
    (_, i) => (i ? 'L' : 'M') + (12 + i * 3.6).toFixed(1) + ' ' + (232 - 0.8 * pitch(hz, i / 100)).toFixed(1),
  ).join('')
}
export function judge(offset: number) {
  return [Math.abs(offset) <= 28, Math.abs(offset) + 14 <= 28]
}
export function floorPlan(aisle: number) {
  const banks = Math.floor((12 - aisle) / 4)
  return { banks, count: 6 * banks, pass: aisle >= 1.8 }
}
// Single-server stations, unlimited queues, one part per cycle. A pause interrupts work.
export function simulate(cycle: number, stop: boolean) {
  const stages = [6, cycle, 8]
  const ends = [0, 0, 0]
  const spans: number[][][] = [[], [], []]
  const completed = [0, 0, 0]
  for (let i = 0; i < 20; i++) {
    for (let j = 0; j < 3; j++) {
      const start = Math.max(ends[j], ends[j - 1] || 0)
      let begin = start,
        end = start + stages[j]
      if (j === 1 && stop && end > 48 && begin < 68) {
        if (begin < 48) spans[j].push([begin, 48])
        end += 68 - Math.max(begin, 48)
        begin = 68
      }
      ends[j] = end
      if (end <= 120) completed[j]++
      if (begin < 120) spans[j].push([begin, Math.min(120, end)])
    }
  }
  return { spans, completed }
}
