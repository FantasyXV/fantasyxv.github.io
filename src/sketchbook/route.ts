import type { trips } from '../../content/route-map'

// The stored benchmark uses Euclidean travel times, 90 units of service
// per customer, no waiting. The depot is the first and the last point.
export function itinerary(trip: (typeof trips)[number]) {
  const points = trip.points.split(' ').map((pair) => pair.split(',').map(Number))
  let elapsed = 0
  return points.map(([x, y], i) => {
    const [a, b] = points[Math.max(0, i - 1)]
    if (i > 1) elapsed += 90
    elapsed += Math.hypot(x - a, y - b)
    return { x, y, arrival: elapsed, limit: trip.margin[i - 1] ?? trip.returnMargin }
  })
}

// Move from the depot to a close view of just the customers, then back.
// Playback steps through stops in visit order. Arrival times above are
// independent of the animation speed.
export function neighborhood(stops: ReturnType<typeof itinerary>) {
  const clients = stops.slice(1, -1)
  const xs = clients.map((s) => s.x),
    ys = clients.map((s) => s.y)
  const l = Math.min(...xs),
    r = Math.max(...xs),
    t = Math.min(...ys),
    b = Math.max(...ys)
  return { x: (l + r) / 2, y: (t + b) / 2, span: Math.max(r - l, b - t, 7) + 4 }
}
