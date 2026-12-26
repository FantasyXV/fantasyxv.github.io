import { all, clients, capacity, service, legs, truckLimit } from './schedule'

// Port of the key-based SSO project. Each possible gap knows both the
// earliest departure and the latest arrival that leaves its suffix feasible.
type Truck = { route: number[]; load: number; earliest: number[]; latest: number[] }

function retime(truck: Truck, delay: number) {
  const { route, earliest, latest } = truck
  let end = delay
  let a = 0
  for (let i = 0; i < route.length; i++) {
    const x = route[i]
    earliest[i] = end
    end = Math.max(clients[x].ready, end + legs[a][x]) + service
    a = x
  }
  earliest[route.length] = end
  let deadline = clients[0].due
  let b = 0
  for (let i = route.length - 1; i >= 0; i--) {
    const x = route[i]
    deadline = Math.min(clients[x].due, deadline - legs[x][b] - service)
    latest[i] = deadline
    b = x
  }
  latest[route.length] = clients[0].due
}
export function decode(keys: number[], delay: number) {
  const trucks: Truck[] = []
  let distance = 0
  const order = [...all].sort((a, b) => keys[a - 1] - keys[b - 1])
  for (const c of order) {
    const { load, due, ready } = clients[c]
    let best = Infinity,
      index = -1,
      at = 0
    for (let i = 0; i < trucks.length; i++) {
      const truck = trucks[i]
      if (truck.load + load > capacity) continue
      const r = truck.route
      for (let j = 0; j <= r.length; j++) {
        const a = r[j - 1] ?? 0,
          b = r[j] ?? 0
        const before = legs[a][c],
          after = legs[c][b]
        const added = before + after - legs[a][b]
        if (added >= best) continue
        const start = Math.max(ready, truck.earliest[j] + before)
        if (start <= due && start + service + after <= truck.latest[j]) {
          best = added
          index = i
          at = j
        }
      }
    }
    const single = 2 * legs[0][c]
    if (single < best && trucks.length < truckLimit) {
      const start = Math.max(ready, delay + legs[0][c])
      if (start <= due && start + service + legs[0][c] <= clients[0].due) {
        index = trucks.length
        trucks.push({ route: [], load: 0, earliest: [], latest: [] })
        best = single
        at = 0
      }
    }
    if (index < 0) return null
    const truck = trucks[index]
    truck.route.splice(at, 0, c)
    truck.load += load
    distance += best
    retime(truck, delay)
  }
  return { distance, routes: trucks.map((t) => t.route) }
}

export const generations = 500
export const size = 40
const latestDue = Math.max(...all.map((i) => clients[i].due))
export function* swarm(delay: number, seed: number) {
  // The same swarm settings as the final course run, with a separate
  // deterministic browser random stream. Generation zero is the starting swarm.
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const particles = Array.from({ length: size }, (_, i) => ({
    keys: all.map((c) => (i < 2 ? (clients[c].due / latestDue + 0.05 * random()) / 1.05 : random())),
    personal: [] as number[],
    score: Infinity,
  }))
  let best: number[] = [],
    distance = Infinity,
    routes: number[][] = []
  for (let g = 0; g <= generations; g++) {
    if (g > 0)
      for (const p of particles) {
        for (let j = 0; j < p.keys.length; j++) {
          const u = random()
          if (u < 0.1) continue
          if (u < 0.4) p.keys[j] = p.personal[j] ?? p.keys[j]
          else if (u < 0.9) p.keys[j] = best[j] ?? random()
          else p.keys[j] = random()
        }
      }
    let changed = false
    for (const p of particles) {
      const candidate = decode(p.keys, delay)
      if (!candidate || candidate.distance >= p.score - 1e-9) continue
      p.score = candidate.distance
      p.personal = p.keys.slice()
      if (p.score < distance - 1e-9) {
        distance = p.score
        best = p.personal
        routes = candidate.routes
        changed = true
      }
    }
    yield { g, routes, distance, changed }
  }
}
