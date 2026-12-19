// The browser follows the Workbench's FIFO rules. Only a timed, single-route
// example runs here. No controller, private order book or backend is involved.
export type Kind = 'conveyor' | 'buffer' | 'machine' | 'inspect' | 'press' | 'wash' | 'label' | 'pack'
export type Station = {
  kind: Kind
  // A cycle in seconds, a conveyor's seconds per half-metre, or a buffer's capacity.
  value: number
  sections?: number
}
export type Line = { batch: number; feed: number; stations: Station[] }

export const workshop: Line = {
  batch: 8,
  feed: 1,
  stations: [
    { kind: 'conveyor', value: 1, sections: 4 },
    { kind: 'buffer', value: 2 },
    { kind: 'machine', value: 3 },
    { kind: 'inspect', value: 1 },
  ],
}

export const production: Line = {
  batch: 24,
  feed: 1,
  stations: [
    { kind: 'conveyor', value: 1, sections: 4 },
    { kind: 'press', value: 1.5 },
    { kind: 'wash', value: 2 },
    { kind: 'buffer', value: 2 },
    { kind: 'machine', value: 3 },
    { kind: 'inspect', value: 1 },
    { kind: 'conveyor', value: 1, sections: 3 },
    { kind: 'label', value: 1 },
    { kind: 'buffer', value: 2 },
    { kind: 'pack', value: 2 },
    { kind: 'conveyor', value: 1, sections: 1 },
    { kind: 'inspect', value: 1 },
  ],
}

export const defaults: Record<Kind, number> = {
  conveyor: 1,
  buffer: 2,
  machine: 3,
  inspect: 1,
  press: 1.5,
  wash: 2,
  label: 1,
  pack: 2,
}

export type Visit = {
  station: number
  slot: number
  start: number
  end: number // work finished
  leave: number // the next place actually became available
}

export type Unit = {
  id: number
  enter: number
  done: number
  visits: Visit[]
}

export type Run = {
  line: Line
  duration: number
  parts: Unit[]
  block: { at: number; id: number; station: number } | null
}

export function changedLine(run: Run, reference: Run) {
  return (
    run.line.feed !== reference.line.feed ||
    JSON.stringify(run.line.stations) !== JSON.stringify(reference.line.stations)
  )
}

export function schedule(line: Line): Run {
  const steps = line.stations.flatMap(({ kind, sections = 1, value }, station) => {
    if (kind === 'buffer' && !value) return []
    return Array.from({ length: sections }, (_, slot) => ({
      station,
      slot,
      room: kind === 'buffer' ? value : 1,
      cycle: kind === 'buffer' ? 0 : value,
    }))
  })
  const parts: Unit[] = []
  let block: Run['block'] = null
  let due = 0
  // A part occupies its slot from start up to (but excluding) leave.
  // Process complete paths in arrival order. That gives us the exact time at
  // which the previous occupant of each slot left, even if it had to wait.
  for (let n = 0; n < line.batch; n++) {
    const visits: Visit[] = []
    let t = due
    for (const [j, { station, slot, room, cycle }] of steps.entries()) {
      if (n >= room) t = Math.max(t, parts[n - room].visits[j].leave)
      const prev = visits[j - 1]
      if (prev) {
        prev.leave = t
        if (prev.end < t && line.stations[prev.station].kind !== 'buffer' && (!block || block.at > prev.end))
          block = { at: prev.end, id: n + 1, station: prev.station }
      }
      visits.push({ station, slot: slot + (n % room), start: t, end: t + cycle, leave: t + cycle })
      t += cycle
    }
    const enter = visits[0]?.start ?? due
    parts.push({ id: n + 1, enter, done: t, visits })
    due = enter + line.feed
  }
  return { parts, duration: parts[parts.length - 1].done, line, block }
}

export type Occupant = { id: number; state: 'work' | 'queued' | 'held'; progress: number; slot: number }
export function moment(run: Run, time: number) {
  const stations = run.line.stations.map(() => [] as Occupant[])
  let done = 0,
    pending = 0
  for (const part of run.parts) {
    if (time >= part.done) done++
    else if (time < part.enter) pending++
    else {
      const v = part.visits.find((v) => time < v.leave)!
      const queue = run.line.stations[v.station].kind === 'buffer'
      stations[v.station].push({
        id: part.id,
        slot: v.slot,
        progress: time >= v.end ? 1 : (time - v.start) / (v.end - v.start),
        state: queue ? 'queued' : time >= v.end ? 'held' : 'work',
      })
    }
  }
  return { stations, done, pending }
}
export type Frame = ReturnType<typeof moment>

// Time spent on the line excludes the time before admission. Adjacent
// conveyor steps and consecutive waits form one stripe in the selected part's trace.
export function journey(part: Unit) {
  const spans: { start: number; end: number; waiting: boolean }[] = []
  let waiting = 0
  function span(start: number, end: number, idle: boolean) {
    if (start === end) return
    const last = spans.at(-1)
    if (last && last.waiting === idle) last.end = end
    else spans.push({ start, end, waiting: idle })
  }
  for (const visit of part.visits) {
    span(visit.start, visit.end, false)
    span(visit.end, visit.leave, true)
    waiting += visit.leave - visit.end
  }
  return { spans, waiting, active: part.done - part.enter - waiting }
}

export function visitLog(run: Run) {
  const rows = ['part,station,kind,slot,entry_s,work_end_s,departure_s']
  for (const p of run.parts)
    for (const v of p.visits)
      rows.push(
        [
          'U' + p.id,
          v.station + 1,
          run.line.stations[v.station].kind,
          v.slot + 1,
          v.start,
          v.end,
          v.leave,
        ].join(','),
      )
  return rows.join('\r\n') + '\r\n'
}
