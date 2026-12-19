import type { Group } from 'three'
import { type Parts, type Workshop, pi, lamp, light, flame, shell, ink, brass, enamel } from './workshop.ts'
import { display, pavement, pot, vent, type Act } from './shop.ts'
import { person } from './base.ts'
import { guide, ordinate } from '../voice/plot.ts'
import { tones } from '../../content/demos.ts'

const amber = 0xf5ae47
const cedar = 0x9c4225
const walnut = 0x57292b
const blue = 0x14394a
const mint = '#68f5e6'
const copper = 0xc27235

function microphone(p: Parts) {
  p.shade(0, 0.004, 0, 1.811, 1.496)
  p.drum(0, 0.049, 0, 0.632, 0.095, ink, 1, 32)
  p.drum(0, 0.127, 0, 0.596, 0.102, copper, 0.809, 32)
  p.drum(0, 0.196, 0, 0.484, 0.075, brass, 1, 32)
  p.drum(0, 0.394, 0, 0.207, 0.388, walnut, 0.725)
  p.drum(0, 0.448, 0, 0.22, 0.108, brass)
  p.drum(0, 0.761, 0, 0.112, 0.542, amber)
  p.drum(0, 0.732, 0, 0.145, 0.068, copper)
  p.soft(0, 0.944, 0, 1.18, 0.154, 0.162, amber)
  for (const s of [-1, 1]) {
    p.rod([s * 0.508, 0.945, 0], [s * 0.669, 1.205, 0], 0.083, amber)
    p.box(s * 0.669, 1.524, 0, 0.148, 0.741, 0.164, brass)
    p.drum(s * 0.62, 1.94, 0, 0.13, 0.277, ink, 1, 16, [0, 0, pi / 2])
    p.drum(s * 0.751, 1.94, 0, 0.174, 0.112, copper, 1, 16, [0, 0, pi / 2])
    p.drum(s * 0.817, 1.94, 0, 0.114, 0.076, amber, 1, 16, [0, 0, pi / 2])
  }
  const head = p.at(0, 1.937, 0, [-0.156, 0, 0])
  head.soft(0, 0, 0, 1.088, 1.565, 0.852, copper)
  head.soft(0, 0.011, 0, 1.04, 1.514, 0.873, amber)
  for (const s of [-1, 1]) {
    const side = head.at(0, 0, 0, s === 1 ? 0 : pi)
    side.soft(0, 0.067, 0.218, 0.943, 1.186, 0.611, 0x292129)
    for (let k = -4; k <= 4; k++)
      side.soft(0, 0.073 + 0.132 * k, 0.402, k === 4 || k === -4 ? 0.894 : 1.014, 0.068, 0.271, amber)
    side.soft(0, 0.059, 0.522, 0.105, 1.229, 0.073, amber)
    side.drum(0, -0.338, 0.573, 0.15, 0.054, copper, 1, 24, [pi / 2, 0, 0])
    side.drum(0, -0.338, 0.603, 0.123, 0.022, blue, 1, 24, [pi / 2, 0, 0])
    side.box(0, -0.348, 0.62, 0.034, 0.104, 0.02, lamp)
    for (const x of [-0.064, 0.064]) side.box(x, -0.35, 0.62, 0.019, 0.063, 0.02, lamp)
  }
  for (const x of [-2, -1, 0, 1, 2]) head.soft(x * 0.152, 0.78, 0, 0.073, 0.044, 0.468, walnut)
}

function radio(p: Parts) {
  pavement(p, 1)
  p.shade(0, 0.11, 0.046, 5.663, 2.061)
  // The shop is a tabletop radio. Walnut veneer, ivory keys, a brass tuning wheel.
  p.soft(0.43, 1.557, -0.571, 3.985, 3.033, 2.195, walnut)
  p.soft(0.43, 1.626, -0.506, 3.922, 2.919, 2.173, cedar)
  p.soft(0.43, 1.636, -0.331, 3.771, 2.735, 1.897, brass)
  p.soft(0.43, 1.648, -0.241, 3.68, 2.638, 1.778, blue)
  p.soft(0.616, 1.979, 0.472, 3.038, 1.742, 0.495, walnut)
  p.soft(0.616, 1.989, 0.607, 2.911, 1.599, 0.272, brass)
  p.soft(0.616, 1.989, 0.627, 2.863, 1.542, 0.28, ink)
  p.box(0.616, 1.989, 0.765, 2.728, 1.385, 0.026, '#032335')
  for (const side of [-1, 1]) {
    const flank = p.at(0.43 + side * 1.982, 0, -0.475, (side * pi) / 2)
    for (const y of [0.374, 0.656, 1, 1.326, 1.646, 1.978, 2.315, 2.65])
      flank.box(0, y, 0, 1.681, 0.064, 0.058, copper)
    vent(flank.at(-0.247, 1.897, 0.156))
    flank.box(0, 2.969, 0, 1.702, 0.024, 0.029, lamp)
  }
  for (const s of [-1, 1]) {
    const dial = p.at(0.603 + s * 1.075, 0.748, 0.747)
    dial.drum(0, 0, 0, 0.352, 0.199, ink, 1, 24, [pi / 2, 0, 0])
    dial.drum(0, 0, 0.114, 0.311, 0.152, copper, 1, 24, [pi / 2, 0, 0])
    dial.drum(0, 0, 0.208, 0.257, 0.059, amber, 1, 24, [pi / 2, 0, 0])
    dial.box(s * 0.046, 0.148, 0.247, 0.036, 0.123, 0.016, walnut, [0, 0, -s * 0.388])
  }
  p.box(0.604, 0.931, 0.709, 1.368, 0.219, 0.081, ink)
  for (let k = -14; k <= 14; k++)
    p.box(0.604 + k * 0.044, 0.947, 0.753, 0.011, k % 4 ? 0.066 : 0.139, 0.019, k === 1 ? flame : lamp)
  for (let k = 0; k < 7; k++)
    p.soft(0.038 + k * 0.188, 0.637, 0.819, 0.152, 0.174, 0.342, k === 6 ? 0xe65d38 : shell)
  p.spill(0.711, 0.114, 0.708, 2.297, 1.369, 0xff9e52)
  p.soft(0.418, 3.122, -0.526, 4.191, 0.144, 2.297, brass)
  p.soft(0.418, 3.225, -0.526, 4.203, 0.113, 2.287, enamel)
  p.soft(0.412, 3.299, -0.486, 3.975, 0.073, 2.096, blue)
  for (let i = 0; i < 17; i++) {
    const x = i * 0.233 - 1.481
    p.ball(x, 3.116, 0.62, 0.038, 0.038, 0.047, i % 2 ? lamp : light)
    if (i % 2) p.glow(x, 3.134, 0.669, 0.603, 0xff942d, 0.69)
  }
  p.soft(0.598, 3.657, 0.019, 2.568, 0.672, 0.326, walnut)
  p.sign(0.598, 3.657, 0.188, 2.442, 0.582, '聲 音 電 臺', '#d45029', '#fff0b6')
  for (const s of [-1, 1]) p.box(0.598 + s * 1.277, 3.667, 0.077, 0.038, 0.519, 0.301, brass)
  p.drum(1.91, 3.417, -0.632, 0.19, 0.246, brass)
  p.rod([1.91, 3.483, -0.632], [2.454, 4.4, -0.632], 0.023, shell)
  p.rod([1.91, 3.483, -0.632], [1.526, 4.1, -0.632], 0.021, brass)
  p.ball(2.454, 4.4, -0.632, 0.057, 0.057, 0.057, flame)
  p.glow(2.454, 4.4, -0.632, 0.859, 0xff3924, 1.38)
  microphone(p.at(-1.734, 0.107, 0.274, 0.27, 1.253))
  pot(p.at(2.231, 0.108, 1.009, -0.193, 0.889), 12)
  person(p.at(0.026, 0.118, 1.258, 2.82, 0.834), 0xd9822e, true)
}

export function booth(kit: Workshop, stage: Group): Act {
  kit.build(stage, radio, true)
  const screen = display(stage, 0.616, 1.989, 0.781, 2.677, 1.326, 640)
  let last = -1
  return (choice, progress) => {
    const step = Math.round(progress * 100)
    const frame = choice * 101 + step
    if (last === frame) return
    last = frame
    const tone = tones[choice]
    const curve = guide(tone.hz)
    screen((ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#124054')
      bg.addColorStop(1, '#071a29')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#174353'
      for (let j = 1; j < 15; j++) ctx.fillRect(231 + j * 25, 25, 2, h - 50)
      for (let j = 1; j < 10; j++) ctx.fillRect(232, 25 + j * 26, w - 262, 2)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#fff1b5'
      ctx.font = 'bold 162px "TC Pinyin", "Microsoft JhengHei", sans-serif'
      ctx.fillText(tone.han, 113, 180)
      ctx.fillStyle = mint
      ctx.font = '700 67px Manrope, "TC Pinyin", sans-serif'
      ctx.fillText(tone.pinyin, 114, 261)
      const x = (i: number) => 252 + 3.399 * i
      const y = (i: number) => 27 + ordinate(curve[i]) * 0.931
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#569191'
      ctx.lineWidth = 7
      ctx.beginPath()
      curve.forEach((_, i) => ctx.lineTo(x(i), y(i)))
      ctx.stroke()
      ctx.lineWidth = 11
      ctx.strokeStyle = ctx.shadowColor = mint
      ctx.shadowBlur = 13
      ctx.beginPath()
      for (let k = 0; k <= step; k++) ctx.lineTo(x(k), y(k))
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x(step), y(step), 14, 0, 2 * pi)
      ctx.fillStyle = '#fff6c9'
      ctx.fill()
    })
  }
}
