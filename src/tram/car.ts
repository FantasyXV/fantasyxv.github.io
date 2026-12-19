import { type Parts, pi, shell, ink, enamel, brass, lamp, light, flame } from './workshop.ts'

import type { Line } from './district'

/** A wooden, single-car streetcar like the one on the desk. It travels towards +X. */
export function carriage(p: Parts, line: Line) {
  const [railcar, stripe] =
    line === 'harbor'
      ? [0x007a87, 0xffce5e]
      : line === 'mountain'
        ? [0x902723, 0xffb648]
        : [0x123b49, 0xe0542d]
  p.shade(0, 0.059, 0, 3.1, 1.31)
  p.shade(0, 0.078, 0, 2.66, 0.93)
  p.box(0, 0.235, 0, 1.88, 0.17, 0.53, ink)
  p.soft(0, 0.366, 0, 2.28, 0.14, 0.81, railcar)
  p.soft(0, 0.57, 0, 2.29, 0.333, 0.828, railcar)
  p.soft(0, 0.9, 0, 2.263, 0.59, 0.82, shell)
  p.soft(0, 0.671, 0, 2.312, 0.081, 0.85, stripe)
  p.soft(0, 0.735, 0, 2.314, 0.035, 0.854, brass)
  // The axles sit slightly behind the centreline of the car on the curve.
  for (const s of [-1, 1]) {
    const side = p.at(0, 0, 0, s === 1 ? 0 : pi)
    for (const x of [-0.735, 0.735]) {
      side.drum(x, 0.187, 0.241, 0.138, 0.095, ink, 1, 16, [pi / 2, 0, 0])
      side.drum(x, 0.187, 0.292, 0.087, 0.018, brass, 1, 16, [pi / 2, 0, 0])
      side.box(x, 0.241, 0.35, 0.495, 0.094, 0.099, railcar)
      side.box(x, 0.2, 0.376, 0.14, 0.14, 0.06, ink)
      side.box(x, 0.19, 0.418, 0.095, 0.08, 0.032, brass)
    }
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.274
      side.soft(x, 0.949, 0.415, 0.232, 0.325, 0.029, 0x7f4830)
      side.box(x, 0.952, 0.433, 0.204, 0.282, 0.009, i % 3 === 0 ? lamp : '#ffb954')
      side.box(x, 1.014, 0.44, 0.216, 0.014, 0.018, 0x7f4830)
      side.box(x, 1.072, 0.44, 0.202, 0.024, 0.009, light)
      if (i === 0 || i === 3) {
        side.ball(x + 0.016, 0.877, 0.439, 0.052, 0.054, 0.011, '#805033')
        side.box(x, 0.821, 0.44, 0.13, 0.031, 0.012, '#805033')
      }
      side.glow(x, 0.927, 0.46, 0.69, 0xff851c, 0.77)
    }
    side.box(0, 0.766, 0.437, 1.4, 0.03, 0.045, 0x995030)
    side.box(0, 0.388, 0.416, 2.11, 0.018, 0.013, brass)
    side.sign(0, 0.535, 0.418, 0.402, 0.157, 'ＫＴ', '#133745', '#ffe9b6')
    for (const x of [-0.897, 0.897]) {
      side.box(x, 0.769, 0.414, 0.325, 0.822, 0.035, 0x6f382d)
      for (const k of [-0.072, 0.072]) {
        side.box(x + k, 0.765, 0.435, 0.129, 0.769, 0.018, 0xb05a32)
        side.box(x + k, 0.922, 0.446, 0.088, 0.328, 0.014, lamp)
        side.box(x + k, 0.558, 0.446, 0.08, 0.184, 0.014, 0x914430)
        side.box(x + k, 0.713, 0.457, 0.031, 0.034, 0.032, brass)
      }
      side.box(x, 0.325, 0.449, 0.362, 0.035, 0.12, ink)
      side.box(x, 0.343, 0.493, 0.362, 0.016, 0.034, brass)
    }
    side.spill(0, 0.07, 0.51, 2.5, 0.691, 0xff7a2a)
    // Driver's window, destination light, pair of brass marker lamps.
    const end = side.at(1.133, 0, 0, pi / 2)
    end.soft(0, 0.929, 0, 0.672, 0.322, 0.034, ink)
    for (const k of [-1, 1]) {
      end.box(k * 0.155, 0.923, 0.019, 0.261, 0.264, 0.01, 0x2c4653)
      end.box(k * 0.155, 1.027, 0.025, 0.26, 0.036, 0.012, lamp)
      end.rod([k * 0.27, 0.818, 0.038], [k * 0.105, 0.995, 0.038], 0.009, ink)
      end.drum(k * 0.261, 0.557, 0.029, 0.066, 0.063, brass, 1, 16, [pi / 2, 0, 0])
      end.ball(k * 0.261, 0.557, 0.063, 0.05, 0.05, 0.029, s === 1 ? light : flame)
      end.glow(k * 0.261, 0.557, 0.104, s === 1 ? 0.91 : 0.48, s === 1 ? 0xffb953 : 0xff330c, 2.8)
    }
    end.soft(0, 0.331, 0.047, 0.927, 0.097, 0.116, ink)
    end.box(0, 0.351, 0.11, 0.837, 0.017, 0.013, brass)
    end.drum(0, 0.549, 0.039, 0.087, 0.041, brass, 1, 16, [pi / 2, 0, 0])
    end.drum(0, 0.549, 0.066, 0.069, 0.028, enamel, 1, 16, [pi / 2, 0, 0])
    end.box(0, 0.548, 0.085, 0.035, 0.09, 0.021, shell, [0, 0, -0.32])
    end.box(0, 0.188, 0.076, 0.172, 0.1, 0.196, ink)
    end.box(0, 0.184, 0.199, 0.235, 0.055, 0.061, brass)
    end.box(0, 1.14, 0.007, 0.361, 0.085, 0.058, ink)
    end.box(0, 1.14, 0.039, 0.293, 0.044, 0.01, light)
    if (s === 1) end.spill(0, 0.065, 0.58, 1.13, 2.15, 0xffba63)
  }
  p.soft(0, 1.197, 0, 2.411, 0.065, 0.985, ink)
  p.soft(0, 1.236, 0, 2.38, 0.048, 0.973, brass)
  p.soft(0, 1.288, 0, 2.361, 0.098, 0.957, 0x577074)
  p.soft(0, 1.339, 0, 2.158, 0.088, 0.71, 0x536474)
  for (const x of [-0.82, 0.82]) {
    p.soft(x, 1.383, 0, 0.24, 0.082, 0.522, ink)
    for (let i = -2; i <= 2; i++) p.box(x + i * 0.042, 1.425, 0, 0.017, 0.012, 0.456, 0xa7ada4)
  }
  p.box(0, 1.406, 0, 0.32, 0.06, 0.52, ink)
  // Collapsible diamond pantograph.
  for (const z of [-0.15, 0.15]) {
    p.rod([-0.11, 1.412, z], [-0.423, 1.581, z], 0.022, ink)
    p.rod([-0.423, 1.581, z], [0, 1.779, z], 0.02, brass)
    p.rod([0, 1.779, z], [0.423, 1.581, z], 0.02, brass)
    p.rod([0.423, 1.581, z], [0.11, 1.412, z], 0.022, ink)
  }
  p.box(0, 1.779, 0, 0.096, 0.04, 0.546, 0x293643)
}
