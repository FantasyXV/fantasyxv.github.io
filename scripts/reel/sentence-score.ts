import { phraseAudio, phrases } from '../../content/mandarin'
import { runs } from '../../content/recognition-runs'
import { instrument, readKeys } from '../../src/piano/sound'

// Each entry is an offset on the film followed by a source interval.
// The motion graphics and the soundtrack follow the same recording.
const [a, b] = runs.mandarin.cuts
export const cues = [
  [5.13, a[0] - 45, a[5] + 66],
  [9.55, a[0] - 45, a[5] + 66],
  [30.36, a[0] - 45, a[5] + 66],
  [32.5, b[0] - 45, b[5] + 66],
  [34.82, a[3], a[4] - 24],
  [35.43, b[3], b[4] - 24],
]
const bars = [
  [48, 55, 62, 64, 71],
  [50, 57, 62, 65, 69],
  [47, 55, 62, 67, 71],
  [48, 55, 60, 64, 72],
  [45, 52, 59, 60, 67],
  [50, 57, 60, 65, 69],
  [43, 50, 59, 62, 67],
  [48, 55, 59, 64, 71],
  [41, 48, 55, 60, 69],
  [43, 50, 59, 62, 71],
  [45, 52, 60, 64, 72],
  [47, 54, 57, 62, 69],
  [48, 55, 62, 64, 67],
  [52, 59, 62, 67, 71],
  [53, 60, 64, 67, 72],
  [50, 57, 62, 65, 69],
  [43, 50, 59, 62, 67],
  [48, 55, 60, 64, 67],
  [41, 48, 57, 60, 67],
  [43, 50, 55, 59, 64],
  [45, 52, 60, 64, 67],
  [43, 50, 55, 62, 71],
  [48, 55, 60, 64, 72],
]
const figures = [
  [4, 1, 2, 3, 4, 2, 1, 3],
  [0, 1, 3, 1, 4, 3, 2, 1],
  [4, 3, 2, 1, 2, 3, 4, 3],
  [1, 3, 2, 4, 2, 3, 1, 2],
]
export async function score() {
  const rate = 44100
  const piano = new OfflineAudioContext(2, rate * 45, rate)
  const keys = await readKeys()
  const play = instrument(piano)
  for (const [i, bar] of bars.entries()) {
    const start = i * 2
    const quiet = i === 2 || i === 3 || i === 5 || (i >= 15 && i < 18)
    const note = (key: number, at: number, level: number, held: number) => {
      const when = start + at
      play(keys, bar[key], when, level)(when + held)
    }
    if (i === 22) {
      for (let k = 0; k < 5; k++) note(k, k * 0.035, 0.55 - k * 0.04, 1)
      break
    }
    note(0, 0, 0.43, 1.89)
    if (quiet) {
      note(1, 0.018, 0.23, 1.8)
      note(3, 0.045, 0.19, 1.65)
      continue
    }
    const arp = figures[i % figures.length]
    for (const [j, key] of arp.entries()) {
      if (i < 4 && j % 2) continue
      if (i === 21 && j >= 6) break
      note(
        key,
        0.016 + 0.25 * j + (j % 2 ? 0.012 : 0),
        key === 4 ? 0.48 : j % 2 ? 0.2 : 0.29,
        key === 4 ? 1.02 : 0.72,
      )
    }
  }
  const res = await fetch(phraseAudio(phrases[1]))
  if (!res.ok) throw Error('The Mandarin pair is missing')
  const recording = await piano.decodeAudioData(await res.arrayBuffer())
  const voice = new OfflineAudioContext(1, rate * 45, rate)
  for (const [when, from, to] of cues) {
    const source = voice.createBufferSource(),
      mix = voice.createGain(),
      sec = (to - from) / 1000
    source.buffer = recording
    source.connect(mix).connect(voice.destination)
    mix.gain
      .setValueAtTime(0, when)
      .linearRampToValueAtTime(1, when + 0.005)
      .setValueAtTime(1, when + sec - 0.01)
      .linearRampToValueAtTime(0, when + sec)
    source.start(when, from / 1000, sec)
  }
  const music = await piano.startRendering()
  const spoken = (await voice.startRendering()).getChannelData(0)
  const pcm = new Float32Array(music.length * 2)
  for (const ch of [0, 1]) {
    const line = music.getChannelData(ch)
    for (let i = 0; i < music.length; i++) {
      const sec = i / rate
      let depth = 1
      for (const [time, from, to] of cues) {
        const gap = Math.max(time - sec, sec - time - (to - from) / 1000, 0)
        depth = Math.min(depth, 0.27 + 0.73 * Math.min(1, gap / 0.32))
      }
      pcm[2 * i + ch] =
        (line[i] * depth * 0.9 + spoken[i] * 0.95) * Math.min(1, (music.length - i - 1) / 32000)
    }
  }
  let peak = 0.001
  for (const sample of pcm) peak = Math.max(peak, Math.abs(sample))
  for (let i = 0; i < pcm.length; i++) pcm[i] *= 0.89 / peak
  let raw = ''
  const u = new Uint8Array(pcm.buffer)
  for (let i = 0; i < u.length; i += 16384) raw += String.fromCharCode(...u.subarray(i, i + 16384))
  return btoa(raw)
}
