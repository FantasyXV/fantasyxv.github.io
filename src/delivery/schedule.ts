import { windows } from '../../content/windows'
import { trips } from '../../content/route-map'

type Node = { x: number; y: number; load: number; ready: number; due: number }
export const dep = 0
export const capacity = 200
export const truckLimit = 25
export const service = 90
export const clients: Node[] = [{ x: 40, y: 40, load: 0, ready: 0, due: 1236 }]
export const original = windows.map((visits, i) => {
  const coords = trips[i].points.split(' ')
  return visits.map(([id, load, ready, due], j) => {
    const [x, y] = coords[j + 1].split(',').map(Number)
    clients[id] = { x, y, load, ready, due }
    return id
  })
})
export const legs = clients.map((a) => clients.map((b) => Math.hypot(a.x - b.x, a.y - b.y)))
export const all = clients.slice(1).map((_, i) => i + 1)

export function schedule(route: number[], delay: number) {
  let end = delay,
    previous = dep,
    load = 0,
    distance = 0
  const stops = [...route, dep].map((id, index) => {
    const customer = clients[id]
    const step = legs[previous][id]
    distance += step
    load += customer.load
    const arrival = end + step
    const start = Math.max(customer.ready, arrival)
    const slack = customer.due - start
    end = start + (id === dep ? 0 : service)
    previous = id
    return { id, index, arrival, start, slack, end, customer }
  })
  const missed = stops.filter((s) => s.id !== dep && s.slack < 0).length
  const returned = stops[route.length].slack >= 0
  return { route, load, distance, stops, missed, returned }
}
export function report(routes: number[][], delay: number) {
  const trucks = routes.map((route) => schedule(route, delay))
  return {
    trucks,
    distance: trucks.reduce((v, t) => v + t.distance, 0),
    missed: trucks.reduce((v, t) => v + t.missed, 0),
    returns: trucks.filter((t) => !t.returned).length,
  }
}
export type Fleet = ReturnType<typeof report>

// A link and the search worker each provide only the route order. Recompute
// every time and distance here before displaying a plan as feasible.
export function verifiedPlan(routes: number[][], delay: number): Fleet | undefined {
  if (routes.length > truckLimit || routes.some((route) => !route.length)) return
  const visits = routes.flat()
  if (
    visits.length !== all.length ||
    visits.some((id) => !Number.isInteger(id) || id <= dep || id >= clients.length) ||
    new Set(visits).size !== all.length
  )
    return
  const fleet = report(routes, delay)
  if (fleet.missed || fleet.returns || fleet.trucks.some((t) => t.load > capacity)) return
  return fleet
}

export function planQuery(fleet: Fleet) {
  return fleet.trucks.map((truck) => truck.route.join('.')).join('-')
}

export function sharedPlan(raw: string, delay: number) {
  if (raw.length > all.length * 4 || !/^[1-9][0-9]{0,2}(?:[.-][1-9][0-9]{0,2})*$/.test(raw)) return
  return verifiedPlan(
    raw.split('-').map((route) => route.split('.').map(Number)),
    delay,
  )
}
