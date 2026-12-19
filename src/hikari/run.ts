// A single simulated post office slot. The remote clerk's receipt and
// the assistant's knowledge of it can disagree until a read back.
export const scenarios = [0, 1, 3, 4, 2] as const
export const draft = { to: 'A', time: 19 }
type Note = typeof draft
type Event = 'sent' | 'destination' | 'text' | 'already' | 'missing' | 'found'
export type Run = {
  note: Note
  approved: Note
  receipt: Note | null
  confirmed: boolean
  event: Event
}
export function run(id: number): Run {
  const note = { to: id === 1 ? 'B' : 'A', time: id === 3 ? 18 : 19 }
  return deliver(
    { note, approved: draft, receipt: id === 2 ? note : null, confirmed: id === 2, event: 'already' },
    id === 4,
  )
}
export function deliver(r: Run, interrupted = false): Run {
  if (r.receipt) {
    return { ...r, event: r.confirmed ? 'already' : 'found', confirmed: true }
  }
  if (r.approved.to !== r.note.to) return { ...r, event: 'destination' }
  if (r.approved.time !== r.note.time) return { ...r, event: 'text' }
  return { ...r, receipt: r.note, confirmed: !interrupted, event: interrupted ? 'missing' : 'sent' }
}
export function authorize(r: Run): Run {
  return deliver({ ...r, approved: r.note })
}
