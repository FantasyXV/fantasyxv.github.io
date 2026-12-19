import { sash } from './quay'
import type { Group } from 'three'
import { type Workshop, type Parts, pi, tau, ink, brass, shell, light, lamp, sin, cos } from '../workshop'
import { display, type Act } from '../shop'
import { person } from '../base'
import { wharf, blue, gold, plum, deep, coral, bulbRow, jade } from './quay'
import { filmStock } from '../../cinema/paint'

const face: [number, number, number] = [pi / 2, 0, 0]
function projector(p: Parts) {
  p.shade(0, 0.091, 0, 1.43, 0.794)
  for (const a of [-0.489, 0, 0.453]) {
    p.rod([0, 0.828, 0], [a, 0.123, a === 0 ? -0.413 : 0.153], 0.044, brass)
    p.ball(a, 0.135, a === 0 ? -0.413 : 0.153, 0.071, 0.062, 0.058, ink)
  }
  p.soft(0, 1.125, 0, 0.935, 0.731, 0.529, ink)
  p.soft(0, 1.134, 0.215, 0.947, 0.676, 0.211, blue)
  p.box(0, 1.065, 0.32, 0.741, 0.345, 0.035, brass)
  for (let k = -4; k <= 4; k++) p.box(k * 0.076, 1.064, 0.351, 0.041, 0.262, 0.042, ink)
  p.rod([0.066, 1.441, 0], [0.324, 1.806, 0], 0.039, brass)
  p.rod([-0.122, 1.441, 0], [-0.376, 1.806, 0], 0.039, brass)
  const end = p.at(0.413, 1.235, 0, [0, 0, -pi / 2 + 0.434])
  end.drum(0, 0.167, 0, 0.176, 0.349, brass)
  end.drum(0, 0.373, 0, 0.177, 0.256, blue, 1.346)
  end.drum(0, 0.534, 0, 0.243, 0.076, brass)
  end.drum(0, 0.584, 0, 0.203, 0.029, light)
  end.glow(0, 0.643, 0, 1.34, 0xffba49, 1.24)
}
function reel(p: Parts) {
  p.drum(0, 0, 0, 0.361, 0.218, ink, 1, 24, face)
  p.drum(0, 0, 0.113, 0.363, 0.041, brass, 1, 24, face)
  p.drum(0, 0, 0.15, 0.067, 0.089, blue, 1, 12, face)
  for (let k = 0; k < 6; k++)
    p.drum(sin((tau * k) / 6) * 0.236, cos((tau * k) / 6) * 0.236, 0.142, 0.082, 0.026, ink, 1, 12, face)
}
function theater(p: Parts) {
  wharf(p, 888)
  for (const s of [-1, 1]) {
    const side = p.at(0.366 + s * 2.086, 1.91, -0.908, (s * pi) / 2)
    sash(side.at(0, 0.491, 0, 0, 0.786), 3, 2)
    side.box(0, 0, 0.153, 1.366, 0.075, 0.292, brass)
    side.sign(0, -0.632, 0.038, 1.114, 0.665, 'K T', '#103a46', '#ffde91')
  }
  p.shade(0.232, 0.102, -0.091, 5.589, 2.798)
  p.box(0.366, 1.828, -0.783, 4.146, 3.502, 1.444, plum)
  p.box(0.366, 2.087, -0.432, 3.861, 2.518, 1.025, 0x291a33)
  p.soft(0.349, 2.048, 0.064, 3.714, 2.224, 0.173, gold)
  p.soft(0.349, 2.048, 0.169, 3.649, 2.163, 0.114, ink)
  for (const s of [-1, 1]) {
    const outer = p.at(0.351 + s * 1.992, 0, 0.026)
    outer.box(0, 1.932, 0.07, 0.243, 3.726, 0.55, coral)
    outer.box(0.049 * s, 1.931, 0.343, 0.123, 3.481, 0.064, brass)
    outer.box(0.048 * s, 2.096, 0.389, 0.041, 2.949, 0.031, lamp)
    for (let k = 1; k < 4; k++) outer.box(0, 0.528 + k * 0.105, 0.183, 0.388, 0.062, 0.675, shell)
    for (let k = 0; k < 5; k++) outer.glow(0.047 * s, 1.169 + 0.507 * k, 0.391, 0.632, 0xff6934, 0.516)
    outer.drum(0, 3.923, 0.134, 0.155, 0.422, ink, 1.354, 8)
    outer.ball(0, 4.25, 0.134, 0.163, 0.171, 0.163, light)
    outer.glow(0, 4.25, 0.143, 1.232, 0xff9234)
    p.box(0.353 + s * 0.943, 0.531, 0.057, 1.617, 0.684, 0.291, 0x8c2629)
    p.box(0.353 + s * 0.943, 0.812, 0.245, 1.543, 0.042, 0.237, gold)
  }
  p.soft(0.344, 3.371, -0.597, 4.242, 0.358, 2.023, deep)
  p.soft(0.344, 3.355, 0.44, 4.117, 0.341, 0.164, brass)
  bulbRow(p.at(0.343, 3.281, 0.556), 3.891, 24)
  bulbRow(p.at(0.343, 3.438, 0.556), 3.891, 24)
  p.soft(0.331, 3.884, -0.322, 3.186, 0.701, 0.509, 0x8d3423)
  p.sign(0.331, 3.888, -0.052, 3.107, 0.591, '光 影 戲 院', '#c94026', '#fff1bd')
  p.box(0.347, 4.26, -0.31, 2.82, 0.12, 0.459, deep)
  p.box(0.347, 4.36, -0.31, 2.369, 0.074, 0.325, brass)
  p.soft(-1.971, 2.689, -0.416, 0.689, 2.081, 0.449, jade)
  p.sign(-1.972, 2.711, -0.179, 0.604, 1.971, '映畫', '#054c5b', '#ffedaa', true)
  projector(p.at(-1.915, 0.047, 0.691, -0.287, 1.05))
  // Folding chairs face the screen, with a narrow aisle on the right.
  for (const [row, count] of [
    [0, 6],
    [1, 5],
  ]) {
    for (let k = 0; k < count; k++) {
      const seat = p.at((k - (count - 1) / 2) * 0.439 + 0.191, 0.129, 1.264 - row * 0.558)
      seat.box(0, 0.145, 0, 0.31, 0.293, 0.061, ink)
      seat.soft(0, 0.219, -0.041, 0.408, 0.084, 0.331, 0xbd3a26)
      seat.soft(0, 0.324, 0.141, 0.407, 0.352, 0.108, row === 0 ? 0xa12c24 : 0xce3f2b, [0.116, 0, 0])
      seat.box(0, 0.341, 0.206, 0.156, 0.048, 0.018, brass)
      if ((row + k) % 3 === 0) person(seat.at(0, 0.082, -0.111, pi, 0.862), k % 2 ? blue : jade, true)
    }
  }
  const popcorn = p.at(2.113, 0.107, 0.887, 0.02)
  popcorn.box(0, 0.183, 0, 0.482, 0.368, 0.434, coral)
  popcorn.box(0, 0.509, 0, 0.51, 0.297, 0.448, ink)
  for (let i = 0; i < 14; i++)
    popcorn.ball(
      0.156 * sin(i * 6.7),
      0.497 + 0.114 * cos(i * 0.83),
      0.204,
      0.082,
      0.078,
      0.07,
      i % 2 ? shell : gold,
      true,
    )
  popcorn.soft(0, 0.684, 0, 0.605, 0.089, 0.561, coral)
  popcorn.box(0, 0.725, 0, 0.512, 0.041, 0.484, brass)
  popcorn.spill(-0.12, 0.006, 0.123, 0.813, 0.848)
  p.spill(0.167, 0.109, 0.687, 3.582, 1.283, 0xff801c)
}
export function studio(kit: Workshop, floor: Group): Act {
  kit.build(floor, theater, true)
  const reels = [-1, 1].map((s) => {
    const wheel = kit.moving(floor, reel)
    wheel.rotation.y = -0.287
    wheel.position.set(-1.915 + 0.39 * s, 1.939, 0.691 + 0.115 * s)
    return wheel
  })
  const expose = filmStock(608)
  const screen = display(floor, 0.352, 2.064, 0.24, 3.526, 1.983, 608)
  let last = -1
  return (choice, t) => {
    reels[0].rotation.z = -t * tau * 1.426
    reels[1].rotation.z = -t * tau * 1.936
    const frame = Math.round(t * 76)
    if (last === frame + choice * 77) return
    last = frame + choice * 77
    screen((d, w, h) => expose(d, choice, 0.055 + 0.623 * t, w, h))
  }
}
