import type { Line } from './lines'
import { trainStops } from './platform'

// Store five choice numbers per route for this tab. A blocked storage API
// leaves the current ticket, link and history navigation fully usable.
export const encode = (choices: number[]) => choices.map((n) => (n < 0 ? '-' : n)).join('')
export function decode(value: unknown, line: Line) {
  const parts =
    typeof value === 'string' && /^[-0-3]{5}$/.test(value)
      ? Array.from(value, Number)
      : Array.isArray(value)
        ? value
        : []
  return trainStops(line).map((station, i) => {
    const n = parts[i]
    return Number.isInteger(n) && n >= 0 && n < Number(station.dataset.count) ? n : -1
  })
}
export function remember(line: Line, punches: number[]) {
  try {
    sessionStorage.setItem('kt.ticket.' + line, encode(punches))
  } catch (e) {
    console.warn('This ticket is available on the current page only.', e)
  }
}
export function recall(line: Line) {
  let stored = null
  try {
    stored = sessionStorage.getItem('kt.ticket.' + line)
  } catch (e) {
    console.warn('Could not read a previous ticket in this tab.', e)
  }
  return decode(stored, line)
}
