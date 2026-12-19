import type { Group } from 'three'
import { type Parts, type Workshop, pi, cos, lamp, light, brass, ink, shell } from './workshop.ts'
import { display, type Act } from './shop.ts'
import { drawings } from './lab.ts'
import { footprint, room, axle, cart } from '../plan/geometry.ts'

const blue = 0x10385b
const navy = 0x17293e
const steel = 0x778d9c
const powder = 0xc1edef
const yellow = 0xffac35
const sea = '#69f4df'
const chalk = '#b4e6e8'
const signal = '#ff5439'
const cm = 0.00381
const offset = -0.274
const desk = 0.394
const xAt = (x: number) => (x - axle) * cm
const zAt = (y: number) => offset + cm * (y - room.h * 0.5)
const sizeX = footprint.w * cm
const sizeZ = footprint.h * cm

function unit(p: Parts, color: number) {
  p.shade(0, 0.01, 0, sizeX * 1.536, sizeZ * 1.389)
  p.box(0, 0.042, 0, sizeX, 0.081, sizeZ, navy)
  p.soft(0, 0.272, 0, sizeX, 0.397, sizeZ, color)
  p.box(0, 0.439, 0, sizeX - 0.045, 0.067, sizeZ - 0.024, steel)
  p.box(0, 0.446, 0, sizeX - 0.08, 0.068, sizeZ - 0.075, color)
  p.box(-0.081, 0.297, 0.273, 0.427, 0.197, 0.034, ink)
  p.box(-0.083, 0.298, 0.293, 0.362, 0.127, 0.014, 0x3a7480)
  p.box(-0.044, 0.299, 0.304, 0.016, 0.187, 0.016, powder)
  p.box(0.242, 0.29, 0.282, 0.15, 0.24, 0.084, navy)
  p.box(0.242, 0.323, 0.33, 0.113, 0.091, 0.02, sea)
  for (let i = 0; i < 3; i++) p.box(0.241, 0.241, 0.333, 0.117, 0.018, 0.015, steel, [0, 0, 0.24])
  p.box(-0.242, 0.494, -0.04, 0.164, 0.033, 0.276, steel)
  for (const k of [-1, 0, 1]) p.box(-0.242, 0.514, -0.032 + 0.069 * k, 0.121, 0.018, 0.029, ink)
}

function drafting(p: Parts) {
  const edge = (room.w * cm) / 2
  const depth = (room.h * cm) / 2
  // Scale rule and cutting mat are in the same frame as the exported floor plan.
  const paper = p.at(0, desk, offset)
  paper.soft(0, -0.186, 0, 5.287, 0.312, 3.637, 0x81543e)
  paper.soft(0, -0.079, 0, 5.326, 0.139, 3.647, 0xd3a165)
  paper.box(0, -0.02, 0, 4.904, 0.041, 3.292, blue)
  for (let i = 0; i <= 24; i++) {
    const x = xAt(i * 50)
    paper.box(x, 0, 0, 0.008, 0.005, depth * 2, 0x39869b)
    if (i % 4 === 0) paper.box(x, 0.007, 0, 0.011, 0.009, depth * 2, 0x5d99a6)
    paper.box(x, 0.005, depth + 0.045, 0.021, 0.028, 0.069, i % 2 ? chalk : lamp)
  }
  for (let i = 0; i <= 16; i++)
    paper.box(0, 0.005, (i - 8) * 50 * cm, 2 * edge, 0.009, 0.009, i % 4 ? 0x367d96 : 0x5693a7)
  for (const s of [-1, 1]) {
    paper.box(0, 0.016, s * depth, edge * 2, 0.012, 0.019, chalk)
    paper.box(s * edge, 0.016, 0, 0.018, 0.012, depth * 2, chalk)
    paper.box(s * (edge + 0.088), 0.042, 0, 0.066, 0.065, depth * 2, powder)
    paper.box(s * 120 * cm, 0.018, 0, 0.021, 0.011, depth * 2, sea)
    for (let i = 0; i < 46; i++)
      paper.box(s * (edge + 0.263), -0.005, (i - 22) * 0.068, i % 5 ? 0.065 : 0.135, 0.031, 0.012, ink)
    for (let i = 0; i < 15; i++) paper.box(0, 0.021, (i - 7) * 0.187, 0.022, 0.011, 0.109, powder)
    paper.box(s * 0.881, 0.026, 0, 0.839, 0.013, 0.029, 0x629ead)
  }
  for (const machine of drawings[1].plan.machines) {
    if (machine.id !== 2)
      unit(p.at(xAt(machine.x), desk + 0.022, zAt(machine.y), (machine.angle * pi) / 180), powder)
  }
  // Plan rack, brass drafting lamp and a cup of pencils.
  const back = p.at(0, desk, -1.794)
  for (const s of [-1, 1]) back.box(s * 1.416, 0.395, 0, 1.837, 0.751, 0.138, navy)
  back.box(0, 0.664, 0, 0.971, 0.167, 0.157, steel)
  back.box(0, 0.639, 0.098, 0.882, 0.037, 0.041, sea)
  back.box(0, 1.234, 0, 4.673, 0.996, 0.179, blue)
  back.box(0, 1.758, 0, 4.756, 0.079, 0.224, steel)
  back.box(0, 1.766, 0.127, 4.706, 0.029, 0.04, light)
  back.box(0, 1.163, 0.115, 2.44, 0.939, 0.093, brass)
  back.box(0, 1.163, 0.176, 2.356, 0.841, 0.054, navy)
  for (const s of [-1, 1]) {
    back.box(s * 1.831, 1.132, 0.096, 0.945, 0.627, 0.029, 0x244e6e)
    for (let i = -2; i <= 2; i++) back.box(s * 1.83 + i * 0.159, 1.13, 0.113, 0.019, 0.591, 0.012, 0x61a4af)
    for (let i = -1; i <= 1; i++) back.box(s * 1.83, 1.13 + i * 0.158, 0.114, 0.931, 0.012, 0.014, 0x61a4af)
    back.box(s * 1.699, 1.16, 0.124, 0.18, 0.271, 0.015, 0x96e2db)
    back.box(s * 2.026, 1.025, 0.124, 0.146, 0.236, 0.015, 0x96e2db)
    back.box(s * 2.322, 1.198, 0, 0.096, 2.493, 0.144, steel)
  }
  const cup = back.at(-1.896, 1.803, 0)
  cup.drum(0, 0.39, 0, 0.34, 0.783, 0x9c4a29, 1.031)
  cup.drum(0, 0.77, 0, 0.369, 0.068, brass)
  cup.drum(0, 0.816, 0, 0.323, 0.033, navy)
  for (let k = 0; k < 6; k++) {
    const item = cup.at(0, 0.671, 0, k * 2.11).at(0, 0, 0.121, [0.189 + 0.026 * k, 0, 0])
    const tip = 1.221 - (k % 3) * 0.26
    item.drum(0, tip / 2, 0, 0.079, tip, k % 2 ? yellow : 0x43aea7, 1, 6)
    item.drum(0, tip + 0.129, 0, 0.083, 0.261, shell, 0.093, 6)
    item.drum(0, tip + 0.228, 0, 0.022, 0.093, ink, 0.192, 6)
  }
  const lampBase = back.at(1.92, 1.821, -0.013)
  lampBase.drum(0, 0.051, 0, 0.292, 0.096, navy)
  lampBase.rod([0, 0.039, 0], [0.359, 1.089, 0.038], 0.046, brass)
  lampBase.rod([0.359, 1.089, 0.038], [-0.622, 1.611, 0.388], 0.049, brass)
  lampBase.ball(0.359, 1.089, 0.038, 0.129, 0.129, 0.129, navy)
  const shade = lampBase.at(-0.622, 1.611, 0.388, [-0.187, 0, -0.329])
  shade.drum(0, -0.174, 0, 0.38, 0.42, yellow, 0.313, 24)
  shade.drum(0, -0.389, 0, 0.392, 0.086, navy, 1, 24)
  shade.drum(0, -0.437, 0, 0.367, 0.034, light, 1, 24)
  shade.ball(0, -0.461, 0, 0.14, 0.119, 0.14, light)
  shade.glow(0, -0.534, 0, 1.292, 0xff9e34, 1.371)
}

function trolley(p: Parts) {
  const w = cart.width * cm,
    d = cart.length * cm
  p.shade(0, 0.018, 0, 0.984, 0.806)
  for (const s of [-1, 1])
    for (const k of [-1, 1])
      p.drum(s * (w / 2 - 0.063), 0.112, k * 0.168, 0.099, 0.097, ink, 1, 12, [0, 0, pi / 2])
  p.soft(0, 0.218, 0, w, 0.214, d, 0xf98726)
  p.box(0, 0.284, 0, w + 0.003, 0.043, d + 0.004, ink)
  p.soft(0, 0.338, 0, w - 0.088, 0.051, d - 0.061, yellow)
  p.box(0, 0.369, 0, 0.041, 0.026, 0.227, navy)
  for (const s of [-1, 1]) {
    p.box(0.052 * s, 0.369, -0.06, 0.031, 0.031, 0.165, navy, s * 0.785)
    p.box(0.203 * s, 0.21, -d / 2, 0.132, 0.067, 0.021, light)
  }
  p.drum(0, 0.25, -d / 2, 0.076, 0.068, navy, 1, 12, [pi / 2, 0, 0])
  p.spill(0, 0.036, -0.461, 0.688, 0.964, 0x8efff5)
}

export function plan(kit: Workshop, stage: Group): Act {
  kit.build(stage, drafting, true)
  const machine = kit.moving(stage, (p) => unit(p, yellow))
  const cart = kit.moving(stage, trolley)
  const signs = drawings.map((scheme, i) =>
    kit.moving(stage, (p) => {
      const x = scheme.clearance * cm * 0.5
      const tint = i === 0 ? signal : sea
      const z = zAt(327)
      p.box(0, desk + 0.039, z, 2 * x, 0.019, 0.041, tint)
      for (const s of [-1, 1]) {
        p.box(s * x, desk + 0.039, z - 0.127, 0.036, 0.02, 0.443, tint)
        p.box(s * x, desk + 0.029, zAt(172), 0.016, 0.032, 0.782, tint)
        p.glow(s * x, desk + 0.156, z, 0.659, i === 0 ? 0xff2d14 : 0x41eeca, 0.711)
      }
    }),
  )
  const screen = display(stage, 0, desk + 1.163, -1.586, 2.23, 0.749)
  let last = -1
  return (choice, t) => {
    const drawing = drawings[choice]
    const { x, y } = drawing.plan.machines[1]
    machine.position.set(xAt(x), desk + 0.022, zAt(y))
    // A successful pass exits through the rear of the plan.
    cart.position.set(
      0,
      desk + 0.038,
      zAt(drawing.entrance + (drawing.stop - drawing.entrance) * (1 - cos(t * pi)) * 0.5),
    )
    cart.visible = t < 1 || !!drawing.obstacle
    if (last === choice) return
    last = choice
    signs.forEach((m, k) => (m.visible = k === choice))
    screen((d, w, h) => {
      d.fillStyle = '#0c243a'
      d.fillRect(0, 0, w, h)
      d.fillStyle = choice ? sea : signal
      d.font = 'bold 112px Manrope,sans-serif'
      d.textAlign = 'center'
      d.fillText((drawing.clearance / 100).toFixed(1) + ' m', w / 2, h * 0.721)
      for (const k of [-1, 1]) {
        d.fillRect(w / 2 + 201 * k, 31, 6, h - 62)
        d.fillRect(w / 2 + 201 * k, h / 2, -47 * k, 6)
      }
    })
  }
}
