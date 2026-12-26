import { phraseAudio, type Phrase } from '../../content/mandarin'
import { runs } from '../../content/recognition-runs'
import { alignment, repair } from '../../content/ctc'
import { playRecording, resumeOutput } from './output'

// The two sentences share a recording. Each row brackets the entire take
// (without leading and trailing silence) and the single syllable mai, in ms.
export const bookAudio = '/media/pinyin/books.wav'
export const bookCuts = [
  [185, 752, 1003, 1610],
  [2310, 2857, 3111, 3735],
] as const

export type Excerpt = {
  book?: 0 | 1 | 'pair'
  take?: 0 | 1
  syllable?: number
  airStep?: number
  analysis?: 'selected' | 'repair'
}
export type Moment = {
  ms: number
  take: 0 | 1
  syllable: number
  progress: number
  at: number
  samples?: Float32Array
}
type Span = { take: 0 | 1; from: number; until: number; cuts: readonly number[] }
type Listener = (event: Moment | null) => void

// Cuts are millisecond offsets in paired, lossless files. Never request a
// microphone for a replay. The pitch exercise has its own explicit control.
export function spans(p: Phrase, request: Excerpt) {
  const { airStep, syllable, take } = request
  const pieces: Span[] = []
  if (request.book !== undefined) {
    for (const i of [0, 1] as const) {
      const both = request.book === 'pair'
      if (!both && request.book !== i) continue
      const cuts = bookCuts[i]
      const isolate = both || syllable === 1
      pieces.push({ take: i, from: cuts[isolate ? 1 : 0], until: cuts[isolate ? 2 : 3], cuts })
    }
  } else if (request.analysis === 'repair') {
    const until = alignment.repair.samples / 16
    pieces.push({ take: 0, from: 0, until, cuts: [0, until] })
  } else if (request.analysis) {
    pieces.push({ take: 0, from: 0, until: alignment[p.key].samples / 16, cuts: runs[p.key].cuts[0] })
  } else if (airStep !== undefined) {
    pieces.push({
      take: 0,
      from: airStep * 526,
      until: (airStep + 1) * 526,
      cuts: [airStep * 526, (airStep + 1) * 526],
    })
  } else
    for (const i of [0, 1] as const) {
      if (take !== undefined && take !== i) continue
      const cuts = runs[p.key].cuts[i]
      const from = cuts[syllable ?? 0]
      const until = cuts[syllable === undefined ? cuts.length - 1 : syllable + 1]
      pieces.push({ take: i, from, until, cuts })
    }
  return pieces
}
export function phrasePlayer() {
  let active: Listener | undefined
  let sequence = 0,
    frame = 0
  let context: AudioContext | undefined, source: AudioBufferSourceNode | undefined
  let media: HTMLAudioElement | undefined
  const buffers = new Map<string, Promise<AudioBuffer>>()
  function stop() {
    sequence++
    cancelAnimationFrame(frame)
    if (source) {
      source.onended = null
      source.stop()
      source.disconnect()
      source = undefined
    }
    if (media) {
      media.onloadedmetadata = media.onended = media.onerror = null
      media.pause()
      media = undefined
    }
    const last = active
    active = undefined
    last?.(null)
  }
  async function load(ctx: AudioContext, url: string) {
    const response = await fetch(url)
    if (!response.ok) throw Error('Sentence recording unavailable')
    return ctx.decodeAudioData(await response.arrayBuffer())
  }
  function play(p: Phrase, request: Excerpt, show: Listener, onError: () => void) {
    stop()
    active = show
    const id = sequence
    const url =
      request.book !== undefined
        ? bookAudio
        : request.airStep === undefined
          ? phraseAudio(p)
          : '/media/pinyin/aspiration.wav'
    const clips = spans(p, request)
    let j = 0
    const emit = (time: number, samples?: Float32Array) => {
      const { from, until, cuts, take } = clips[j]
      const syllable = cuts.findIndex((q) => time < q) - 1
      const at = Math.min(1, Math.max(0, (time - from) / (until - from)))
      show({
        ms: time,
        take,
        syllable: syllable < 0 ? (time <= from ? 0 : cuts.length - 2) : syllable,
        at,
        progress: (j + at) / clips.length,
        samples,
      })
    }
    const fail = (error: unknown) => {
      if (sequence !== id) return
      console.warn('Sentence playback failed', error)
      buffers.delete(url)
      stop()
      onError()
    }
    function next(buffer: AudioBuffer) {
      if (id !== sequence) return
      if (j === clips.length) {
        stop()
        return
      }
      const ctx = context!
      const { from, until } = clips[j]
      const node = ctx.createBufferSource(),
        volume = ctx.createGain()
      source = node
      node.buffer = buffer
      node.connect(volume).connect(ctx.destination)
      const start = ctx.currentTime + (j ? 0.24 : 0.018),
        end = start + (until - from) / 1000
      volume.gain.setValueAtTime(0, start)
      volume.gain.linearRampToValueAtTime(1, start + 0.005)
      volume.gain.setValueAtTime(1, end - 0.01)
      volume.gain.linearRampToValueAtTime(0, end)
      // Starting a source can detach views of the original buffer in Firefox.
      const samples = buffer
        .getChannelData(0)
        .slice(Math.floor((from * buffer.sampleRate) / 1000), Math.floor((until * buffer.sampleRate) / 1000))
      node.onended = () => {
        cancelAnimationFrame(frame)
        node.disconnect()
        volume.disconnect()
        source = undefined
        j++
        next(buffer)
      }
      node.start(start, from / 1000, (until - from) / 1000)
      function tick() {
        if (id !== sequence) return
        if (ctx.currentTime >= start) emit(from + 1000 * (ctx.currentTime - start), samples)
        frame = requestAnimationFrame(tick)
      }
      tick()
    }
    // Native audio handles browsers where the Web Audio API is disabled.
    async function native() {
      const audio = new Audio(url)
      media = audio
      let until = 0
      function seek() {
        if (id !== sequence) return
        if (j === clips.length) {
          stop()
          return
        }
        until = clips[j].until
        audio.currentTime = clips[j].from / 1000
      }
      function tick() {
        if (sequence !== id) return
        if (until && !audio.seeking) {
          if (audio.currentTime * 1000 >= until) {
            j++
            seek()
            if (sequence !== id) return
          } else emit(audio.currentTime * 1000)
        }
        frame = requestAnimationFrame(tick)
      }
      audio.onloadedmetadata = seek
      audio.onended = stop
      audio.onerror = fail
      await playRecording(audio)
      tick()
    }
    async function start() {
      if (!window.AudioContext) return native()
      const ctx = (context ??= new AudioContext())
      const ready = await resumeOutput(ctx)
      if (id !== sequence) return
      if (!ready) return native()
      if (!buffers.has(url)) buffers.set(url, load(ctx, url))
      next(await buffers.get(url)!)
    }
    void start().catch(fail)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  window.addEventListener('pagehide', stop)
  return { play, stop }
}
