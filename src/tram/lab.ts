import { schedule, workshop } from '../line/model.ts'
import { encodeSetup } from '../line/setup.ts'
import { stopAt, inspect } from '../reach/geometry.ts'
import { review } from '../plan/geometry.ts'
import { cartTrial } from '../plan/setup.ts'
import { journals } from '../town/memory.ts'
import type { Lang } from '../../content/profile.ts'

// The exhibits and the full-size editors use the same deterministic models.
export const races = ['belt', 'buffer', 'mill', 'base'].map((upgrade, id) => {
  const line = { ...workshop, stations: workshop.stations.map((s) => ({ ...s })) }
  if (upgrade === 'belt') line.stations[0].value = 0.5
  if (upgrade === 'buffer') line.stations[1].value = 4
  if (upgrade === 'mill') line.stations[2].value = 1
  const setup = encodeSetup({
    origin: 'mill',
    line,
    selected: Math.min(2, id),
    time: 8,
    part: 5,
    view: 'timing',
  })
  return { ...schedule(line), setup }
})
export const trials = [0, 1].map((rule) => {
  const x = stopAt(0, rule)
  return { x, ...inspect({ x, y: 0, angle: 0 }) }
})
export const drawings = [true, false].map((blocked) => {
  const { plan } = cartTrial(blocked)
  return { plan, ...review(plan) }
})
export function memories(lang: Lang, index: number) {
  return journals(lang, { day: 28, borrower: index === 0 ? 1 : 2, returned: false })
}
