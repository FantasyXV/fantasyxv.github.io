import { pitch } from '../models'
import { tones } from '../../content/demos'

// FourMandarinTones, Wolfdog, CC BY-SA 4.0. Same, unaltered sequence,
// with a short margin on each side of each isolated syllable.
const slices = [
  [0.425, 1.205],
  [1.775, 2.595],
  [3.135, 4.015],
  [4.58, 5.185],
]
export type Event = { index: number; at: number; voice: boolean; samples?: Float32Array }
type Listener = (event: Event | null) => void

export function player(update: Listener, onError: () => void) {
  let context: AudioContext | undefined
  let decoded: Promise<AudioBuffer> | undefined
  let current: AudioScheduledSourceNode | undefined
  let sequence = 0,
    frame = 0

  function stop() {
    sequence++
    cancelAnimationFrame(frame)
    if (current) {
      current.onended = null
      current.stop()
      current.disconnect()
      current = undefined
    }
    update(null)
  }
  async function load(ctx: AudioContext) {
    const response = await fetch('/media/ma.mp3')
    if (!response.ok) throw Error('Tone recording unavailable')
    return ctx.decodeAudioData(await response.arrayBuffer())
  }
  // An index of -1 plays all four examples as one continuous exercise.
  async function play(index: number, voice = true, line?: number[]) {
    stop()
    const here = sequence
    try {
      const ctx = (context ??= new AudioContext())
      await ctx.resume()
      if (here !== sequence) return
      const ids = index < 0 ? [0, 1, 2, 3] : [index]
      let n = 0
      const audio = voice ? await (decoded ??= load(ctx)) : undefined
      if (here !== sequence) return
      function next() {
        if (here !== sequence) return
        const i = ids[n++]
        if (i === undefined) {
          stop()
          return
        }
        const [from, to] = slices[i]
        const duration = audio ? to - from : 0.87
        const start = ctx.currentTime + 0.01
        let samples: Float32Array | undefined
        if (audio) {
          const source = ctx.createBufferSource()
          current = source
          source.buffer = audio
          source.connect(ctx.destination)
          source.start(start, from, duration)
          samples = audio
            .getChannelData(0)
            .subarray(Math.floor(from * audio.sampleRate), Math.floor(to * audio.sampleRate))
        } else {
          const synth = ctx.createOscillator()
          current = synth
          const envelope = ctx.createGain()
          synth.setPeriodicWave(
            ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.22, 0.09, 0.05])),
          )
          synth.frequency.setValueCurveAtTime(
            line
              ? Float32Array.from(line)
              : Float32Array.from({ length: 101 }, (_, j) => pitch(tones[i].hz, j / 100)),
            start,
            duration,
          )
          envelope.gain
            .setValueAtTime(0, start)
            .linearRampToValueAtTime(0.11, start + 0.04)
            .setValueAtTime(0.11, start + duration - 0.08)
            .linearRampToValueAtTime(0, start + duration)
          synth.connect(envelope).connect(ctx.destination)
          synth.start(start)
          synth.stop(start + duration)
        }
        current.onended = () => {
          cancelAnimationFrame(frame)
          current?.disconnect()
          current = undefined
          if (n === ids.length) stop()
          else setTimeout(next, 195)
        }
        update({ index: i, at: 0, voice, samples })
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        function tick() {
          const at = Math.min(1, Math.max(0, (ctx.currentTime - start) / duration))
          update({ index: i, at, voice, samples })
          if (at < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      }
      next()
    } catch (error) {
      if (here !== sequence) return
      console.warn('Audio playback unavailable', error)
      decoded = undefined
      stop()
      onError()
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  return { play, stop }
}

// A peak envelope for the actual sound sample. Pitch is plotted separately.
export function waveform(data: Float32Array, w: number, h: number) {
  const step = data.length / w
  let d = ''
  for (let i = 0; i < w; i++) {
    let high = 0
    for (let j = Math.floor(i * step); j < Math.floor((i + 1) * step); j++)
      high = Math.max(high, Math.abs(data[j]))
    const length = Math.max(1, Math.round(h * Math.min(1, high * 1.8)))
    d += 'M' + i + ' ' + -length + 'v' + length * 2
  }
  return d
}
