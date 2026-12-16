import { defaults, type Kind, type Line, type Station } from './model'

export const stationLimit = 12
export const batches = Array.from({ length: 24 }, (_, i) => i + 1)
export const intervals = Array.from({ length: 15 }, (_, i) => (i + 2) / 4)
const cycles = Array.from({ length: 12 }, (_, i) => (i + 1) / 2)
export const settings = (kind: Kind) =>
  kind === 'conveyor' ? [0.25, 0.5, 1, 2, 4] : kind === 'buffer' ? [0, 1, 2, 3, 4] : cycles

type Setup = {
  origin: 'mill' | 'floor'
  line: Line
  selected: number
  part: number
  time: number
  view: 'model' | 'plan' | 'timing'
}

// Only a bounded editor state goes into the URL. Use seconds on the scrubber's
// 50 ms grid, rounded down so a part never crosses a station when reopened.
export function encodeSetup({ origin, line, selected, part, time, view }: Setup) {
  const stations = line.stations.map((s) => s.kind + s.value + (s.sections ? 'x' + s.sections : ''))
  return [
    origin,
    line.batch,
    line.feed,
    selected + 1,
    part,
    Math.floor(time * 20) / 20,
    view,
    ...stations,
  ].join('-')
}

export function readSetup(value: string): Setup | undefined {
  if (value.length > 240) return
  const [origin, size, interval, index, id, at, view, ...route] = value.split('-')
  if (origin !== 'mill' && origin !== 'floor') return
  if (view !== 'model' && view !== 'plan' && view !== 'timing') return
  if (!route.length || route.length > stationLimit) return
  if (![size, interval, index, id, at].every((n) => /^\d{1,4}(?:\.\d{1,2})?$/.test(n))) return
  const batch = Number(size),
    feed = Number(interval),
    selected = Number(index) - 1,
    part = Number(id),
    time = Number(at)
  if (!batches.includes(batch) || !intervals.includes(feed)) return
  if (!Number.isInteger(selected) || selected < 0 || selected >= route.length) return
  if (!Number.isInteger(part) || part < 1 || part > batch || !Number.isInteger(time * 20)) return
  const stations: Station[] = []
  for (const token of route) {
    const m = /^([a-z]+)(\d(?:\.\d{1,2})?)(?:x([134]))?$/.exec(token)
    if (!m || !Object.hasOwn(defaults, m[1])) return
    const kind = m[1] as Kind,
      value = Number(m[2])
    if (!settings(kind).includes(value) || (kind === 'conveyor') !== !!m[3]) return
    stations.push(m[3] ? { kind, value, sections: Number(m[3]) } : { kind, value })
  }
  if (stations.every((s) => s.kind === 'buffer')) return
  return { origin, line: { batch, feed, stations }, selected, part, time, view }
}
