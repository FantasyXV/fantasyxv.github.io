import { startOfPair } from '../src/tram/broadcast'
import { phraseAudio, phrases } from '../content/mandarin'
import type { Line } from '../src/tram/lines'
import { movement } from './excursions'
import { nocturne } from '../src/piano/score.ts'
import { readKeys, instrument } from '../src/piano/sound.ts'

// An arrangement of the site's piano étude for a single 42-second lap.
// The second statement moves the tune up an octave over the original bass.
export async function windowMusic(line: Line) {
  const rate = 44100
  const length = 42 * rate
  const bank = await readKeys()
  const mix = new OfflineAudioContext(2, length, rate)
  const note = instrument(mix)
  function chime(key: number, start: number, level: number) {
    for (const [ratio, weight, release] of [
      [1, 1, 1.761],
      [2.008, 0.36, 0.723],
      [3.698, 0.094, 0.117],
    ]) {
      const bell = mix.createOscillator(),
        gate = mix.createGain()
      bell.frequency.value = 440 * 2 ** ((key - 69) / 12) * ratio
      gate.gain.setValueAtTime(0, start)
      gate.gain.linearRampToValueAtTime(weight * level, start + 0.011)
      gate.gain.exponentialRampToValueAtTime(0.000003, start + release)
      bell.connect(gate).connect(mix.destination)
      bell.start(start)
      bell.stop(start + release)
    }
  }
  if (line !== 'taipei') {
    const overWater = line === 'harbor'
    chime(overWater ? 74 : 83, 0.084, 0.039)
    chime(overWater ? 79 : 76, 0.283, 0.033)
    for (const n of movement(line)) {
      note(bank, n.midi, n.time, n.strength)(n.time + n.duration)
      if (!overWater && n.strength > 0.51 && n.duration > 0.7) {
        chime(n.midi + 12, n.time + 0.035, 0.012)
        const repeat = n.time + 1.25
        if (repeat < 41.02) chime(n.midi + 12, repeat, 0.0041)
      }
    }
  } else {
    chime(76, 0.073, 0.043)
    chime(79, 0.304, 0.051)
    for (const n of nocturne) {
      const lead = n.strength > 0.489
      const start = 0.686 + n.time * 1.014
      note(bank, n.midi, start, n.strength * 0.93)(start + n.duration)
      const reprise = 21.173 + n.time * 1.012
      note(bank, n.midi, reprise, n.strength * 0.852)(reprise + n.duration * 0.941)
      if (lead) {
        note(
          bank,
          Math.min(84, n.midi + 12),
          reprise + 0.023,
          n.strength * 0.309,
        )(reprise + 0.74 * n.duration)
        chime(n.midi + 12, reprise + 0.017, 0.007)
      }
    }
  }
  // Low, soft pairs of wheel sounds quicken slightly between stops.
  let seed = 841
  const buffer = mix.createBuffer(1, Math.floor(rate * 0.168), rate)
  const noise = buffer.getChannelData(0)
  for (let j = 0; j < noise.length; j++) {
    seed = (seed * 16807) % 2147483647
    noise[j] = (seed / 1073741824 - 1) * Math.min(1, j / 70) * Math.exp(-j / 1191)
  }
  const metal = mix.createBiquadFilter()
  metal.type = 'lowpass'
  metal.frequency.value = 898
  metal.Q.value = 0.864
  metal.connect(mix.destination)
  for (let t = 0.432; t < 41.4;) {
    const passing = (1 + Math.cos((Math.PI * 2 * t) / 8.4)) * 0.5
    for (const beat of [0, 1]) {
      const click = mix.createBufferSource(),
        vol = mix.createGain()
      click.buffer = buffer
      click.playbackRate.value = 0.633 + 0.279 * beat
      vol.gain.value = (0.041 + 0.035 * passing) * (beat ? 0.66 : 1) * Math.min(1, (41.4 - t) / 2.7)
      click.connect(vol).connect(metal)
      click.start(t + beat * (0.168 - 0.051 * passing))
    }
    t += 0.864 - 0.38 * passing
  }
  const song = await mix.startRendering()
  const l = song.getChannelData(0),
    r = song.getChannelData(1)
  // Lower the piano under the two takes without compressing the consonants.
  const voice = line === 'taipei' ? await intro() : null
  async function intro() {
    const res = await fetch(phraseAudio(phrases[0]))
    if (!res.ok) throw Error('Ticket recording unavailable')
    const pcm = await mix.decodeAudioData(await res.arrayBuffer())
    return pcm.getChannelData(0)
  }
  // The complete movements measure about -19.5 LUFS apiece at these gains.
  const level = 10 ** ({ taipei: -1.35, harbor: 0, mountain: 1.45 }[line] / 20)
  const stereo = new Float32Array(2 * length)
  for (let j = 0; j < length; j++) {
    const fade = level * Math.min(1, (length - 1 - j) / 29954)
    const frame = j - Math.round(startOfPair * rate)
    const pass = voice ? Math.min(frame / rate, (voice.length - frame) / rate) : 0
    const under = voice ? 1 - 0.71 * Math.min(1, Math.max(0, (pass + 0.21) / 0.48)) : 1
    const sample = (voice?.[frame] ?? 0) * 0.76
    stereo[2 * j] = (l[j] * under + sample) * fade
    stereo[2 * j + 1] = (r[j] * under + sample) * fade
  }
  const bytes = new Uint8Array(stereo.buffer)
  let raw = ''
  for (let j = 0; j < bytes.length; j += 16384) raw += String.fromCharCode(...bytes.subarray(j, j + 16384))
  return btoa(raw)
}
