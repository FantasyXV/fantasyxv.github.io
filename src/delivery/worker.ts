import { generations, swarm } from './optimize'

// Only the worker runs the search. Send a plan on improvement and a small
// progress event every ten generations so animation and controls stay usable.
export type Progress = { generation: number; routes?: number[][] }
self.onmessage = ({ data: delay }: MessageEvent<number>) => {
  if (!Number.isInteger(delay) || delay < 0 || delay > 45) throw new Error('Invalid departure delay')
  for (const { g, routes, changed } of swarm(delay, 1001)) {
    if (changed || g % 10 === 0 || g === generations) {
      const message: Progress = { generation: g }
      if (changed) message.routes = routes
      self.postMessage(message)
    }
  }
}
