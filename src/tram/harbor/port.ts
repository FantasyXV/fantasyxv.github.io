import * as T from 'three'
import {
  type Parts,
  type Workshop,
  pi,
  tau,
  arc,
  ink,
  brass,
  shell,
  light,
  flame,
  lamp,
  seeded,
  sin,
  cos,
} from '../workshop'
import { person, bench } from '../base'
import { pot } from '../shop'

const salt = 0xfff0d4
const red = 0xdb472c
const navy = 0x142e46
const mint = 0x4cb9a8
const enamel = 0x175a69
const sun = 0xffbb34
const rope = 0xb37d49
const wake = '#78eeec'
const sky = '#9edae4'

// The lantern room sits on the last landing of a tapered masonry tower.
function lightHouse(p: Parts) {
  const rand = seeded(377)
  p.drum(0, 0.56, 0, 1.9, 1.035, 0x526077, 0.802, 9)
  for (let i = 0; i < 27; i++) {
    const b = p.around(i * 2.421, 1.55 + rand() * 0.45, 0.071)
    b.ball(
      0,
      0.168,
      0,
      0.416 + rand() * 0.422,
      0.27 + rand() * 0.773,
      0.369 + rand() * 0.474,
      [0x466778, 0x455366, 0x676172, 0x506877][i % 4],
      true,
    )
    b.ball(0.03, 0.08, 0.488, 0.35, 0.105, 0.292, 0x88d2cb, true)
    if (i % 3 === 0) b.ball(-0.04, 0.68, -0.196, 0.389, 0.44, 0.484, i % 2 ? 0x447151 : 0x577f50, true)
  }
  p.drum(0, 1.055, 0, 1.548, 0.151, 0x8c796a, 1, 24)
  p.drum(0, 1.14, 0, 1.476, 0.068, shell, 1, 24)
  p.drum(0, 1.211, 0, 1.206, 0.104, navy, 1, 24)
  for (let i = 0; i < 6; i++) {
    const r = 1.095 - i * 0.068
    const level = 1.25 + 0.733 * i
    p.drum(0, level + 0.366, 0, r, 0.737, i % 2 ? red : salt, (r - 0.068) / r, 32)
    for (let side = 0; side < 3; side++) {
      const a = p.around((side * tau) / 3 + 0.69 * i - 0.79, r - 0.027, level + 0.34)
      a.soft(0, 0, 0, 0.284, 0.372, 0.082, navy)
      a.soft(0, 0.01, 0.048, 0.166, 0.249, 0.022, (i + side) % 2 === 0 ? lamp : 0x43849a)
      a.box(0, 0.143, 0.049, 0.26, 0.046, 0.076, salt)
      a.box(0, -0.169, 0.044, 0.331, 0.048, 0.14, navy)
    }
  }
  p.drum(0, 5.647, 0, 0.699, 0.244, salt, 1.361, 32)
  for (const [y, r, h, col] of [
    [5.78, 1.075, 0.131, navy],
    [5.88, 1.102, 0.071, brass],
    [6.055, 0.727, 0.348, red],
    [6.259, 0.777, 0.096, navy],
    [6.847, 0.766, 0.085, navy],
    [6.97, 0.858, 0.16, red],
  ] as const) {
    p.drum(0, y, 0, r, h, col, 1, 32)
  }
  for (let i = 0; i < 20; i++) {
    const rail = p.around((i * tau) / 20, 1.028)
    rail.box(0, 6.073, 0, 0.032, 0.349, 0.033, navy)
    if (i % 2 === 0) {
      rail.box(0, 6.57, -0.325, 0.065, 0.607, 0.073, navy)
      rail.rod([-0.028, 5.732, -0.067], [0, 5.31, -0.372], 0.039, navy)
    }
  }
  p.hoop(0, 6.236, 0, 1.027, 0.036, navy)
  p.hoop(0, 6.083, 0, 1.027, 0.013, 0xa76943)
  p.drum(0, 6.559, 0, 0.64, 0.561, light, 1, 24)
  p.drum(0, 6.557, 0, 0.687, 0.105, '#ffffff', 1, 24)
  for (let i = 0; i < 6; i++) {
    p.around((i * pi) / 3, 0.694, 6.561).glow(0, 0, 0, 3.66, 0xffad37, 1.29)
  }
  p.drum(0, 7.236, 0, 0.832, 0.484, 0xb33928, 0.214, 24)
  p.drum(0, 7.484, 0, 0.173, 0.13, navy)
  p.drum(0, 7.87, 0, 0.023, 0.744, brass)
  p.ball(0, 8.236, 0, 0.062, 0.066, 0.062, flame)
  p.glow(0, 8.258, 0, 1.052, 0xff5c28, 1.79)
  const door = p.around(-0.664, 1.047, 1.183)
  door.soft(0, 0.357, 0, 0.512, 0.708, 0.142, navy)
  door.drum(0, 0.71, 0, 0.257, 0.104, navy, 1, 16, [pi / 2, 0, 0])
  door.soft(0, 0.324, 0.071, 0.369, 0.649, 0.084, 0x983922)
  door.drum(0, 0.705, 0.055, 0.134, 0.05, lamp, 1, 16, [pi / 2, 0, 0])
  door.box(0, 0.484, 0.114, 0.257, 0.159, 0.017, lamp)
  door.spill(0, 0.007, 0.317, 0.748, 0.374)
}

function crane(p: Parts) {
  p.soft(0, 0.021, 0, 1.276, 0.076, 1.421, navy)
  for (const s of [-1, 1]) {
    for (const a of [-1, 1]) p.rod([s * 0.414, 0.02, a * 0.541], [s * 0.237, 1.612, a * 0.239], 0.071, sun)
    p.rod([-0.413, 0.157, s * 0.523], [0.242, 1.543, s * 0.278], 0.028, brass)
    p.rod([0.413, 0.157, s * 0.523], [-0.242, 1.543, s * 0.278], 0.028, brass)
  }
  p.drum(0, 1.626, 0, 0.48, 0.134, ink)
  p.soft(0, 1.759, 0, 0.869, 0.215, 0.937, sun)
  p.soft(-0.279, 2.132, 0.065, 0.457, 0.718, 0.675, red)
  p.soft(-0.279, 2.219, 0.094, 0.491, 0.353, 0.697, navy)
  p.soft(-0.286, 2.231, 0.108, 0.491, 0.263, 0.707, sky)
  p.box(0, 1.942, -0.811, 0.701, 0.423, 0.596, navy)
  for (const s of [-1, 1]) {
    const edge = p.at(s * 0.176, 0, 0)
    edge.rod([0, 1.836, -0.472], [0, 3.862, 1.882], 0.092, sun)
    edge.rod([0, 1.807, 0.178], [0, 3.862, 1.882], 0.054, sun)
    edge.rod([0, 1.921, -0.776], [0, 3.439, -0.108], 0.034, navy)
    edge.rod([0, 3.439, -0.108], [0, 3.93, 1.948], 0.024, ink)
    edge.rod([0, 2.186, -0.363], [0, 3.439, -0.108], 0.046, sun)
  }
  for (let j = 0; j < 11; j++) {
    const a = (j + 0.14) / 11,
      b = (j + 1.1) / 11,
      x = j % 2 ? 0.16 : -0.16
    p.rod(
      [x, 1.836 + a * 2.026, -0.472 + a * 2.354],
      [-x, 1.836 + b * 2.026, -0.472 + b * 2.354],
      0.025,
      brass,
    )
  }
  p.drum(0, 3.862, 1.882, 0.163, 0.501, navy, 1, 10, [0, 0, pi / 2])
  p.box(0, 3.985, 1.89, 0.17, 0.089, 0.151, flame)
  p.glow(0, 4.024, 1.89, 0.843, 0xff5226)
  p.rod([0, 3.829, 1.868], [0, 3.076, 1.868], 0.013, ink)
  for (const s of [-1, 1]) p.rod([0, 3.076, 1.868], [s * 0.429, 2.703, 1.868], 0.013, ink)
  container(p.at(0, 2.489, 1.868), red)
}

function container(p: Parts, tint: number) {
  p.box(0, 0, 0, 1.094, 0.466, 0.482, tint)
  for (const s of [-1, 1]) {
    for (let i = -4; i <= 4; i++) p.box(i * 0.113, 0, s * 0.244, 0.047, 0.412, 0.018, tint)
    p.box(s * 0.55, 0, 0, 0.018, 0.411, 0.427, navy)
    for (let j = -1; j <= 1; j += 2) p.box(s * 0.566, 0, 0.097 * j, 0.018, 0.382, 0.181, tint)
  }
  p.box(0.289, 0.074, 0.257, 0.25, 0.099, 0.024, salt)
}
function dock(p: Parts, n: number) {
  const rand = seeded(34 + n)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const b = p.at(s * 1.026, 0, 0.042 + i * 0.416)
      b.drum(0, 0.244, 0, 0.079, 0.512, 0x734331, 1, 8)
      b.drum(0, 0.441, 0, 0.082, 0.054, rope, 1, 8)
    }
    p.box(s * 0.71, 0.147, 0.648, 0.148, 0.193, 1.68, 0x683f32)
  }
  for (let i = 0; i < 10; i++)
    p.box(0, 0.267, i * 0.17 - 0.102, 2.18, 0.097, 0.157, rand() > 0.5 ? 0xa9653b : 0xb77645)
  if (n === 1 || n === 3) crane(p.at(0, 0.321, 0.515, n === 3 ? -0.467 : 0.571, 1.049))
  else {
    const cargo = p.at(-0.403, 0.557, 0.283, -0.013)
    container(cargo, n === 2 ? red : mint)
    if (n !== 4) container(cargo.at(0, 0.475, 0), n === 0 ? salt : sun)
    bench(p.at(0.391, 0.321, 1.006))
    person(p.at(0.29, 0.325, 1.29, 2.6), n === 4 ? 0xea6b32 : enamel, true)
    pot(p.at(0.807, 0.322, 0.404, 0.21, 0.563), n + 81)
  }
}

function tug(p: Parts, tint: number) {
  // The bow points in the local +X direction.
  p.shade(0, 0.054, 0, 2.492, 0.934)
  p.soft(0, 0.206, 0, 1.764, 0.377, 0.734, tint)
  p.soft(0.109, 0.385, 0, 1.903, 0.108, 0.809, ink)
  p.soft(0.109, 0.445, 0, 1.878, 0.068, 0.783, salt)
  for (const s of [-1, 1]) {
    p.box(0.094, 0.257, s * 0.37, 1.554, 0.057, 0.006, salt)
    for (let i = 0; i < 3; i++)
      p.drum((i - 1) * 0.489, 0.328, s * 0.411, 0.129, 0.064, navy, 1, 12, [pi / 2, 0, 0])
    p.spill(-0.226, 0.038, 0.512 * s, 1.363, 0.118, 0xc2e7d2)
  }
  p.soft(0.189, 0.652, 0, 0.614, 0.403, 0.622, salt)
  p.box(0.224, 0.889, 0, 0.709, 0.228, 0.65, navy)
  p.box(0.224, 0.889, 0, 0.717, 0.149, 0.657, sky)
  for (let i = -1; i <= 1; i++) p.box(0.229 + 0.284 * i, 0.883, 0, 0.026, 0.196, 0.667, enamel)
  p.soft(0.236, 1.032, 0, 0.835, 0.094, 0.751, tint)
  p.drum(-0.336, 0.894, 0, 0.15, 0.811, ink)
  p.drum(-0.336, 1.104, 0, 0.154, 0.172, red)
  p.drum(-0.336, 1.282, 0, 0.174, 0.075, navy)
  p.rod([0.19, 0.94, 0], [0.19, 1.519, 0], 0.022, navy)
  p.box(0.192, 1.389, 0, 0.061, 0.048, 0.521, navy)
  p.ball(0.193, 1.534, 0, 0.042, 0.054, 0.048, light)
  p.glow(0.193, 1.541, 0, 0.768, 0xff9825)
  p.hoop(0.65, 0.597, 0, 0.155, 0.04, red, [0, pi / 2, 0], 16)
}
function coast(p: Parts) {
  const r = seeded(65)
  p.drum(0, 0.046, 0, 7.318, 0.012, 0x15788c, 1, 150)
  for (let i = 0; i < 435; i++) {
    const w = p.around(i * 2.276, 2.366 + 4.814 * r())
    w.box(
      0,
      0.06,
      0,
      0.093 + r() * 0.387,
      0.003,
      0.013 + r() * 0.036,
      r() > 0.968 ? wake : r() > 0.58 ? 0x4cb4ac : 0x106179,
    )
  }
  for (let i = 0; i < 5; i++) {
    const pier = p.around((i + 0.5) * arc, 5.698)
    dock(pier, i)
    for (const s of [-1, 1]) {
      const bollard = p.around((i + 0.5) * arc + s * 0.189, 6.83)
      bollard.drum(0, 0.209, 0, 0.156, 0.419, shell, 0.745, 8)
      bollard.drum(0, 0.422, 0, 0.137, 0.165, i % 2 ? red : enamel, 0.67, 8)
      bollard.drum(0, 0.562, 0, 0.082, 0.16, lamp)
      bollard.glow(0, 0.561, 0, 0.915, 0xffc15d)
      bollard.spill(0, 0.067, -0.116, 0.51, 0.886)
      for (const n of [0, 1, 2]) {
        const float = p.around((i + 0.5) * arc + s * (0.151 + n * 0.013), 4.49 - 0.338 * n)
        float.ball(0, 0.067, 0, 0.234, 0.224, 0.234, n === 0 ? 0x435160 : 0x669697, true)
      }
    }
  }
  lightHouse(p)
}

export function port(kit: Workshop, scene: T.Scene) {
  kit.build(scene, coast, true)
  const beacon = new T.Group()
  beacon.position.y = 6.573
  scene.add(beacon)
  // The lantern sweeps the water. Fade the beam at both edges and at its far end.
  const lightCone = new T.CylinderGeometry(0.186, 1.265, 7.713, 32, 1, true)
    .translate(0, -4.2, 0)
    .rotateX(-pi / 2)
  const glass = new T.ShaderMaterial({
    vertexShader: `varying vec2 beam;
      void main(){beam=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 beam;
      void main(){float a=beam.y;gl_FragColor=vec4(1.,.766,.324,.271*a*a);}`,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
  })
  const sweep = new T.Mesh(lightCone, glass)
  sweep.rotation.x = 0.133
  beacon.add(sweep)
  const boats = Array.from({ length: 5 }, (_, i) =>
    kit.moving(scene, (p) => tug(p.at(0, 0, 0, -pi * 0.5, 0.877), [red, mint, red, 0x364758, sun][i])),
  )
  const gulls = kit.moving(scene, (p) => {
    for (let i = 0; i < 6; i++) {
      const gull = p
        .around(0.338 * i - 0.671, 3.515 + i * 0.21, 5.276 + 0.58 * sin(i * 4.1))
        .at(0, 0, 0, [0, 0, 0.22 * cos(i)])
      gull.ball(0, 0.019, 0, 0.136, 0.043, 0.048, salt)
      gull.ball(0.094, 0.063, 0, 0.049, 0.049, 0.051, salt)
      gull.box(0.149, 0.063, 0, 0.069, 0.023, 0.018, sun)
      for (const s of [-1, 1]) {
        gull.box(-0.02, 0.063, s * 0.134, 0.1, 0.036, 0.278, salt, [-s * 0.342, 0, 0])
        gull.box(-0.047, 0.088, s * 0.292, 0.062, 0.027, 0.119, salt, [s * 0.338, 0, 0])
        gull.box(-0.068, 0.035, s * 0.376, 0.04, 0.026, 0.082, ink, [s * 0.64, 0, 0])
      }
    }
  })
  return (angle: number) => {
    beacon.rotation.y = -angle * 3 - 1.535
    gulls.rotation.y = angle - 0.298
    boats.forEach((boat, i) => {
      const q = (i + 0.5) * arc + 0.044 * sin(2 * angle + i)
      const radius = 4.692 + 0.344 * sin(3 * angle + 3.81 * i)
      boat.rotation.set(0.053 * sin(11 * angle + i), q + i * 0.041, 0.053 * sin(7 * angle - i), 'YXZ')
      boat.position.set(sin(q) * radius, 0.048 + 0.035 * cos(angle * 13 + i), cos(q) * radius)
    })
  }
}
