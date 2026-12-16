import { noteName } from './score'

const fileFor = (n: number) => '/media/keys/' + noteName(n).replace('♯', 's') + '.mp3'
const keys = Array.from({ length: 10 }, (_, i) => 48 + 4 * i)
export const rootFor = (pitch: number) => Math.round(pitch / 4) * 4

// Versilian Community Sample Library, Steinway B, CC0. A quiet
// fallback is synthesized locally if the recordings are still in transit.
export async function readKeys() {
  const decoder = new OfflineAudioContext(2, 1, 44100)
  const entries = await Promise.all(
    keys.map(async (n) => {
      const file = fileFor(n)
      const res = await fetch(file)
      if (!res.ok) throw new Error(file + ' ' + res.status)
      const buffer = await decoder.decodeAudioData(await res.arrayBuffer())
      return [n, buffer] as const
    }),
  )
  return new Map(entries)
}

export function instrument(ctx: BaseAudioContext) {
  const output = ctx.createDynamicsCompressor()
  output.threshold.value = -15
  output.knee.value = 12
  output.ratio.value = 5
  output.attack.value = 0.005
  output.release.value = 0.18
  output.connect(ctx.destination)
  const color = ctx.createPeriodicWave(
    new Float32Array(7),
    new Float32Array([0, 1, 0.43, 0.22, 0.12, 0.075, 0.03]),
  )
  return (samples: Map<number, AudioBuffer> | undefined, midi: number, at: number, strength: number) => {
    const gate = ctx.createGain()
    const root = rootFor(midi)
    const buffer = samples?.get(root)
    let source: AudioScheduledSourceNode
    if (buffer) {
      const player = ctx.createBufferSource()
      player.buffer = buffer
      player.playbackRate.value = 2 ** ((midi - root) / 12)
      player.connect(gate)
      source = player
    } else {
      const osc = ctx.createOscillator()
      osc.setPeriodicWave(color)
      osc.frequency.value = 440 * 2 ** ((midi - 69) / 12)
      const envelope = ctx.createGain()
      envelope.gain.setValueAtTime(0.36, at).exponentialRampToValueAtTime(0.001, at + 2.7)
      osc.connect(envelope).connect(gate)
      source = osc
    }
    const level = 0.56 * strength
    gate.connect(output)
    gate.gain.setValueAtTime(0, at).linearRampToValueAtTime(level, at + 0.002)
    source.onended = () => {
      source.disconnect()
      gate.disconnect()
    }
    source.start(at)
    source.stop(at + 5)
    return (end: number) => {
      if (end <= at) {
        source.stop(end)
        return
      }
      const release = Math.max(end, at + 0.012)
      gate.gain.cancelScheduledValues(release)
      gate.gain.setTargetAtTime(0, release, 0.059)
      source.stop(release + 0.35)
    }
  }
}

// Some embedded browsers play MP3 files but lack a Web Audio graph.
// Keep the same notes and samples, using the browser clock for scheduling.
export function mediaInstrument(report: (error: unknown) => void): ReturnType<typeof instrument> {
  return (_samples, midi, at, strength) => {
    let note: HTMLAudioElement | undefined
    let start: number | undefined, end: number | undefined
    const sound = () => {
      const root = rootFor(midi)
      const key = new Audio(fileFor(root))
      note = key
      key.volume = 0.56 * strength
      key.preservesPitch = false
      key.playbackRate = 2 ** ((midi - root) / 12)
      void key.play().catch((cause) => {
        if (note) report(cause)
      })
    }
    function release() {
      clearTimeout(start)
      note?.pause()
      note = undefined
    }
    const delay = at * 1000 - performance.now()
    if (delay < 1) sound()
    else start = window.setTimeout(sound, delay)
    return (until: number) => {
      clearTimeout(end)
      const ms = until * 1000 - performance.now()
      if (ms <= 0) release()
      else end = window.setTimeout(release, ms)
    }
  }
}
