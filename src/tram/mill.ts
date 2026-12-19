import type { Group } from 'three'
import {
  type Parts,
  type Workshop,
  pi,
  lamp,
  light,
  flame,
  shell,
  ink,
  brass,
  enamel,
  brick,
} from './workshop.ts'
import { display, pavement, vent, type Act } from './shop.ts'
import { person } from './base.ts'
import { races } from './lab.ts'
import { moment } from '../line/model.ts'

const steel = 0x3c5e6e
const tin = 0x8dabae
const tile = 0x693140
const orange = 0xf58038
const alert = '#ff5127'
const ready = '#59ffbb'

function chimney(p: Parts, h: number) {
  p.drum(0, h / 2, 0, 0.318, h, brick, 0.766)
  for (let i = 0; i < 4; i++)
    p.drum(0, h * 0.954 - i * 0.383, 0, 0.254 + i * 0.007, 0.143, i % 2 ? 0xffdeb0 : tile)
  p.drum(0, h, 0, 0.278, 0.138, ink)
  p.drum(0, h + 0.081, 0, 0.18, 0.041, 0x191723)
  p.drum(0, h + 0.121, 0, 0.055, 0.08, alert)
  p.glow(0, h + 0.168, 0, 0.904, 0xff3517, 1.439)
  for (let i = 0; i < 8; i++) p.box(0, h - 0.249 - i * 0.254, 0.276, 0.147, 0.026, 0.058, ink)
  for (const x of [-0.096, 0.096]) p.box(x, h - 1.097, 0.282, 0.021, 1.895, 0.042, brass)
}

function factory(p: Parts) {
  pavement(p, 2)
  p.shade(0, 0.112, 0.12, 5.832, 2.895)
  p.box(-0.048, 1.227, -0.934, 4.473, 2.282, 1.39, brick)
  p.box(-0.048, 0.537, -0.847, 4.496, 1.034, 1.263, steel)
  p.box(-0.048, 1.085, -0.941, 4.635, 0.118, 1.538, tile)
  p.box(-0.048, 2.277, -0.925, 4.691, 0.196, 1.622, tile)
  p.box(-0.048, 2.327, -0.102, 4.641, 0.047, 0.054, brass)
  for (let i = 0; i < 4; i++) {
    const section = p.at(i * 1.123 - 1.733, 1.694, -0.224)
    section.box(0, 0.01, 0, 1.004, 0.936, 0.106, shell)
    section.box(0, 0, 0.044, 0.931, 0.839, 0.052, ink)
    for (let k = 0; k < 3; k++) {
      for (const s of [-1, 1])
        section.box(
          (k - 1) * 0.286,
          s * 0.171,
          0.076,
          0.233,
          0.292,
          0.022,
          s === 1 && k !== 2 ? lamp : 0x34636a,
        )
    }
    section.box(0, -0.454, 0.083, 1.034, 0.059, 0.183, brass)
    section.glow(0, 0.221, 0.121, 0.967, 0xff7832, 0.531)
    section.box(0.03, 0.922, -0.649, 0.949, 0.374, 1.319, 0x94463e)
    section.box(-0.101, 1.061, -0.65, 0.684, 0.219, 1.335, 0x70343a)
    section.box(-0.131, 1.176, -0.656, 0.58, 0.145, 1.347, ink)
    section.box(-0.103, 1.157, -0.667, 0.472, 0.224, 1.341, lamp)
    section.box(0.029, 1.228, -0.647, 1.243, 0.106, 1.591, 0x1a414d, [0, 0, -0.341])
    section.box(0.027, 1.224, 0.16, 1.246, 0.061, 0.034, tin, [0, 0, -0.341])
  }
  for (const s of [-1, 1]) {
    const wall = p.at(-0.048 + s * 2.286, 0, -0.82, (s * pi) / 2)
    wall.box(0, 1.714, 0, 1.282, 0.774, 0.064, ink)
    for (let i = -2; i <= 2; i++) wall.box(i * 0.237, 1.718, 0.041, 0.194, 0.606, 0.043, i % 2 ? light : tin)
    vent(wall.at(-0.023, 0.831, 0.131))
    wall.rod([-0.583, 0.14, 0.113], [-0.583, 2.368, 0.113], 0.058, steel)
  }
  chimney(p.at(-1.772, 0, -1.438), 4.56)
  chimney(p.at(-1.068, 0, -1.368), 4.103)
  // Illuminated flipboard above the line.
  p.soft(0.432, 2.548, 0.081, 2.83, 0.894, 0.429, steel)
  p.soft(0.432, 2.548, 0.206, 2.708, 0.797, 0.246, brass)
  p.soft(0.432, 2.548, 0.243, 2.636, 0.745, 0.216, ink)
  p.box(-1.992, 1.812, 0.071, 0.52, 1.837, 0.159, brass)
  p.sign(-1.992, 1.812, 0.154, 0.449, 1.744, '雙生工廠', '#173945', '#ffdc91', true)
  // Belt, mill and inspection tunnel.
  for (const x of [-2.175, -1.438, -0.143, 0.648, 1.397, 2.269]) {
    p.box(x, 0.384, 0.534, 0.143, 0.553, 0.582, ink)
    p.box(x, 0.149, 0.534, 0.198, 0.086, 0.72, tin)
  }
  p.box(0, 0.625, 0.537, 4.977, 0.212, 0.814, steel)
  for (let i = 0; i < 38; i++) p.drum(-2.388 + i * 0.129, 0.75, 0.54, 0.053, 0.769, tin, 1, 8, [pi / 2, 0, 0])
  p.box(0, 0.718, 0.953, 4.94, 0.072, 0.071, brass)
  for (let j = 0; j < 3; j++) {
    const x = -1.473 + j * 1.462
    for (let i = 0; i < 3; i++) p.box(x + i * 0.13, 0.588, 0.951, 0.051, 0.113, 0.035, lamp, [0, 0, 0.52])
  }
  p.soft(0.661, 1.236, 0.169, 0.788, 1.291, 0.394, steel)
  p.soft(0.666, 1.828, 0.536, 0.799, 0.313, 0.791, orange)
  p.box(0.656, 1.832, 0.931, 0.437, 0.123, 0.019, ink)
  p.box(0.656, 1.832, 0.946, 0.304, 0.056, 0.014, ready)
  p.box(0.661, 1.669, 0.549, 0.607, 0.044, 0.557, ink)
  p.spill(0.671, 0.818, 0.576, 1.348, 1.072, 0xff9533)
  const scan = p.at(1.385, 0.79, 0.535)
  scan.box(0, 0.326, -0.353, 0.38, 0.726, 0.088, enamel)
  scan.box(0, 0.626, 0, 0.489, 0.13, 0.776, steel)
  scan.box(0, 0.556, 0, 0.179, 0.027, 0.656, ready)
  scan.glow(0, 0.533, 0.149, 0.85, 0x31ffbc, 0.536)
  for (let i = 0; i < 2; i++) p.box(1.903 + i * 0.258, 0.86, 0.54, 0.12, 0.111, 0.674, 0x995234)
  p.box(-2.236, 0.864, 0.966, 0.079, 0.241, 0.071, ink)
  p.drum(-2.236, 0.971, 0.977, 0.09, 0.062, tin)
  person(p.at(-0.626, 0.119, 1.268, 2.678), 0xf18a29, true)
}

export function mill(kit: Workshop, stage: Group): Act {
  kit.build(stage, factory, true)
  const counter = display(stage, 0.432, 2.548, 0.36, 2.519, 0.659)
  const spindle = kit.moving(stage, (p) => {
    p.drum(0, 0.242, 0, 0.098, 0.383, tin)
    p.drum(0, 0.051, 0, 0.229, 0.156, ink)
    p.drum(0, -0.022, 0, 0.225, 0.045, brass)
  })
  const blocked = kit.moving(stage, (p) => {
    p.drum(0, 0, 0, 0.076, 0.161, alert)
    p.glow(0, 0.014, 0, 0.724, 0xff3718, 2.21)
  })
  blocked.position.set(-2.236, 1.076, 0.977)
  const crates = Array.from({ length: 8 }, (_, i) =>
    kit.moving(stage, (p) => {
      p.shade(0, -0.148, 0, 0.429, 0.39)
      p.box(0, 0, 0, 0.303, 0.283, 0.292, i === 4 ? 0xffbd52 : orange)
      p.box(0, 0.131, 0, 0.066, 0.034, 0.311, 0xffe3a1)
      p.box(0.037, 0, 0.152, 0.128, 0.088, 0.018, shell)
      p.box(0.029, 0.016, 0.166, 0.099, 0.019, 0.018, ink)
    }),
  )
  let last = ''
  return (choice, progress) => {
    const run = races[choice]
    const clock = progress * run.duration
    const { done, stations } = moment(run, clock)
    crates.forEach((box, i) => {
      box.visible = i < done
      const col = (i % 2) * 0.355
      box.position.set(1.904 + col, 1.059 + Math.floor(i / 4) * 0.289, i % 4 < 2 ? 0.348 : 0.711)
    })
    const hold = stations[0].some((unit) => unit.state === 'held')
    blocked.visible = hold
    let drop = 0
    stations.forEach((area, k) =>
      area.forEach(({ id, slot, progress }) => {
        const box = crates[id - 1]
        box.visible = true
        let x: number,
          z = 0.62
        if (k === 0) x = -2.403 + 0.419 * (slot + progress)
        else if (k === 1) {
          x = -0.407 + (slot % 2) * 0.347
          z = slot >= 2 ? 0.352 : 0.72
        } else if (k === 2) {
          x = 0.661
          drop = Math.sin(pi * progress)
        } else x = 1.118 + 0.492 * progress
        box.position.set(x, 0.957, z)
      }),
    )
    spindle.position.set(0.661, 1.395 - 0.228 * drop, 0.604)
    const now = Math.floor(clock * 10) / 10
    const key = now + '-' + done + '-' + choice
    if (last === key) return
    last = key
    counter((d, w, h) => {
      d.fillStyle = '#0d1e28'
      d.fillRect(0, 0, w, h)
      d.font = 'bold 80px Manrope, sans-serif'
      d.fillStyle = done === 8 ? ready : lamp
      d.fillText(now.toFixed(1) + ' s', 23, 0.721 * h, 245)
      d.textAlign = 'right'
      d.fillText(done + ' / 8', w - 23, 0.721 * h, 181)
      d.fillStyle = hold ? alert : ready
      d.fillRect(w * 0.563, h * 0.115, 6, h * 0.77)
    })
  }
}
