import { sash } from './quay'
import type { Group } from 'three'
import { type Parts, type Workshop, pi, ink, brass, light, shell } from '../workshop'
import { ease } from '../camera'
import { person } from '../base'
import { display, pot, type Act } from '../shop'
import { wharf, blue, jade, ice, coral, gold, cedar, bulbRow, crate, deep, salt } from './quay'

const axis: [number, number, number] = [pi / 2, 0, 0]
function bench(p: Parts) {
  wharf(p, 245)
  for (let i = -1; i <= 1; i++) sash(p.at(i * 1.471, 2.03, -1.519, pi, 0.832), 4, 2, i === 0)
  // Painted pegboard, a drawer bank and the job envelope.
  p.shade(-0.51, 0.1, -0.01, 4.6, 2.36)
  p.box(-0.557, 0.386, 0.089, 3.014, 0.544, 2.018, blue)
  for (let k = 0; k < 3; k++) {
    const x = -1.522 + 0.956 * k
    p.soft(x, 0.397, 1.139, 0.911, 0.456, 0.113, 0x317574)
    p.soft(x, 0.485, 1.206, 0.352, 0.047, 0.07, brass)
    p.box(x, 0.309, 1.2, 0.266, 0.106, 0.024, shell)
  }
  p.soft(-0.445, 0.72, 0.047, 3.532, 0.144, 2.494, cedar)
  p.box(-0.445, 0.818, 0.047, 3.563, 0.065, 2.495, 0xcd8a4b)
  p.box(-0.472, 0.854, 0.19, 3.032, 0.021, 1.812, deep)
  for (let k = 0; k < 14; k++) {
    p.box(-1.876 + k * 0.202, 0.866, 0.191, 0.01, 0.001, 1.71, 0x579284)
  }
  for (let k = 0; k < 9; k++) p.box(-0.472, 0.866, -0.619 + k * 0.201, 2.94, 0.001, 0.009, 0x579284)
  p.soft(0.014, 1.792, -1.273, 4.723, 3.254, 0.49, 0x263345)
  p.box(0.02, 1.905, -0.996, 4.415, 2.85, 0.09, 0x16535e)
  for (let i = 0; i < 9; i++) {
    for (let k = 0; k < 11; k++)
      p.box(-2.06 + i * 0.267, 0.602 + 0.246 * k, -0.938, 0.038, 0.038, 0.042, 0x122e36)
  }
  for (const s of [-1, 1]) {
    p.box(2.22 * s, 1.786, -0.943, 0.115, 3.278, 0.173, brass)
    p.box(2.139 * s, 1.832, -0.86, 0.053, 3.163, 0.047, cedar)
  }
  for (let i = 0; i < 5; i++) {
    const x = -1.81 + i * 0.341
    p.rod([x, 1.425, -0.851], [x, 2.331 - i * 0.162, -0.851], 0.038, brass)
    p.soft(x, 1.419, -0.847, 0.143, 0.512, 0.113, i % 2 ? coral : gold)
  }
  p.box(-1.277, 2.212, -0.834, 1.584, 0.062, 0.15, ink)
  p.box(0.014, 3.328, -1.271, 4.824, 0.216, 0.918, blue)
  p.soft(0.014, 3.461, -1.218, 4.923, 0.092, 1.036, jade)
  p.box(0.014, 3.347, -0.798, 4.78, 0.041, 0.07, brass)
  bulbRow(p.at(0, 3.264, -0.751), 4.544, 19)
  p.soft(0.978, 3.793, -1.123, 2.546, 0.608, 0.343, cedar)
  p.sign(0.978, 3.793, -0.938, 2.456, 0.53, '燈 具 工 坊', '#b84227', '#ffefd0')
  p.box(1.277, 2.125, -0.788, 1.725, 2.015, 0.221, brass)
  p.box(1.277, 2.125, -0.641, 1.573, 1.897, 0.083, salt)
  p.soft(1.277, 3.023, -0.56, 0.673, 0.202, 0.154, ink)
  p.soft(1.277, 3.027, -0.466, 0.53, 0.043, 0.038, brass)
  p.soft(0.148, 0.892, 0.824, 1.232, 0.024, 0.596, salt, 0.153)
  p.rod([-0.13, 0.927, 0.946], [0.492, 0.927, 0.751], 0.037, gold, 6)
  p.drum(0.283, 1.082, -0.246, 0.157, 0.403, coral, 1.136)
  for (let i = -1; i <= 1; i++)
    p.rod([0.283, 1.134, -0.25], [0.283 + 0.216 * i, 1.632 + i * 0.092, -0.191], 0.031, i % 2 ? gold : blue)
  crate(p.at(1.733, 0.101, -0.351, 0.14))
  pot(p.at(1.809, 0.53, -0.292, 0.02, 0.83), 44)
  person(p.at(1.945, 0.101, 0.866, -1.028, 1.226), 0xae4732, true)
  p.spill(-0.58, 0.882, 0.364, 2.526, 1.892, 0xffb84b)
}

function linkage(p: Parts) {
  p.drum(0, 0.214, 0, 0.732, 0.164, ink, 1, 32)
  p.drum(0, 0.316, 0, 0.719, 0.156, coral, 0.756, 32)
  p.drum(0, 0.393, 0, 0.481, 0.042, brass, 1, 32)
  p.drum(0, 0.53, 0, 0.175, 0.286, blue)
  const end: [number, number] = [0.526, 2.23]
  for (const s of [-1, 1]) {
    const z = s * 0.164
    for (const d of [-1, 1]) {
      p.rod([0.091 * d, 0.627, z], [-0.631 + 0.091 * d, 1.673, z], 0.052, d === 1 ? jade : brass)
      p.rod([-0.631, 1.674 + d * 0.094, z], [end[0], end[1] + d * 0.094, z], 0.058, d === 1 ? coral : blue)
    }
    for (const [x, y] of [[0, 0.627], [-0.631, 1.673], end]) {
      p.drum(x, y, z, 0.165, 0.096, coral, 1, 20, axis)
      p.drum(x, y, z * 1.17, 0.093, 0.132, blue, 1, 16, axis)
      p.drum(x, y, z * 1.32, 0.055, 0.147, brass, 1, 8, axis)
    }
  }
  p.rod([-0.124, 1.536, 0.169], [-0.345, 1.697, 0.169], 0.047, blue)
  p.rod([0.103, 0.685, 0.169], [-0.124, 1.536, 0.169], 0.037, ink)
  for (let k = 0; k < 13; k++) {
    p.drum(0.084 - 0.016 * k, 0.772 + 0.055 * k, 0.169, 0.071, 0.019, salt, 1, 8, [0, 0, 0.27])
  }
  p.rod([-0.6, 1.67, 0], [-0.2, 2.016, 0], 0.036, brass)
  p.rod([0.522, 2.216, 0], [0.602, 2.135, 0.084], 0.073, ink)
}
function reflector(p: Parts) {
  const head = p.at(0.724, 2.074, 0.208, [-0.56, 0, 0.605])
  head.drum(0, 0, 0, 0.219, 0.626, coral, 1, 20)
  head.drum(0, 0.284, 0, 0.184, 0.171, ink)
  head.drum(0, 0.195, 0, 0.234, 0.046, brass)
  head.drum(0, -0.351, 0, 0.528, 0.426, coral, 0.441, 24)
  head.drum(0, -0.563, 0, 0.549, 0.047, brass, 1, 24)
  head.drum(0, -0.601, 0, 0.498, 0.036, light, 1, 24)
  head.ball(0, -0.63, 0, 0.222, 0.21, 0.217, '#fffce9')
  head.glow(0, -0.76, 0.084, 2.415, 0xffa332, 1.178)
  for (const s of [-1, 1]) head.box(s * 0.217, 0.018, 0.122, 0.041, 0.114, 0.082, brass)
}

export function instructions(kit: Workshop, floor: Group): Act {
  kit.build(floor, bench, true)
  const x = -1.041,
    y = 0.872,
    z = 0.213
  const frame = kit.moving(floor, linkage)
  const shade = kit.moving(floor, reflector)
  const feet = kit.moving(floor, (p) => {
    for (let k = 0; k < 4; k++) {
      const center = p.around(k * pi * 0.5 + pi * 0.25, 0.577)
      center.drum(0, 0.084, 0, 0.107, 0.171, ink, 1, 12)
      center.drum(0, 0.155, 0, 0.108, 0.024, ice)
    }
  })
  const washers = [0, 1].map(() =>
    kit.moving(floor, (p) => {
      p.hoop(0, 0, 0, 0.12, 0.038, brass, [0, 0, 0], 24)
      p.hoop(0, 0, 0.022, 0.14, 0.012, ice, [0, 0, 0], 24)
    }),
  )
  const pin = kit.moving(floor, (p) => {
    p.drum(0, 0, 0, 0.054, 0.669, 0xb6cada, 1, 12, axis)
    p.drum(0, 0, 0.37, 0.112, 0.08, gold, 1, 6, axis)
  })
  feet.position.set(x, y, z)
  const card = display(floor, 1.277, 2.065, -0.586, 1.462, 1.621, 364)
  let last = -1
  return (choice, t) => {
    const a = ease(Math.min(t * 1.353, 1))
    const lift = choice === 0 ? 0.337 * a : 0,
      slide = choice === 1 ? a : 0,
      open = choice === 2 ? a : 0
    frame.position.set(x, y + lift, z)
    shade.position.set(x + 0.549 * open, y + lift + 0.197 * open, z + 0.189 * open)
    shade.rotation.z = 0.051 * open
    washers.forEach((washer, i) =>
      washer.position.set(x - 0.63, y + lift + 1.673, z + 0.287 + i * 0.064 + (0.279 + i * 0.266) * slide),
    )
    pin.position.set(x - 0.63, y + lift + 1.673, z + 1.231 * slide)
    if (choice === last) return
    last = choice
    card((d, w, h) => {
      d.fillStyle = '#fff2ce'
      d.fillRect(0, 0, w, h)
      d.fillStyle = '#1d4051'
      d.font = '800 45px Manrope,sans-serif'
      d.fillText('L–03   /   SOP', 15, 55)
      d.fillRect(14, 75, w - 26, 4)
      const rows = ['01    × 4', '02    × 2', '03    × 2']
      for (const [i, name] of rows.entries()) {
        const y = 88 + i * 101,
          active = choice === i
        d.fillStyle = active ? (i === 1 ? '#b94323' : '#096761') : '#e1ceab'
        d.fillRect(12, y, w - 24, 90)
        d.fillStyle = active ? '#fff8dc' : '#2d4152'
        d.font = '800 48px Manrope,sans-serif'
        d.fillText(name, 25, y + 61)
        const mark = i === 1 ? '?' : '✓'
        d.font = 'bold 57px Arial,sans-serif'
        d.fillText(mark, w - 72, y + 65)
      }
    })
  }
}
