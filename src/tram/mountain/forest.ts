import {
  type Parts,
  type Workshop,
  type Point,
  pi,
  tau,
  arc,
  brass,
  lamp,
  light,
  ink,
  flame,
  seeded,
  sin,
  cos,
} from '../workshop'
import type { Scene } from 'three'
import { person, bench } from '../base'
import { tree, autumn, blooms } from '../taipei'
import { lantern } from '../shop'
export const cedar = 0x75442e
export const jade = 0x267365
export const slate = 0x1f3850
export const spring = 0x67e6cc
export const copper = 0xba622f
export const vermilion = 0xba3a2b
export const fog = 0x779382
export const gold = 0xffb53e
const sky = '#8cf4f5'
const ivory = 0xf1dec4
const leaves = [0x134941, 0x175b4a, 0x227055, 0x499267, 0x64934c]
const rock = [0x505668, 0x4b5860, 0x45494f, 0x5b5967, 0x686b65]
export function fir(p: Parts, height: number, n: number) {
  const spot = p.at(0, 0, 0, 0, height)
  spot.shade(0, 0.008, 0, 0.745, 0.637)
  spot.drum(0, 0.213, 0, 0.044, 0.442, cedar, 0.743, 6)
  for (let k = 0; k < 4; k++) {
    const r = 0.256 - k * 0.037
    spot.drum(
      0,
      0.343 + k * 0.168,
      0,
      r,
      k === 3 ? 0.344 : 0.331,
      leaves[((n + k) % 3) + (k > 1 ? 1 : 0)],
      0.024,
      7,
      k * 1.419,
    )
    spot.drum(0, 0.195 + k * 0.168, 0, r * 0.988, 0.053, leaves[k], 0.852, 7, k * 1.419)
  }
}

export function clearing(p: Parts, n: number) {
  const rand = seeded(n)
  p.box(0, 0.033, -0.181, 5.356, 0.059, 3.632, 0x557142)
  for (let i = 0; i < 12; i++) {
    p.box((i - 5.5) * 0.404, 0.073, 1.26, 0.394, 0.074, 0.746, rand() > 0.5 ? 0x968171 : 0xaa9073)
  }
  for (let i = 0; i < 5; i++) p.box((i - 2) * 0.515, 0.135, 1.621, 0.503, 0.067, 0.109, cedar)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const x = side * (2.377 + rand() * 0.201),
        z = -1.718 + 0.357 * j,
        y = 0.148 + rand() * 0.263
      p.ball(x, y * 0.481, z, 0.257, y, 0.29, leaves[Math.floor(rand() * 4)], true)
      for (let t = 0; t < 3; t++)
        p.ball(
          x + 0.087 * t * side,
          y * 1.313,
          z + 0.046 * t,
          0.045,
          0.056,
          0.05,
          rand() > 0.6 ? gold : 0xf38872,
          true,
        )
    }
  }
}

// Star chart dome above the cedar trail. A bright brass refractor points
// exactly along the slit in the cupola.
function observatory(p: Parts) {
  p.drum(0, 0, 0, 1.763, 0.379, 0x524843, 1.128, 16)
  p.drum(0, 0.273, 0, 2.014, 0.181, copper, 1, 32)
  p.drum(0, 0.372, 0, 2.019, 0.071, brass, 1, 32)
  p.drum(0, 0.918, 0, 1.426, 1.064, ivory, 1, 24)
  for (let i = 0; i < 18; i++) {
    const panel = p.around((i * tau) / 18, 1.406, 0.848)
    panel.box(0, 0, 0, 0.333, 0.72, 0.059, slate)
    panel.box(0, 0.018, 0.037, 0.239, 0.512, 0.034, i % 3 ? lamp : sky)
    panel.box(0, 0.078, 0.064, 0.267, 0.043, 0.035, ink)
    panel.box(0, -0.315, 0.053, 0.408, 0.048, 0.166, copper)
    if (i % 2 === 0) panel.glow(0, 0.014, 0.129, 0.842, 0xff9324, 0.518)
  }
  for (let i = 0; i < 30; i++) {
    const rail = p.around((i * tau) / 30, 1.908, 0.55)
    rail.box(0, 0, 0, 0.033, 0.364, 0.033, slate)
    if (i % 3 === 0) {
      rail.ball(0, 0.222, 0, 0.061, 0.071, 0.061, lamp)
      rail.glow(0, 0.219, 0.081, 0.565, 0xff761f, 0.776)
    }
  }
  p.hoop(0, 0.738, 0, 1.909, 0.024, brass)
  p.hoop(0, 0.528, 0, 1.909, 0.016, slate)
  p.drum(0, 1.319, 0, 1.511, 0.15, slate, 1, 32)
  p.drum(0, 1.439, 0, 1.523, 0.085, brass, 1, 32)
  p.ball(0, 1.409, 0, 1.502, 1.442, 1.502, jade)
  for (let i = 0; i < 12; i++) {
    const rib = p.at(0, 1.392, 0, (tau * i) / 12)
    for (let j = 0; j < 9; j++) {
      const arc = (a: number): Point => [0, 1.473 * sin((pi * a) / 18), 1.524 * cos((pi * a) / 18)]
      rib.rod(arc(j), arc(j + 1), 0.031, i % 3 ? 0x1f5a52 : brass)
    }
  }
  const shutter = p.at(0, 1.436, 0, 0.372)
  for (let j = 0; j < 12; j++) {
    const q = shutter.at(0, 0, 0, [(-pi * (j + 0.5)) / 17, 0, 0])
    q.box(0, 0, 1.507, 1.075, 0.302, 0.116, ink)
    for (const side of [-1, 1]) {
      q.box(side * 0.542, 0, 1.585, 0.136, 0.305, 0.107, brass)
      q.box(side * 0.647, 0, 1.491, 0.174, 0.302, 0.14, jade)
    }
  }
  const scope = shutter.at(0, 0, 0, [-0.491, 0, 0])
  const axis: Point = [pi / 2, 0, 0]
  scope.drum(0, 0, 1.79, 0.321, 1.872, blueSteel, 1, 20, axis)
  scope.drum(0, 0, 2.073, 0.347, 1.034, copper, 1, 20, axis)
  for (const z of [1.712, 1.899, 2.388, 2.493]) scope.drum(0, 0, z, 0.378, 0.061, brass, 1, 20, axis)
  scope.drum(0, 0, 2.753, 0.491, 0.396, slate, 1, 20, axis)
  scope.drum(0, 0, 2.963, 0.491, 0.11, brass, 1, 20, axis)
  scope.drum(0, 0, 3.019, 0.417, 0.031, ink, 1, 20, axis)
  scope.ball(0, 0, 3.015, 0.351, 0.351, 0.087, 0x347f9f)
  scope.ball(-0.083, 0.123, 3.083, 0.152, 0.115, 0.027, sky)
  scope.glow(0, 0.087, 3.198, 1.081, 0x67e4fa, 0.727)
  scope.rod([0, 0.212, 2.074], [0, 0.655, 2.074], 0.048, slate)
  scope.drum(0, 0.56, 2.158, 0.094, 0.893, brass, 1, 12, axis)
  scope.drum(0, 0.56, 2.564, 0.142, 0.157, ink, 1, 12, axis)
  scope.drum(0, 0.56, 2.665, 0.114, 0.049, sky, 1, 12, axis)
  const spire = p.at(-1.36, 0, -0.861)
  spire.rod([0, 0.273, 0], [0, 2.625, 0], 0.031, brass)
  spire.rod([-0.346, 0.273, 0.112], [0, 1.781, 0], 0.035, slate)
  spire.rod([0, 0.273, -0.307], [0, 1.781, 0], 0.035, slate)
  spire.ball(0, 2.65, 0, 0.052, 0.066, 0.052, flame)
  spire.glow(0, 2.668, 0, 0.78, 0xff6331, 1.66)
  person(p.around(-0.568, 1.628, 0.392).at(0, 0, 0, -0.32, 0.726), vermilion, true)
}

const blueSteel = 0x324860
function promontory(p: Parts) {
  const rand = seeded(654)
  // Slabs have stepped, independent silhouettes. Each cap carries a moss terrace.
  p.drum(0, 1.916, 0, 3.445, 3.791, 0x495361, 0.676, 11)
  p.drum(0, 4.109, 0, 2.595, 1.076, 0x64755d, 0.803, 10)
  for (let i = 0; i < 29; i++) {
    const a = (tau * i) / 29
    const h = 2.627 + 1.127 * rand() + 0.611 * cos(a * 3)
    const step = p.around(a, 2.512 + 0.26 * rand())
    step.drum(0, h / 2, 0, 0.71, h, rock[i % 5], 0.646, 6, i)
    step.ball(0, h, 0.025, 0.526, 0.314, 0.47, leaves[3], true)
    if (i % 2 === 0 && i !== 2) fir(step.at(0, h + 0.064, 0), 1.081 + 0.607 * rand(), i)
  }
  for (let i = 0; i < 5; i++) {
    const patch = p.around((i + 0.5) * arc, 4.967)
    patch.ball(0, 0.387, -0.042, 1.301, 0.894, 2.669, 0x4f6f47, true)
    patch.ball(0, 0.977, -0.951, 0.872, 1.341, 1.835, rock[i], true)
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const a = patch.at(
          side * (0.17 + 0.151 * rand() + k * 0.109),
          [1.537, 0.912, 0.235, 0.042][k],
          -1.263 + 0.781 * k,
        )
        fir(a, (3.725 - 0.723 * k) * (0.719 + 0.59 * rand()), i + k + (side === 1 ? 1 : 0))
      }
    }
    for (let k = 0; k < 15; k++) {
      const pebble = patch.at(0.361 * (rand() - 0.5) * k * 0.49, 0.072, 1.292 + rand() * 0.996)
      pebble.ball(0, 0.092, 0, 0.292, 0.092 + rand() * 0.206, 0.222, leaves[k % 4], true)
    }
    if (i === 4 || i === 1) tree(patch.at(0, 0.4, 1.359), i === 4 ? blooms : autumn, 1.71, 184 + i)
    else {
      const platform = patch.at(0.021, 0.179, 1.925)
      platform.box(0, 0, 0.049, 1.972, 0.161, 0.855, cedar)
      bench(platform.at(0, 0.087, 0.058))
      person(platform.at(-0.761, 0.083, 0.198, 1.638), 0x3b94bd, true)
      for (const side of [-1, 1]) {
        platform.rod([side * 0.96, 0.032, -0.318], [side * 0.96, 1.302, -0.318], 0.046, copper)
        platform.rod([side * 0.96, 1.308, -0.308], [side * 0.96, 1.308, 0.157], 0.036, slate)
        lantern(platform.at(side * 0.96, 0.972, 0.128, 0, 0.718))
      }
    }
  }
  observatory(p.at(0, 4.489, 0))
}

const span = 12.478
// Two carriers on opposite sides of a haul rope between cantilevered
// towers. The rope sags by 27cm in the middle of this model span.
const altitude = (x: number) => 5.87 + 0.09 * x - 0.272 * (1 - ((x / span) * 2) ** 2)
function ropeway(p: Parts) {
  for (const s of [-1, 1]) {
    const x = s * span * 0.5,
      h = altitude(x)
    const height = h - 1.931,
      tower = p.at(x, height, 0)
    const base = p.at(x, 0, 0)
    base.drum(0, 0.207, 0, 0.633, 0.411, slate, 0.918, 8)
    // A tapered trestle with crossed struts below the service platform.
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const joint = (k: number, sign: number): Point => [
          side * (0.466 - 0.061 * k),
          0.293 + (k * (height - 0.293)) / 3,
          sign * (0.439 - 0.048 * k),
        ]
        base.rod(joint(0, end), joint(3, end), 0.053, 0x674039)
        for (let k = 0; k < 3; k++) {
          base.rod(joint(k, end), joint(k + 1, -end), 0.022, copper)
          const [a, b, c] = joint(k + 1, end)
          base.rod(joint(k, end), [-a, b, c], 0.022, copper)
        }
      }
    }
    tower.box(0, 0.029, 0, 0.712, 0.254, 0.754, 0x524f54)
    for (const side of [-1, 1]) {
      for (const end of [-1, 1])
        tower.rod([side * 0.295, 0, end * 0.302], [side * 0.092, 1.936, end * 0.164], 0.038, slate)
      tower.rod([side * 0.271, 0.103, 0.299], [side * 0.182, 1.112, -0.183], 0.021, brass)
      tower.rod([side * 0.271, 0.103, -0.299], [side * 0.182, 1.112, 0.183], 0.021, brass)
      tower.drum(0, 1.944, side * 0.262, 0.146, 0.094, vermilion, 1, 12, [pi / 2, 0, 0])
    }
    tower.box(0, 1.901, 0, 0.352, 0.084, 0.942, slate)
    tower.ball(0, 2.067, 0, 0.068, 0.057, 0.068, flame)
    tower.glow(0, 2.083, 0, 0.68, 0xff451f)
    for (let i = 0; i < 16; i++) {
      const wire = (k: number): Point => {
        const x = (k / 16 - 0.5) * span
        return [x, altitude(x), s * 0.282]
      }
      p.rod(wire(i), wire(i + 1), 0.02, ink)
    }
  }
}
function cabin(p: Parts, color: number) {
  p.box(0, -0.076, 0, 0.24, 0.088, 0.077, ink)
  p.rod([0, -0.123, 0], [0, -0.334, 0], 0.048, brass)
  p.soft(0, -0.691, 0, 0.783, 0.707, 0.522, color)
  p.soft(0, -0.627, 0, 0.805, 0.387, 0.536, slate)
  for (const s of [-1, 1]) {
    for (const x of [-0.178, 0.178]) p.box(x, -0.626, s * 0.273, 0.29, 0.263, 0.022, lamp)
    p.box(s * 0.404, -0.626, 0, 0.021, 0.263, 0.387, light)
    p.glow(0, -0.61, s * 0.348, 0.742, 0xff9e26, 0.683)
    p.box(0, -0.872, s * 0.268, 0.636, 0.032, 0.01, brass)
  }
  p.soft(0, -0.37, 0, 0.923, 0.103, 0.629, color)
}
export function summit(kit: Workshop, scene: Scene) {
  kit.build(scene, promontory, true)
  const location = kit.moving(scene, ropeway)
  location.position.set(0, 0, -2.56)
  const cars = [vermilion, gold].map((color) => kit.moving(location, (p) => cabin(p, color)))
  return (a: number) => {
    cars.forEach((car, i) => {
      const x = (i === 0 ? -1 : 1) * cos(a + 0.283) * (span * 0.5 - 0.521)
      car.position.set(x, altitude(x), i === 0 ? -0.282 : 0.282)
      car.rotation.z = 0.062 * sin(13 * a + i)
    })
  }
}
