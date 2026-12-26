import type { Group } from 'three'
import {
  type Parts,
  type Workshop,
  type Point,
  pi,
  tau,
  brass,
  shell,
  light,
  lamp,
  sin,
  cos,
} from '../workshop'
import { type Act } from '../shop'
import { blend, ease } from '../camera'
import { clearing, slate, cedar, vermilion } from './forest'
import { type Point as Location, maps, experiment, rounds } from '../../search/moves'

const turquoise = '#83ffdc'
const blue = 0x104c5a
const gold = 0xf0ad4d
const face: Point = [pi / 2, 0, 0]
const tilt = -0.83
const unit = 0.344
function survey(p: Parts) {
  clearing(p, 945)
  p.shade(0, 0.12, -0.034, 5.081, 3.641)
  const sundial = p.at(0, 0, -0.933)
  sundial.drum(0, 1.181, 0, 0.786, 2.17, blue, 0.874, 16)
  sundial.drum(0, 2.146, 0, 0.816, 0.233, brass, 0.78, 20)
  sundial.drum(0, 2.209, 0, 0.619, 0.211, slate, 1, 20)
  sundial.drum(0, 2.611, 0, 0.126, 0.772, brass, 1, 12)
  for (const s of [-1, 1]) {
    const brace = sundial.at(s * 1.758, 0, 0.022)
    brace.drum(0, 1.324, 0, 0.216, 2.382, cedar, 0.762, 12)
    for (const y of [1.611, 2.346, 2.434]) brace.drum(0, y, 0, 0.221, 0.054, gold, 1, 12)
    brace.ball(0, 2.572, 0, 0.13, 0.144, 0.124, light)
    brace.glow(0, 2.582, 0.134, 1.367, 0xff9427, 1.598)
    for (let k = 0; k < 4; k++) {
      brace.rod(
        [s * 0.008, 2.214 - 0.194 * k, 0],
        [-s * 0.917, 2.487 - 0.194 * k, 0],
        0.029,
        k % 2 ? gold : brass,
      )
    }
  }
  sundial.ball(0, 3.189, 0, 0.393, 0.393, 0.393, '#ffdb67')
  sundial.glow(0, 3.189, 0.466, 2.646, 0xff7920, 1.072)
  sundial.hoop(0, 3.189, 0, 1.117, 0.058, gold, [0.17, 0, 0.307], 72)
  sundial.hoop(0, 3.189, 0, 1.057, 0.027, blue, [0.17, 0, 0.307], 72)
  sundial.hoop(0, 3.189, 0, 1.015, 0.028, brass, [0, -1.314, 0])
  const rim = sundial.at(0, 3.189, 0, [0.17, 0, 0.307])
  for (let j = 0; j < 36; j++) {
    const a = (j * tau) / 36
    rim.box(1.156 * sin(a), 1.156 * cos(a), 0, 0.027, j % 3 ? 0.103 : 0.192, 0.036, j % 3 ? brass : lamp, [
      0,
      0,
      -a,
    ])
  }
  const dial = p.at(0, 1.298, 0.263, [tilt, 0, 0])
  dial.soft(0, 0, -0.179, 4.67, 2.568, 0.379, cedar)
  dial.soft(0, 0, -0.072, 4.572, 2.496, 0.176, brass)
  dial.soft(0, 0, 0.006, 4.427, 2.327, 0.083, 0x217875)
  dial.box(0, 0, 0.044, 4.252, 2.181, 0.033, 0x143b49)
  for (let i = -6; i <= 6; i++) {
    dial.box(i * unit, 0, 0.066, 0.018, 2.079, 0.014, i === 0 ? brass : blue)
    for (let j = -3; j <= 3; j++)
      dial.box(i * unit, j * unit, 0.078, 0.039, 0.039, 0.014, j === 0 ? lamp : 0x328783)
  }
  for (let j = -3; j <= 3; j++) dial.box(0, j * unit, 0.067, 4.134, 0.018, 0.016, j ? blue : brass)
  for (let k = 0; k < 65; k++)
    for (const s of [-1, 1])
      dial.box(
        (k - 32) * 0.065,
        1.134 * s,
        0.074,
        0.014,
        k % 4 ? 0.04 : 0.078,
        0.028,
        k % 4 ? 0x446567 : lamp,
      )
  for (const s of [-1, 1]) {
    dial.drum(s * 2.162, 0, 0.097, 0.055, 0.109, gold, 1, 8, face)
    p.box(s * 1.944, 0.458, 0.095, 0.189, 0.747, 1.582, slate)
    p.box(s * 1.944, 0.183, 0.091, 0.261, 0.17, 1.708, brass)
    p.box(s * 1.952, 0.994, -0.595, 0.143, 1.216, 0.256, cedar)
    p.box(s * 1.792, 0.369, 1.029, 0.731, 0.066, 0.633, brass)
  }
  p.box(0, 0.316, 1.014, 3.741, 0.373, 0.367, slate)
  p.soft(0, 0.398, 1.293, 1.998, 0.629, 0.227, cedar)
  p.sign(0, 0.398, 1.412, 1.874, 0.527, '測 量 所', '#213858', '#ffde85')
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1])
      p.drum(s * (1.161 + i * 0.176), 0.313, 1.204, 0.047, 0.06, i === 2 ? turquoise : lamp, 1, 10, face)
  p.spill(-0.102, 0.121, 1.354, 3.626, 0.687, 0xff8a38)
}

export function measure(kit: Workshop, floor: Group): Act {
  kit.build(floor, survey, true)
  const orbits = [
    [-0.496, 0.857, 0x40b8b8],
    [0.564, 1.292, vermilion],
    [0.241, 1.531, 0x766993],
  ].map(([tilt, r, tint], i) => {
    const orbit = kit.moving(floor, (p) =>
      p.hoop(0, 0, 0, r, 0.022, i === 1 ? gold : brass, [pi / 2, 0, 0], 64),
    )
    orbit.rotation.set(0.216, 0.113, tilt)
    orbit.position.set(0, 3.189, -0.933)
    const satellite = kit.moving(orbit, (p) => {
      p.ball(0, 0, 0, 0.137, 0.137, 0.137, tint)
      p.ball(0.022, 0.061, 0.108, 0.038, 0.038, 0.038, light)
      if (i === 1) p.hoop(0, 0, 0, 0.226, 0.022, gold, [1.186, 0, -0.264], 20)
      p.glow(0.052, 0.045, 0.142, 0.627, 0xffab5b, 0.783)
    })
    return (a: number) => {
      satellite.position.set(r * cos(a), 0, r * sin(a))
    }
  })
  const board = kit.moving(floor, () => {})
  board.position.set(0, 1.298, 0.263)
  board.rotation.x = tilt
  const rings = kit.moving(board, (p) => {
    for (let j = 0; j < 5; j++) {
      const r = 0.928 - 0.17 * j
      const h = 0.083 + 0.05 * j
      p.drum(0, 0, h, r, 0.053, [blue, 0x167775, 0x2f9480, 0x8db259, 0xe6ac39][j], 0.997, 24, face)
      p.hoop(0, 0, h + 0.028, r, 0.015, j % 2 ? lamp : 0x5fcbb1, [0, 0, 0], 24)
    }
    p.drum(0, 0, 0.354, 0.113, 0.126, brass, 0.936, 12, face)
    p.drum(0, 0, 0.543, 0.027, 0.273, shell, 1, 9, face)
    p.box(0.133, 0.003, 0.657, 0.233, 0.037, 0.133, vermilion)
    p.ball(0, 0, 0.735, 0.036, 0.036, 0.036, light)
    p.glow(0.03, 0.02, 0.774, 0.693, 0xff9239)
  })
  // The stop offers the three physical flag locations. Rescaling units is
  // available in the project, where the charts can convert the paths back.
  const targets = maps.filter(({ scale }) => scale === 1)
  const traces = targets.map((map) => experiment('relative', map))
  const scouts = traces[0][0].points.map(() =>
    kit.moving(board, (p) => {
      p.ball(0, 0, 0, 0.061, 0.061, 0.063, turquoise)
      p.glow(0, 0, 0.03, 0.484, 0x35ffdc, 0.945)
      p.drum(0, 0, -0.079, 0.016, 0.112, brass, 1, 6, face)
    }),
  )
  function relief(at: Location, goal: Location) {
    const d = unit * Math.hypot(at[0] - goal[0], at[1] - goal[1])
    return d > 0.928 ? 0 : Math.min(0.25, 0.05 * Math.ceil((0.929 - d) / 0.17))
  }
  return (choice, t) => {
    const goal = targets[choice].goal
    rings.position.x = goal[0] * unit
    const pos = rounds * t * t * t
    const k = Math.min(rounds - 1, Math.floor(pos))
    const f = ease(pos - k)
    const path = traces[choice]
    scouts.forEach((pin, i) => {
      const a = path[k].points[i],
        b = path[k + 1].points[i]
      const now: Location = [blend(a[0], b[0], f), blend(a[1], b[1], f)]
      pin.position.set(now[0] * unit, now[1] * unit, 0.219 + relief(now, goal))
    })
    orbits.forEach((move, j) => move(j * 2.364 + t * tau * (j + 1) * 0.371))
  }
}
