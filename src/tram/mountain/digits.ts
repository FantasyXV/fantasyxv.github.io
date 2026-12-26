import type { Group } from 'three'
import {
  type Workshop,
  type Parts,
  type Point,
  pi,
  ink,
  brass,
  shell,
  lamp,
  flame,
  sin,
  cos,
} from '../workshop'
import { display, pot, type Act } from '../shop'
import { person } from '../base'
import { clearing, slate, gold, jade, cedar, copper, vermilion } from './forest'
import { raster, numerals, examples } from '../../digits/ink'

const face: Point = [pi / 2, 0, 0]
const plastic = 0xedd6a1
const gray = 0x9f9979
const aqua = '#7fffd7'
function keyboard(p: Parts) {
  const deck = p.at(-0.424, 0.918, 0.556, [0.181, 0, 0])
  deck.soft(0, 0, 0, 2.813, 0.194, 0.826, plastic)
  deck.box(0, 0.095, -0.016, 2.635, 0.033, 0.679, ink)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 15; j++) {
      if (i === 3 && j >= 3 && j < 10) continue
      const tint = i === 1 && j === 14 ? vermilion : j < 1 || j > 10 ? gray : shell
      deck.soft(
        (j - 7) * 0.171 + (i % 2 === 1 ? 0.013 : -0.013),
        0.136,
        (i - 1.5) * 0.164,
        0.152,
        0.087,
        0.143,
        tint,
      )
    }
  }
  deck.soft(-0.171, 0.136, 0.246, 1.183, 0.087, 0.143, shell)
  p.soft(1.638, 0.884, 0.428, 0.74, 0.064, 0.717, jade)
  p.soft(1.689, 0.971, 0.423, 0.317, 0.189, 0.467, plastic)
  p.box(1.694, 1.067, 0.368, 0.02, 0.023, 0.279, gray)
  p.rod([1.695, 1.004, 0.214], [1.713, 0.93, -0.103], 0.016, ink)
  p.rod([1.713, 0.93, -0.103], [1.384, 0.881, -0.218], 0.016, ink)
}
export function terminal(p: Parts) {
  clearing(p, 612)
  p.shade(0, 0.112, -0.08, 5.128, 3.011)
  for (const s of [-1, 1]) {
    const cupboard = p.at(s * 1.725, 0.09, -0.107)
    cupboard.box(0, 0.337, 0, 0.78, 0.696, 1.954, cedar)
    for (let j = 0; j < 2; j++) {
      cupboard.box(0, 0.178 + j * 0.318, 0.987, 0.718, 0.288, 0.063, copper)
      cupboard.box(0, 0.227 + j * 0.318, 1.043, 0.316, 0.056, 0.09, brass)
    }
  }
  p.soft(0, 0.741, -0.109, 4.531, 0.187, 2.338, 0xbf6734)
  p.box(0, 0.787, 1.051, 4.355, 0.031, 0.013, brass)
  p.box(0, 0.848, -0.122, 4.349, 0.028, 2.221, 0x925236)
  const crt = p.at(-0.488, 0, 0)
  crt.soft(0, 1.124, -0.666, 2.782, 0.469, 1.411, 0xd3b88d)
  crt.soft(0, 1.199, 0.071, 2.611, 0.314, 0.19, plastic)
  crt.box(0.512, 1.214, 0.173, 1.108, 0.139, 0.027, ink)
  crt.box(0.518, 1.241, 0.196, 0.827, 0.039, 0.042, gray)
  for (let k = 0; k < 7; k++) crt.box(-1.026 + k * 0.084, 1.202, 0.176, 0.041, 0.181, 0.034, cedar)
  crt.drum(-0.284, 1.214, 0.176, 0.042, 0.05, aqua, 1, 8, face)
  crt.glow(-0.284, 1.214, 0.223, 0.358, 0x7affdc)
  crt.drum(0, 1.419, -0.613, 0.675, 0.214, ink)
  crt.soft(0, 2.477, -0.978, 2.508, 1.97, 1.531, 0xb2a284)
  crt.soft(0, 2.51, -0.312, 2.863, 2.16, 0.942, plastic)
  crt.soft(-0.082, 2.56, 0.127, 2.526, 1.888, 0.222, 0xa59879)
  crt.soft(-0.081, 2.559, 0.208, 2.4, 1.802, 0.171, 0x252532)
  crt.box(-1.012, 1.594, 0.186, 0.427, 0.104, 0.05, slate)
  for (let j = 0; j < 5; j++)
    crt.box(
      -1.165 + j * 0.072,
      1.595,
      0.219,
      0.068,
      0.075,
      0.017,
      [vermilion, brass, gold, jade, 0x4494b1][j],
    )
  for (let j = 0; j < 2; j++) crt.drum(1.267, 1.811 + j * 0.239, 0.146, 0.099, 0.115, ink, 1, 12, face)
  for (let j = 0; j < 2; j++) crt.drum(1.267, 1.811 + j * 0.239, 0.201, 0.076, 0.052, brass, 1, 12, face)
  for (let j = 0; j < 8; j++) crt.box(1.257, 2.421 + j * 0.102, 0.169, 0.167, 0.043, 0.034, cedar)
  for (const s of [-1, 1])
    for (let j = 0; j < 8; j++) crt.box(s * 1.258, 2.514, -1.514 + j * 0.094, 0.024, 1.129, 0.054, ink)
  crt.glow(-0.374, 2.446, 0.433, 2.961, 0x54ffc5, 0.287)
  crt.spill(-0.017, 0.882, 0.29, 2.279, 2.012, 0x66f8d5)
  keyboard(p)
  pot(crt.at(-1.084, 3.584, -0.216, -0.11, 0.796), 124)
  // A hardware patch panel with three bundles of colourful wiring.
  const rack = p.at(1.662, 0, -0.64)
  rack.soft(0, 2.133, 0, 1.131, 2.55, 1.183, 0x305666)
  rack.box(0, 2.229, 0.568, 1.047, 2.193, 0.092, ink)
  for (let j = 0; j < 3; j++) {
    const row = rack.at(0, 1.514 + 0.692 * j, 0.602)
    row.box(0, 0, 0, 0.993, 0.638, 0.093, 0x3e5557)
    for (let k = 0; k < 5; k++) {
      const x = (k - 2) * 0.154
      row.drum(x, 0.171, 0.079, 0.043, 0.073, (j + k) % 3 ? lamp : aqua, 1, 8, face)
      row.drum(x, -0.078, 0.081, 0.048, 0.101, ink, 1, 8, face)
      row.box(x, 0.063, 0.059, 0.103, 0.035, 0.027, shell)
    }
    row.glow(-0.141, 0.166, 0.13, 0.818, j === 1 ? 0x80ffe3 : 0xff972f, 0.72)
    for (let k = 0; k < 2; k++) {
      function at(i: number): Point {
        const t = (pi * i) / 11
        return [
          -0.236 * cos(t) + 0.076 * (k * 2 - 1),
          -0.079 - (0.222 + 0.131 * k) * sin(t),
          0.137 + (0.116 + 0.07 * k) * sin(t),
        ]
      }
      for (let i = 0; i < 11; i++) row.rod(at(i), at(i + 1), 0.023, [gold, vermilion, 0x2dd2cc][(k + j) % 3])
    }
  }
  rack.drum(0, 3.427, 0, 0.189, 0.146, brass)
  rack.drum(0, 3.624, 0, 0.137, 0.287, flame)
  rack.ball(0, 3.769, 0, 0.137, 0.108, 0.137, flame)
  rack.glow(0, 3.714, 0.101, 1.472, 0xff591b, 1.641)
  crt.soft(0.177, 3.921, -0.447, 1.896, 0.647, 0.355, slate)
  crt.sign(0.177, 3.921, -0.257, 1.803, 0.576, '電 算 室', '#185353', '#ffefc2')
  for (const x of [-0.413, 0.761]) crt.box(x, 3.589, -0.451, 0.071, 0.301, 0.098, brass)
  person(p.at(1.105, 0.124, 1.367, pi - 0.428), 0xee6643, true)
  const stool = p.at(0.016, 0.122, 1.252)
  stool.drum(0, 0.207, 0, 0.06, 0.432, brass)
  stool.drum(0, 0.054, 0, 0.248, 0.096, slate)
  stool.drum(0, 0.439, 0, 0.277, 0.119, vermilion)
  p.spill(0.235, 0.117, 0.806, 3.617, 1.781)
}

export function digits(kit: Workshop, floor: Group): Act {
  kit.build(floor, terminal, true)
  const paint = display(floor, -0.57, 2.559, 0.302, 2.193, 1.629, 520)
  const hands = examples.map(raster)
  const key = kit.moving(floor, (p) => p.soft(0, 0, 0, 0.151, 0.104, 0.139, vermilion))
  let last = -1
  return (choice, t) => {
    const i = Math.floor(t * 48)
    if (i + choice * 49 === last) return
    last = i + choice * 49
    const k = numerals[choice]
    key.position.set(-0.425 + (k - 7) * 0.171, 1.135 - 0.041 * sin(pi * t), 0.317)
    paint((d, w, h) => {
      const g = d.createRadialGradient(w * 0.5, h * 0.49, 0, w * 0.5, h * 0.49, w * 0.57)
      g.addColorStop(0, '#0a4e45')
      g.addColorStop(1, '#041c24')
      d.fillStyle = g
      d.fillRect(0, 0, w, h)
      const scan = 27 * (1 - Math.max(0, 1 - t * 1.8) ** 2)
      d.fillStyle = aqua
      for (let i = 0; i < 784; i++) {
        const value = hands[choice][i],
          y = Math.floor(i / 28)
        d.globalAlpha = 0.064 + value * 0.936 * (y <= scan ? 1 : 0.147)
        d.fillRect(28 + (i % 28) * 11, 36 + y * 11, 9, 9)
      }
      d.globalAlpha = 1
      d.fillStyle = t > 0.39 ? '#ffdb93' : '#497875'
      d.font = 'bold 125px monospace'
      d.textAlign = 'center'
      d.fillText(t > 0.39 ? String(k) : '?', 419, 233)
      d.fillStyle = aqua
      d.globalAlpha = 0.77
      d.font = 'bold 27px monospace'
      d.fillText('28×28', 417, 100)
      d.fillText('128', 417, 302)
      d.globalAlpha = 0.28
      d.fillRect(24, 36 + scan * 11, 313, 8)
      d.fillStyle = '#032733'
      for (let y = 1; y < h; y += 6) d.fillRect(0, y, w, 2)
    })
  }
}
