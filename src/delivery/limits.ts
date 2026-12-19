import { trips } from '../../content/route-map'

export const delays = [0, 1, 2] as const

export function dispatch(index: number, delay: number) {
  const route = trips[index]
  const late = route.margin.map((limit) => limit < delay)
  return { late, missed: late.filter(Boolean).length, returned: delay <= route.returnMargin }
}
