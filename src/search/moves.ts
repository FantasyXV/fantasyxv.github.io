// A small geometry experiment based on the two move equations in
// github.com/FantasyXV/Relative-DPASA. It isolates translation and scale. Both
// coordinates participate, with no strategy learning, archive or polishing.
export type Point = [x: number, y: number]
export type Rule = 'original' | 'relative'
export type MapChange = { goal: Point; scale: number }
export const maps: MapChange[] = [
  { goal: [0, 0], scale: 1 },
  { goal: [3, 0], scale: 1 },
  { goal: [-3, 0], scale: 1 },
  { goal: [0, 0], scale: 1024 },
]
export const rounds = 22
const count = 12
export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])

export function experiment(rule: Rule, { goal, scale }: MapChange, seed = 513) {
  // Change coordinates before the first draw and inside the actual equations.
  // Measure losses in the original units so we compare the same objective.
  const radius = 2.75 * scale
  function draw() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  const coordinate = (j: number) => goal[j] + (draw() * 2 - 1) * radius
  let points: Point[] = Array.from({ length: count }, () => [coordinate(0), coordinate(1)])
  function frame() {
    const order = points
      .map((point, i) => ({ point, i, loss: distance(point, goal) / scale }))
      .sort((a, b) => a.loss - b.loss)
    return { points, best: order[0], second: order[1] }
  }
  const frames = [frame()]
  for (let step = 0; step < rounds; step++) {
    const { best, second } = frames[step]
    const spread = goal.map((_, axis) => {
      const mean = points.reduce((a, p) => a + p[axis], 0) / count
      return Math.sqrt(points.reduce((a, p) => a + (p[axis] - mean) ** 2, 0) / count) || 1
    })
    points = points.map((x, i) => {
      const r = (draw() < 0.5 ? best : second).point
      const pool = points.filter((_, j) => j !== i)
      const u = pool.splice(Math.floor(draw() * pool.length), 1)[0]
      const v = pool[Math.floor(draw() * pool.length)]
      // The teaching version redraws strategies from each rule's initial
      // ranges at every step. It keeps the original greedy selection.
      const a = draw(),
        b = draw(),
        c = draw(),
        d = draw()
      function next(j: number) {
        const z = x[j]
        const fromZero =
          (2 * a - 1) * Math.sin((0.5 + b * (2 * Math.PI - 0.5)) * z + (2 * c - 1) * Math.PI) +
          (2 * d - 1) * z
        const relative =
          z +
          (0.1 + 0.9 * d) * (r[j] - z) +
          (u[j] - v[j]) *
            (0.4 + 0.6 * a) *
            Math.sin((0.5 * b * (z - r[j])) / spread[j] + (0.25 + 0.5 * c) * Math.PI)
        return Math.max(
          goal[j] - radius,
          Math.min(goal[j] + radius, rule === 'original' ? fromZero : relative),
        )
      }
      const trial: Point = [next(0), next(1)]
      return distance(trial, goal) < distance(x, goal) ? trial : x
    })
    frames.push(frame())
  }
  return frames
}
export type Frames = ReturnType<typeof experiment>
