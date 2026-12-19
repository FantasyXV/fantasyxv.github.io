// Render the actual interactive models at score time. No video engine or
// frame-by-frame drawing code is shipped to the public page.
import { scenes, length } from '../../content/film'
import { runs } from '../../content/recognition-runs'
import { phrases, phraseAudio } from '../../content/mandarin'
import { exhibit } from '../../src/browser/exhibit'
import { robot } from '../../src/browser/arm'
import { lineModel } from '../../src/line/miniature'
import { workshop, moment, schedule } from '../../src/line/model'
import { generate, review } from '../../src/plan/geometry'
import { planScene } from '../../src/plan/solid'
import { readKeys, instrument } from '../../src/piano/sound'
import { nocturne } from '../../src/piano/score'
import { goPosition, neighbors, lastChord } from './personal'

type Ink = CanvasRenderingContext2D
const canvas = () => document.createElement('canvas')
const ease = (p: number) => {
  const t = Math.max(0, Math.min(1, p))
  return t * t * (3 - 2 * t)
}
const amber = '#ffa36a',
  white = '#fffaf1',
  water = '#83e0e1'
function ground(c: Ink, tint: string, edge = '#09101b') {
  const back = c.createRadialGradient(772, 400, 57, 720, 405, 833)
  back.addColorStop(0, tint)
  back.addColorStop(1, edge)
  c.fillStyle = back
  c.fillRect(0, 0, 1440, 810)
}
function grid(c: Ink, step: number) {
  c.fillStyle = '#b9deea2b'
  for (let y = 0; y < 810; y += step) for (let x = 0; x < 1440; x += step) c.fillRect(x, y, 2, 2)
}
// The same two clips as the interactive decoder, in real time.
const starts = [0.25, 2.01]
function sound(energy: Float32Array) {
  const art = canvas(),
    display = exhibit(art, true)
  display.resize(990, 800)
  return (c: Ink, t: number) => {
    ground(c, '#283543')
    const at = t * scenes[1].at
    const rec = runs.ticket
    const phrase = phrases[0]
    const reference = at >= starts[1] ? 1 : 0
    const cuts = rec.cuts[reference]
    const elapsed = (at - starts[reference]) * 1000
    for (let j = 0; j < 33; j++) {
      const window = Math.round(at * 100 + j - 16)
      display.levels[j] = energy[window] ?? 0
    }
    display.pose('voice', t, -0.79 + 1.1 * ease(t), undefined, 1, 1 - ease(t * 3.65))
    c.drawImage(art, 486, -2)
    c.save()
    c.textAlign = 'center'
    c.lineJoin = 'round'
    c.lineCap = 'round'
    for (const [i, han] of [...phrase.han].entries()) {
      const x = 126 + 142 * i
      const arriving = ease((elapsed - (cuts[i] - cuts[0]) + 70) / 174)
      const finished = elapsed >= cuts[i + 1] - cuts[0]
      const highlight = arriving > 0.02 && !finished
      const b = rec.syllables[0].split(' ')[i]
      c.fillStyle = i === phrase.at ? amber : white
      c.font = '600 48px Manrope'
      c.globalAlpha = reference ? 1 : 0.27 + 0.73 * arriving
      c.fillText(b, x, 218)
      c.font = '580 116px "TC Ming"'
      c.globalAlpha = reference ? 0.46 + 0.54 * arriving : 0.12 + 0.29 * arriving
      c.fillText(han, x, 397 + (1 - arriving) * 6)
      if (reference && i === phrase.at) {
        c.strokeStyle = amber
        c.lineWidth = 4
        c.beginPath()
        c.ellipse(x, 351, 71, 80, -0.18, -1.2, -1.2 + arriving * 6.65)
        c.stroke()
      }
      c.fillStyle = water
      c.font = '500 52px "TC Ming"'
      c.globalAlpha = reference ? 0.27 + 0.73 * arriving : 0.1
      c.fillText(phrase.pinyin.split(' ')[i], x, 515)
      c.globalAlpha = 1
      const levels = rec.waves[reference][i]
      for (const [j, v] of [...levels].entries()) {
        const h = 2 + 0.85 * '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'.indexOf(v)
        const active = elapsed >= cuts[i] - cuts[0] + (j / levels.length) * (cuts[i + 1] - cuts[i])
        c.fillStyle = active ? (reference ? water : amber) : '#576778'
        c.fillRect(x - 64 + j * 3.22, 637 - h / 2, 2.2, h)
      }
      if (highlight) {
        c.fillStyle = reference ? water : amber
        c.fillRect(x - 61, reference ? 548 : 236, 122, 4)
      }
    }
    c.restore()
  }
}

function factory() {
  const art = canvas(),
    line = lineModel(art, true)
  const fast = structuredClone(workshop)
  fast.stations[2].value = 1
  const runs = [schedule(workshop), schedule(fast)]
  line.layout(workshop)
  line.resize(1010, 392)
  return (c: Ink, t: number) => {
    ground(c, '#293849')
    grid(c, 33)
    c.fillStyle = '#c6ebe94d'
    c.fillRect(80, 403, 1280, 2)
    const time = Math.min(runs[1].duration, (runs[1].duration + 2) * t)
    for (const [i, run] of runs.entries()) {
      const mid = 206 + i * 400,
        ink = i ? amber : white
      const state = moment(run, time)
      line.pose(state, 2, 0, 0.21 - 0.39 * t, 0.56)
      c.drawImage(art, 215, mid - 196)
      c.fillStyle = ink
      c.font = '600 70px Manrope'
      c.textAlign = 'center'
      c.fillText(run.line.stations[2].value + ' s', 134, mid + 17)
      c.fillText(state.done + ' / 8', 1295, mid + 17)
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i < state.done ? ink : '#607386'
        c.fillRect(1216 + i * 20, mid + 49, 14, 8)
      }
    }
  }
}
function placement() {
  const art = canvas(),
    arm = robot(art, true)
  arm.resize(980, 810)
  return (c: Ink, t: number) => {
    ground(c, '#262628', '#0c0d0f')
    arm.pose(t, 0.55 - 0.49 * t)
    c.drawImage(art, 230, 0)
  }
}
function floor() {
  const art = canvas(),
    room = planScene(art)
  room.resize(1436, 806)
  const plan = generate(300)
  room.layout(plan, 6, review(plan))
  return (c: Ink, t: number) => {
    ground(c, '#246086', '#0a2539')
    grid(c, 28)
    room.show(745 - 672 * ease(t), 0.62 - 0.35 * t, ease(t * 1.95))
    c.drawImage(art, 2, 2)
  }
}

const output = canvas()
output.width = 1440
output.height = 810
const ink = output.getContext('2d', { alpha: false })!
const rate = 44100
let ready: Array<(c: Ink, t: number) => void>
export async function prepare() {
  await Promise.all(
    ['510 304px "TC Ming"', '500 103px "TC Ming"', '600 70px Manrope', '500 127px Newsreader'].map(
      (font, i) => document.fonts.load(font, i < 2 ? '我要買票mǎ' : 'Lu'),
    ),
  )
  const bank = await readKeys()
  const mix = new OfflineAudioContext(2, length * rate, rate)
  const note = instrument(mix)
  for (const n of nocturne) note(bank, n.midi, n.time, n.strength)(n.time + n.duration)
  const response = await fetch(phraseAudio(phrases[0]))
  if (!response.ok) throw Error('Mandarin example missing')
  const clip = await mix.decodeAudioData(await response.arrayBuffer())
  for (const [j, cuts] of runs.ticket.cuts.entries()) {
    const source = mix.createBufferSource()
    source.buffer = clip
    const level = mix.createGain()
    level.gain.value = 0.72
    source.connect(level).connect(mix.destination)
    source.start(starts[j], cuts[0] / 1000, (cuts[cuts.length - 1] - cuts[0]) / 1000)
  }
  const recording = await mix.startRendering()
  const energy = new Float32Array(length * 100)
  const left = recording.getChannelData(0),
    right = recording.getChannelData(1)
  const stereo = new Float32Array(2 * recording.length)
  for (let i = 0; i < left.length; i++) {
    const level = 0.78 + 0.22 * ease((i / rate - 3.6) / 0.5)
    stereo[i * 2] = left[i] * level
    stereo[i * 2 + 1] = right[i] * level
    const j = Math.floor(i / 441)
    energy[j] = Math.min(1, Math.max(energy[j], Math.abs(left[i]) * 1.48))
  }
  ready = [
    sound(energy),
    factory(),
    placement(),
    floor(),
    await neighbors(),
    await goPosition(),
    await lastChord(),
  ]
  const bytes = new Uint8Array(stereo.buffer)
  let raw = ''
  for (let i = 0; i < bytes.length; i += 16384) raw += String.fromCharCode(...bytes.subarray(i, i + 16384))
  return btoa(raw)
}
function draw(clock: number) {
  const i = scenes.reduce((n, scene, j) => (scene.at <= clock ? j : n), 0)
  const at = scenes[i].at
  const u = (clock - at) / ((scenes[i + 1]?.at ?? length) - at)
  ink.save()
  ready[i](ink, i === scenes.length - 1 ? clock : u)
  ink.restore()
}

export function poster() {
  const frame = canvas()
  frame.width = 960
  frame.height = 540
  const ctx = frame.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  draw(scenes[0].still)
  ctx.drawImage(output, 0, 0, frame.width, frame.height)
  return frame.toDataURL('image/jpeg', 0.88).split(',')[1]
}

export function strip() {
  const film = canvas()
  film.width = 240 * scenes.length
  film.height = 135
  const ctx = film.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  scenes.forEach(({ still }, i) => {
    draw(still)
    ctx.drawImage(output, i * 240, 0, 240, 135)
  })
  return film.toDataURL('image/jpeg', 0.88).split(',')[1]
}

export function render(clock: number, proof: boolean) {
  draw(clock)
  return output.toDataURL('image/jpeg', proof ? 0.93 : 0.985).split(',')[1]
}
