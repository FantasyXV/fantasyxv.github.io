import { type Parts, pi, tau, arc, rail, brass, ink, shell, lamp, light, seeded } from './workshop.ts'

import type { Line } from './district'
const shadow = 0x141a29
const rim = 0x63291b
const timber = 0x983f25
const slate = 0x575763

export function plinth(p: Parts, line: Line) {
  const rand = seeded(236)
  const [band, ground, initial] =
    line === 'harbor'
      ? ([0x164765, 0x227d93, 'H'] as const)
      : line === 'mountain'
        ? ([0x1a493d, 0x354931, 'M'] as const)
        : ([0x163341, 0x445347, 'KT'] as const)
  // Turned walnut base with inlaid brass and an enamel band.
  p.drum(0, -1.089, 0, 8.875, 0.233, rim, 1.028, 160)
  p.drum(0, -0.954, 0, 9.173, 0.095, brass, 1, 160)
  p.drum(0, -0.841, 0, 9.224, 0.135, timber, 0.993, 160)
  p.drum(0, -0.784, 0, 9.157, 0.073, rim, 0.99, 160)
  p.drum(0, -0.761, 0, 9.117, 0.044, brass, 1, 160)
  p.drum(0, -0.518, 0, 9.067, 0.45, band, 1, 160)
  p.drum(0, -0.274, 0, 9.128, 0.05, brass, 1, 160)
  p.drum(0, -0.216, 0, 9.21, 0.077, timber, 1.012, 160)
  p.drum(0, -0.134, 0, 9.338, 0.103, rim, 1.005, 160)
  p.drum(0, -0.071, 0, 9.379, 0.031, brass, 1, 160)
  p.drum(0, -0.049, 0, 9.375, 0.014, 0xbb6435, 1, 160)
  p.drum(0, -0.04, 0, 9.223, 0.032, 0x453438, 1, 160)
  p.drum(0, -0.027, 0, 9.184, 0.03, slate, 1, 160)
  p.drum(0, -0.013, 0, 8.888, 0.016, shadow, 1, 160)
  p.hoop(0, -0.51, 0, 9.075, 0.017, 0x8b572f, undefined, 180)
  for (let i = 0; i < 120; i++) {
    const tick = p.around((tau * i) / 120, 9.074)
    const major = i % 6 === 0
    tick.box(0, -0.506, 0, major ? 0.065 : 0.026, major ? 0.331 : 0.082, 0.022, major ? brass : 0xd99359)
    if (major) {
      tick.box(0, -0.506, 0.016, 0.19, 0.19, 0.019, 0xf6c576, [0, 0, pi / 4])
      tick.box(0, -0.506, 0.03, 0.113, 0.113, 0.013, 0x873d22, [0, 0, pi / 4])
    }
  }
  // The exposed rails run on individual sleepers. Little fastening clips catch the sun.
  for (let i = 0; i < 170; i++) {
    const tie = p.around((tau * i) / 170, rail)
    tie.box(0, 0.006, 0, 0.169, 0.043, 0.868, rand() < 0.5 ? 0x80533c : 0x754936)
    for (const s of [-1, 1]) tie.box(0, 0.031, s * 0.266, 0.089, 0.035, 0.17, 0x715653)
    tie.box(0, -0.012, 0.717, 0.311, 0.028, 0.238, rand() < 0.4 ? 0x858087 : 0x7f7875)
    if (i % 2 === 0) tie.box(0, 0.031, 0.819, 0.09, 0.043, 0.062, 0xada29a)
  }
  for (const s of [-1, 1]) {
    p.hoop(0, 0.039, 0, rail + s * 0.226, 0.037, 0x564845, undefined, 220)
    p.hoop(0, 0.073, 0, rail + s * 0.226, 0.024, 0xd8a56d, undefined, 220)
  }
  p.drum(0, -0.018, 0, 7.836, 0.077, 0x484958, 1, 150)
  p.drum(0, 0.013, 0, 7.627, 0.045, 0x947c67, 1, 150)
  p.drum(0, 0.028, 0, 7.314, 0.028, ground, 1, 150)
  for (let i = 0; i < 150; i++) {
    const curb = p.around((tau * i) / 150, 7.708)
    curb.box(0, 0.055, 0, 0.309, 0.136, 0.208, i % 5 === 0 ? 0xaca08d : 0x998b81)
    curb.box(0, 0.065, -0.335, 0.298, 0.093, 0.436, rand() < 0.6 ? 0xba9b79 : 0xae8f6d)
    curb.box(0, 0.124, -0.076, 0.252, 0.008, 0.054, i % 5 === 0 ? lamp : brass)
  }
  for (let i = 0; i < 5; i++) {
    const base = p.around(arc * i, 5.46)
    base.soft(0, 0.097, -0.263, 5.44, 0.121, 3.715, 0xc99969)
    base.box(0, 0.089, 1.538, 2.82, 0.084, 0.329, 0xbe9c79)
    for (const s of [-1, 1]) {
      const unit = p.around(arc * i + s * 0.351, 7.531, 0.115)
      streetLamp(unit)
      unit.spill(0, 0.013, 0, 1.46, 0.838)
    }
    // Stone landing with the stop number in the woodwork.
    const badge = p.around(arc * i, 9.074, -0.512)
    badge.soft(0, 0, 0.047, 1.036, 0.431, 0.121, brass)
    badge.sign(0, 0, 0.112, 0.944, 0.374, initial + '  0' + (i + 1), '#123444', '#ffd898')
  }
}

export function streetLamp(p: Parts) {
  p.shade(0, 0.008, 0, 0.43, 0.45)
  p.drum(0, 0.117, 0, 0.083, 0.233, ink, 0.71, 8)
  p.drum(0, 0.245, 0, 0.079, 0.031, brass, 1, 8)
  p.drum(0, 0.638, 0, 0.034, 0.817, ink, 1, 8)
  p.drum(0, 0.961, 0, 0.058, 0.072, brass)
  p.drum(0, 1.053, 0, 0.108, 0.097, ink, 1.28, 6)
  p.drum(0, 1.208, 0, 0.095, 0.233, light, 1.22, 6)
  p.drum(0, 1.389, 0, 0.179, 0.125, ink, 0.16, 6)
  p.ball(0, 1.485, 0, 0.045, 0.057, 0.045, brass)
  p.glow(0, 1.21, 0, 1.312, 0xff9834, 1.97)
  p.glow(0, 1.211, 0.101, 0.646, 0xffd258)
}

export function bench(p: Parts) {
  p.shade(0, 0.004, 0, 1.3, 0.6)
  for (const x of [-0.352, 0.352]) {
    p.box(x, 0.134, 0, 0.057, 0.27, 0.238, ink)
    p.box(x, 0.381, -0.141, 0.046, 0.277, 0.035, ink)
  }
  for (const s of [-1, 0, 1]) {
    p.box(0, 0.248, 0.097 * s, 1.043, 0.051, 0.079, 0xae5330)
    p.box(0, 0.447 + 0.069 * s, -0.136, 1.021, 0.054, 0.044, 0xd78a44)
  }
}

// Each rider has a different coat, posture and hair. Their scale carries between stops.
export function person(p: Parts, coat: number, cap = false, walk = 0) {
  const hair = 0x3a2929
  p.shade(0, 0.009, 0, 0.356, 0.29)
  for (const s of [-1, 1]) {
    p.rod([0.054 * s, 0.221, 0], [0.054 * s, 0.055, 0.08 * walk * s], 0.042, ink)
    p.box(0.052 * s, 0.035, 0.018 + 0.08 * walk * s, 0.082, 0.058, 0.115, 0x301e21)
    p.rod([0.093 * s, 0.368, 0], [0.129 * s, 0.26, -0.086 * walk * s], 0.04, coat)
    p.ball(0.129 * s, 0.229, -0.086 * walk * s, 0.036, 0.038, 0.036, 0xffbf84)
  }
  p.soft(0, 0.312, 0, 0.205, 0.243, 0.148, coat)
  p.box(0, 0.398, 0.079, 0.181, 0.034, 0.026, shell)
  p.ball(0, 0.521, 0, 0.113, 0.129, 0.107, 0xfcd197)
  p.ball(0, 0.566, -0.035, 0.124, 0.114, 0.128, hair)
  p.ball(-0.074, 0.553, 0.042, 0.048, 0.057, 0.062, hair)
  if (cap) {
    p.ball(0, 0.64, -0.018, 0.131, 0.084, 0.122, coat)
    p.box(0, 0.621, 0.101, 0.168, 0.025, 0.137, coat)
  }
  for (const s of [-1, 1]) p.ball(s * 0.039, 0.515, 0.101, 0.012, 0.014, 0.01, hair)
}
