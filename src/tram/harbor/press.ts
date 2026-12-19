import { sash } from './quay'
import type { Group } from 'three'
import { type Parts, type Workshop, brass, pi, tau, ink, lamp, light } from '../workshop'
import { type Act, display, pot } from '../shop'
import { person } from '../base'
import { ease } from '../camera'
import { wharf, coral, salt, deep, gold, cedar, blue, bulbRow, crate } from './quay'
const axle: [number, number, number] = [0, 0, pi / 2]
const face: [number, number, number] = [pi / 2, 0, 0]

function printworks(p: Parts) {
  wharf(p, 53)
  for (let i = -1; i < 2; i++) sash(p.at(i * 1.308, 1.986, -1.351, pi, 0.818), 3, 3, i !== 0)
  for (const s of [-1, 1]) {
    sash(p.at(s * 2.169, 2.061, -0.633, (s * pi) / 2, 0.821), 3, 2)
    p.box(s * 2.171, 0.89, -0.614, 0.041, 0.162, 1.443, brass)
  }
  p.shade(-0.17, 0.108, -0.09, 5.217, 2.717)
  p.soft(0, 0.369, -0.134, 4.419, 0.476, 2.094, blue)
  p.box(0, 0.61, -0.165, 4.482, 0.093, 2.239, brass)
  p.soft(0, 1.807, -0.593, 4.317, 2.306, 1.493, 0x7d2a23)
  for (let i = 0; i < 3; i++) {
    const x = -1.45 + 1.45 * i
    p.box(x, 2.967, -0.816, 1.443, 0.653, 1.682, deep)
    p.box(x - 0.03, 3.275, -0.824, 1.606, 0.156, 1.839, 0x33899b, [0, 0, 0.253])
    p.box(x, 3.124, 0.039, 1.277, 0.141, 0.037, ink)
    for (let k = -2; k <= 2; k++) p.box(x + k * 0.25, 3.124, 0.053, 0.221, 0.092, 0.031, k % 2 ? lamp : light)
    for (let k = -4; k <= 4; k++)
      p.box(x - 0.03, 3.359, -0.816 + k * 0.203, 1.606, 0.023, 0.055, deep, [0, 0, 0.253])
  }
  p.box(0, 2.92, -0.041, 4.667, 0.139, 0.677, coral)
  bulbRow(p.at(0, 2.931, 0.315), 4.421, 19)
  for (const x of [-1.812, -1.43]) {
    p.drum(x, 3.711, -1.079, 0.147, 0.885, blue, 0.741)
    p.drum(x, 4.073, -1.079, 0.119, 0.064, brass)
    p.drum(x, 4.197, -1.079, 0.144, 0.099, ink)
  }
  p.soft(0.524, 3.785, -0.461, 3.286, 0.683, 0.269, cedar)
  p.sign(0.524, 3.785, -0.318, 3.152, 0.574, '港 灣 日 報', '#123e51', '#ffdc96')
  for (const x of [-0.729, 1.738]) p.box(x, 3.326, -0.451, 0.077, 0.384, 0.131, ink)
  p.box(-1.404, 1.772, 0.311, 1.394, 2.084, 0.321, coral)
  p.sign(-1.397, 2.558, 0.5, 1.172, 0.277, 'FIELDNOTES', '#0c3944', '#ffdd89')
  p.box(-1.406, 1.711, 0.463, 1.269, 1.245, 0.138, 0x432534)
  p.soft(-1.406, 0.879, 0.499, 1.235, 0.341, 0.164, blue)
  for (let i = 0; i < 8; i++) p.box(-1.823 + i * 0.116, 0.875, 0.586, 0.054, 0.249, 0.014, ink)
  p.box(0.661, 1.79, 0.22, 2.751, 2.12, 0.278, blue)
  for (const s of [-1, 1]) {
    const side = p.at(0.633 + s * 1.334, 1.715, 0.583)
    side.soft(0, 0, 0, 0.213, 2.146, 0.718, coral)
    for (const y of [-0.779, 0.005, 0.898]) {
      side.drum(0, y, 0.377, 0.09, 0.044, brass, 1, 8, face)
      side.drum(0, y, 0.402, 0.051, 0.025, ink, 1, 6, face)
    }
  }
  p.box(0.646, 0.731, 0.765, 2.733, 0.113, 0.697, ink)
  p.box(0.646, 0.814, 0.956, 2.44, 0.019, 0.28, brass)
  p.box(0.653, 2.82, 0.642, 2.719, 0.052, 0.164, light)
  const pile = p.at(1.571, 0.106, 1.082, -0.262)
  for (let j = 0; j < 14; j++)
    pile.box(0, 0.025 + j * 0.027, 0, 0.779, 0.026, 0.524, j % 2 ? salt : 0xe4c08a, 0.011 * (j % 2))
  pile.box(0, 0.211, 0, 0.047, 0.408, 0.552, 0x9b4325)
  pile.box(0, 0.213, 0, 0.784, 0.42, 0.046, 0xb15325)
  crate(p.at(-2.355, 0.105, -0.67, 0, 0.612))
  person(p.at(-0.114, 0.103, 1.308, -0.324, 0.955), 0xc9532f, true)
  pot(p.at(-2.229, 0.092, 1.004, 0.053, 0.724), 909)
}
function flywheel(p: Parts) {
  p.hoop(0, 0, 0, 0.539, 0.073, brass, [0, 0, 0], 32)
  p.hoop(0, 0, 0.045, 0.476, 0.027, coral, [0, 0, 0], 32)
  p.drum(0, 0, 0, 0.137, 0.217, 0x842b22, 1, 16, face)
  p.drum(0, 0, 0.114, 0.091, 0.039, brass, 1, 8, face)
  for (let i = 0; i < 6; i++) {
    const a = p.at(0, 0, 0, [0, 0, (tau * i) / 6])
    a.box(0, 0.283, 0, 0.058, 0.419, 0.055, brass)
    a.drum(0, 0.526, 0.066, 0.041, 0.069, i ? blue : gold, 1, 8, face)
  }
  p.drum(0, 0.39, 0.132, 0.053, 0.266, ink, 1, 8, face)
}
function paper(d: CanvasRenderingContext2D, w: number, h: number, n: number, t: number) {
  const bg = '#fff0cd'
  d.fillStyle = bg
  d.fillRect(0, 0, w, h)
  d.save()
  d.translate(0, 53 - h * (1 - t))
  d.scale(1, 0.768)
  d.textAlign = 'left'
  d.fillStyle = '#1d3948'
  d.font = 'bold 49px Georgia,serif'
  d.fillText('The Harbor Post', 21, 52)
  d.fillRect(20, 68, w - 40, 5)
  d.fillRect(20, 80, w - 40, 2)
  // Ferry engraving on the front page.
  d.fillStyle = '#e9b178'
  d.beginPath()
  d.arc(137, 187, 74, 0, tau)
  d.fill()
  d.fillStyle = '#204058'
  d.beginPath()
  d.moveTo(29, 215)
  d.lineTo(245, 204)
  d.lineTo(211, 251)
  d.lineTo(61, 251)
  d.fill()
  d.fillRect(62, 172, 147, 41)
  d.fillRect(92, 138, 94, 41)
  d.fillRect(95, 123, 24, 24)
  d.fillRect(143, 113, 4, 25)
  for (let j = 0; j < 6; j++) {
    d.fillStyle = bg
    d.fillRect(70 + j * 23, 179, 14, 16)
  }
  d.fillRect(107, 145, 73, 16)
  for (let j = 0; j < 4; j++) {
    d.fillStyle = '#266076'
    d.fillRect(30 + j * 8, 257 + j * 10, 209 - j * 16, 6)
  }
  d.fillStyle = '#273645'
  d.font = '800 46px Manrope,sans-serif'
  d.textAlign = 'center'
  d.fillText(['19:00', '02 → 04', 'BIKE'][n], w * 0.736, 161)
  const stamp = (d.fillStyle = ['#0d7062', '#b53920', '#805928'][n])
  d.beginPath()
  d.arc(w * 0.736, 238, 57, 0, tau)
  d.strokeStyle = stamp
  d.lineWidth = 6
  d.stroke()
  d.font = 'bold 73px Arial,sans-serif'
  d.fillText(['✓', '×', '?'][n], w * 0.736, 264)
  d.fillStyle = '#526169'
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 3; k++) {
      d.fillRect(22 + k * 166, 311 + i * 14, i < 2 ? 146 : k === 1 ? 98 : 126, 5)
    }
  d.restore()
}
export function fieldnotes(kit: Workshop, floor: Group): Act {
  kit.build(floor, printworks, true)
  const wheel = kit.moving(floor, flywheel)
  wheel.position.set(-1.421, 1.764, 0.723)
  const drums = [0.964, 2.641].map((y) => {
    const node = kit.moving(floor, (p) => {
      p.drum(0, 0, 0, 0.163, 2.438, y < 2 ? ink : 0xf7e6bd, 1, 24, axle)
      for (let k = 0; k < 3; k++)
        p.at(0, 0, 0, [(tau * k) / 3, 0, 0]).box(0, 0.162, 0, 2.267, 0.009, 0.017, y < 2 ? brass : 0xd7b785)
      for (const side of [-1, 1]) p.drum(side * 1.158, 0, 0, 0.184, 0.094, brass, 1, 16, axle)
    })
    node.position.set(0.629, y, 0.786)
    return node
  })
  const sheet = display(floor, 0.632, 1.805, 0.799, 2.269, 1.646)
  let last = -1
  return (choice, t) => {
    const f = ease(Math.min(1, t * 1.45))
    wheel.rotation.z = -(pi * 1.54) * f
    drums.forEach((d) => (d.rotation.x = tau * 1.42 * f))
    const tick = choice * 56 + Math.round(55 * f)
    if (tick === last) return
    last = tick
    sheet((d, w, h) => paper(d, w, h, choice, f))
  }
}
