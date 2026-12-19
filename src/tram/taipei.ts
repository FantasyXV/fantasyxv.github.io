import {
  type Parts,
  pi,
  tau,
  arc,
  brass,
  lamp,
  light,
  flame,
  ink,
  shell,
  seeded,
  sin,
  cos,
} from './workshop.ts'
import { person, bench } from './base.ts'

const turquoise = 0x4fa895
const patina = 0x316a68
const tile = 0x184760
const gold = '#ffc86d'
const sea = '#6bffee'
const jade = 0x1b7073
const bronze = 0xab6440
const night = 0x30384c

/** A tiny skyline built around eight flared sections of green glass. */
function tower(p: Parts) {
  p.shade(0, 0.058, 0, 4.79, 4.79)
  p.box(0, 0.278, 0, 2.878, 0.46, 2.936, night)
  p.box(0, 0.518, 0, 2.938, 0.077, 2.968, brass)
  p.box(0, 0.638, 0, 2.301, 0.194, 2.28, patina)
  const prism = (y: number, half: number, height: number, color: number, factor = 1) =>
    p.drum(0, y, 0, half * Math.SQRT2, height, color, factor, 4, pi / 4)
  prism(1.556, 0.926, 1.81, tile, 0.784)
  for (let i = 0; i < 9; i++) prism(0.761 + i * 0.188, 0.932 - 0.02 * i, 0.039, turquoise)
  for (let i = 0; i < 4; i++) {
    const side = p.at(0, 0, 0, (i * pi) / 2)
    for (const s of [-1, 1]) {
      side.rod([s * 0.926, 0.678, 0.927], [s * 0.714, 2.478, 0.723], 0.067, turquoise)
      side.rod([s * 0.402, 0.678, 0.952], [s * 0.301, 2.478, 0.734], 0.024, brass)
      side.box(s * 0.808, 0.48, 1.182, 0.366, 0.82, 0.066, jade)
      side.box(s * 0.808, 0.55, 1.223, 0.202, 0.503, 0.026, lamp)
    }
    side.drum(0, 2.052, 0.79, 0.271, 0.133, bronze, 1, 24, [pi / 2, 0, 0])
    side.drum(0, 2.052, 0.876, 0.217, 0.055, brass, 1, 24, [pi / 2, 0, 0])
    side.box(0, 2.052, 0.91, 0.131, 0.131, 0.021, patina)
    side.glow(0, 2.052, 0.925, 0.918, 0xff9940, 0.67)
  }
  // The bright seams are thin enough to catch the eye on the full dial.
  const rand = seeded(101)
  for (let story = 0; story < 8; story++) {
    const part = p.at(0, 2.46 + 0.535 * story, 0)
    part.drum(0, 0.25, 0, 0.733, 0.518, story % 2 ? 0x246977 : 0x25616e, 1.24, 4, pi / 4)
    part.box(0, 0.512, 0, 1.38, 0.054, 1.38, patina)
    part.box(0, 0.539, 0, 1.351, 0.017, 1.351, story === 7 ? gold : 0x68c3ae)
    for (let i = 0; i < 4; i++) {
      const facade = part.at(0, 0, 0, (i * pi) / 2)
      facade.rod([0.512, 0.019, 0.512], [0.695, 0.611, 0.695], 0.042, turquoise)
      facade.ball(0.69, 0.607, 0.69, 0.031, 0.045, 0.031, story % 2 ? light : sea, true)
      for (let b = 0; b < 3; b++) {
        const y = 0.09 + b * 0.149
        const width = 0.54 + b * 0.037
        facade.box(0, y, width + 0.014, 2 * width, 0.038, 0.028, 0x4a9b99)
        const col = Math.floor(rand() * 4)
        facade.box(
          (col - 1.5) * width * 0.45,
          y + 0.057,
          width + 0.022,
          0.148,
          0.046,
          0.023,
          rand() < 0.5 ? gold : sea,
        )
        if (rand() < 0.54)
          facade.box((1.5 - col) * width * 0.45, y + 0.057, width + 0.022, 0.149, 0.042, 0.023, 0x91ccc1)
      }
      for (const z of [-1, 0, 1]) facade.rod([0.26 * z, 0, 0.526], [0.326 * z, 0.482, 0.659], 0.013, 0x69bbb2)
      if (story % 2 === 1) facade.glow(0.69, 0.62, 0.69, 0.638, 0x68dfea, 0.61)
    }
  }
  const cap = p.at(0, 6.747, 0)
  cap.box(0, 0.036, 0, 1.142, 0.078, 1.142, brass)
  cap.drum(0, 0.213, 0, 0.655, 0.33, patina, 0.663, 4, pi / 4)
  cap.box(0, 0.41, 0, 0.68, 0.105, 0.68, sea)
  cap.box(0, 0.476, 0, 0.736, 0.051, 0.736, patina)
  cap.drum(0, 0.62, 0, 0.4, 0.328, 0x49988d, 0.775, 4, pi / 4)
  cap.box(0, 0.785, 0, 0.524, 0.041, 0.524, brass)
  cap.drum(0, 0.933, 0, 0.186, 0.321, patina, 0.587)
  cap.drum(0, 1.122, 0, 0.176, 0.078, light)
  cap.drum(0, 1.51, 0, 0.072, 0.845, brass, 0.234, 8)
  cap.ball(0, 1.967, 0, 0.049, 0.064, 0.049, '#ff562b')
  cap.glow(0, 1.967, 0, 0.968, 0xff4126, 2)
  cap.glow(0, 1.185, 0, 1.794, 0xff9845, 1.47)
}

// Water tanks, sun shades, varied balconies and occupied windows at miniature scale.
function apartment(b: Parts, n: number, wall: number, rand: () => number) {
  const h = 0.431 * n + 0.4
  b.shade(0, 0.013, 0, 2.03, 1.88)
  b.box(0, h / 2, 0, 1.014, h, 0.931, wall)
  b.box(0, h, 0, 1.096, 0.116, 1.034, shell)
  b.box(0, h + 0.065, 0, 1.016, 0.046, 0.966, 0x7e726d)
  b.box(-0.174, h + 0.192, -0.18, 0.462, 0.229, 0.462, wall)
  b.box(-0.174, h + 0.314, -0.18, 0.515, 0.05, 0.515, 0xaea18b)
  if (n > 4) {
    const tank = b.at(0.23, h + 0.085, 0.227)
    tank.drum(0, 0.178, 0, 0.158, 0.316, 0xadaca1)
    tank.drum(0, 0.357, 0, 0.171, 0.073, 0xb3c4c9, 0.321)
    tank.drum(0, 0.101, 0, 0.168, 0.036, 0x4c5058)
    tank.drum(0, 0.27, 0, 0.168, 0.036, 0x535b60)
  }
  for (let j = -1; j <= 2; j++) {
    const side = b.at(0, 0, 0, (j * pi) / 2)
    const depth = j % 2 === 0 ? 0.472 : 0.512
    const overhang = rand() < 0.56
    for (let k = j === 2 ? 1 : 0; k < n; k++) {
      const y = 0.621 + k * 0.431
      side.box(0, y, depth, 0.837, 0.27, 0.024, night)
      for (let col = -1; col < 2; col++) {
        const cyan = rand() < 0.22
        const c = rand() > 0.52 ? 0x526379 : cyan ? '#9fd9d5' : rand() > 0.39 ? '#ffca71' : '#ee8046'
        side.box(col * 0.27, y, depth + 0.019, 0.213, 0.199, 0.033, c)
        if (typeof c === 'string' && col === 0 && rand() < 0.6)
          side.glow(0, y, depth + 0.059, 0.728, cyan ? 0x78dbef : 0xff8431, 0.58)
      }
      if (overhang || k % 2 === 0) side.box(0, y - 0.16, depth + 0.033, 1.002, 0.047, 0.132, wall)
    }
    if (j === 0) {
      side.box(0, 0.237, 0.491, 0.881, 0.362, 0.038, ink)
      side.box(0, 0.382, 0.61, 1.132, 0.065, 0.371, rand() > 0.5 ? 0xa34330 : 0x2a6d62, [0.161, 0, 0])
    }
  }
}

export const blooms = [0xb33c55, 0xeb6476, 0xffae99, 0xf9908a, 0xe97076]
export const leaves = [0x154d47, 0x247060, 0x558154, 0x7e934b, 0x64804a]
export const autumn = [0x9e4825, 0xd26925, 0xffbf47, 0xe8882d, 0xd67524]
export function tree(p: Parts, colors: number[], height = 1.66, seed = 3) {
  const rand = seeded(seed)
  const trunk = 0x643b2c
  const bush = p.at(0, 0, 0, 0, height / 1.66)
  bush.shade(0, 0.009, 0, 1.888, 1.554)
  bush.drum(0, 0.47, 0, 0.1, 0.94, trunk, 0.582, 8)
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    const group = bush.at(0, 0, 0, a)
    group.rod([0, 0.64, 0], [0, 1.25, 0.48], 0.045, trunk)
    group.rod([0, 0.034, 0], [0, 0.022, 0.196], 0.04, trunk)
    const y = 1.283 + rand() * 0.232
    group.ball(0, y, 0.373, 0.46, 0.406, 0.437, colors[rand() > 0.7 ? 4 : 1], true)
    group.ball(-0.141, y + 0.162, 0.481, 0.332, 0.335, 0.356, colors[rand() > 0.48 ? 3 : 2], true)
    group.ball(0.131, y - 0.167, 0.444, 0.262, 0.297, 0.265, colors[rand() > 0.48 ? 0 : 1], true)
    group.ball(0.034, y + 0.293, 0.139, 0.388, 0.356, 0.407, colors[rand() > 0.64 ? 2 : 3], true)
    group.ball(0.294, y + 0.097, 0.686, 0.179, 0.156, 0.193, colors[3], true)
  }
  bush.ball(0, 1.924, 0, 0.433, 0.364, 0.467, colors[2], true)
}

function planter(p: Parts, k: number) {
  p.shade(0, 0.009, 0, 1.414, 1.52)
  p.drum(0, 0.132, 0, 0.534, 0.236, 0x9b5841, 1.052, 10)
  p.drum(0, 0.271, 0, 0.595, 0.061, 0xdeab70, 1, 10)
  p.drum(0, 0.307, 0, 0.515, 0.024, 0x513631, 1, 10)
  tree(p.at(0, 0.319, 0), [blooms, leaves, autumn, leaves, blooms][k], 1.46 + k * 0.074, k + 221)
}

export function taipei(p: Parts) {
  const rand = seeded(338)
  tower(p.at(0, 0, 0, 0.302))
  const concrete = [0xb87650, 0x956055, 0xe2a959, 0x49566e, 0xb57859, 0xd59d6d, 0x8d7267, 0x77827c]
  const blocks = [3, 5, 8, 4, 6, 5, 9, 6, 4, 6, 8, 4]
  blocks.forEach((n, i) => {
    const street = p.around((i * tau) / blocks.length + 0.056, 2.492 + rand() * 0.192, 0.064)
    apartment(street, n, concrete[i % concrete.length], rand)
  })
  for (let i = 0; i < 5; i++) {
    const side = p.at(0, 0, 0, (i + 0.5) * arc)
    // Green pockets between the radial streets.
    side.drum(0, 0.077, 5.956, 1.347, 0.091, 0x4c6c47, 1, 12)
    tree(side.at(0.124, 0.129, 5.372, i), i % 2 ? blooms : leaves, 2.162 + i * 0.084, i + 8)
    tree(side.at(-0.488, 0.129, 5.971, -i), i % 2 ? leaves : blooms, 1.759, i + 41)
    planter(side.at(0.617, 0.045, 6.803), i)
    for (let j = 0; j < 13; j++) {
      const x = rand() * 2.633 - 1.314
      const z = 6.54 + rand() * 0.533
      if (Math.abs(x - 0.617) > 0.471) {
        side.ball(x, 0.253, z, 0.298, 0.262, 0.229, leaves[Math.floor(rand() * 4)], true)
        side.ball(x + 0.071, 0.474, z, 0.088, 0.084, 0.083, j % 2 ? 0xfb905d : 0xffcc82, true)
      }
    }
    const crossing = side.at(-0.407, 0.113, 7.021)
    bench(crossing)
    const coat = [0x506fad, 0xefab3e, 0xd75b46, 0x448085, 0xbc6245][i]
    person(side.at(-1.452, 0.116, 7.199, i % 2 ? 1.232 : -1.72), coat, i % 2 === 1, 0.77)
  }
}
