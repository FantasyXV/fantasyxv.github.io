import type { Group } from 'three'
import {
  type Workshop,
  type Parts,
  type Point,
  pi,
  tau,
  sin,
  cos,
  ink,
  brass,
  shell,
  light,
  lamp,
  flame,
} from '../workshop'
import { lantern, pot, type Act } from '../shop'
import { person } from '../base'
import { clearing, slate, gold, jade, cedar, copper, vermilion } from './forest'
import { ease } from '../camera'

const face: Point = [pi / 2, 0, 0]
const cyan = '#92fffc'
const steel = 0x2c4153
// A switchback trail ends at the timber ranger's hut.
function lodge(p: Parts) {
  clearing(p, 298)
  const hut = p.at(0.731, 0, -0.914)
  hut.shade(0, 0.117, 0.187, 3.346, 3.459)
  hut.box(0, 1.424, 0, 2.822, 2.718, 1.977, cedar)
  for (let k = 0; k < 13; k++) {
    const y = 0.212 + k * 0.213
    hut.box(0, y, 0.914, 2.975, 0.19, 0.287, k % 2 ? 0xb6642f : 0xa95524)
    for (const s of [-1, 1]) hut.box(1.39 * s, y, 0, 0.119, 0.191, 2.022, 0xac5629)
  }
  for (let k = 0; k < 7; k++)
    hut.box(0, 2.89 + 0.161 * k, 0.197, 2.874 - k * 0.382, 0.16, 1.573, k % 2 ? cedar : copper)
  for (const s of [-1, 1]) {
    const beam = hut.at(0, 4.055, 0, [0, 0, -s * 0.661])
    beam.box(1.101 * s, 0, 0.111, 2.438, 0.143, 2.674, jade)
    beam.box(1.161 * s, -0.062, 1.479, 2.346, 0.199, 0.144, cedar)
    beam.box(1.16 * s, -0.025, 1.564, 2.352, 0.052, 0.045, brass)
    for (let j = 0; j < 12; j++) {
      beam.rod([0, 0.072, -1.173 + j * 0.237], [s * 2.354, 0.072, -1.173 + j * 0.237], 0.043, 0x3e9685)
    }
    beam.box(1.172 * s, -0.144, 1.398, 2.249, 0.049, 0.046, lamp)
    beam.glow(1.659 * s, -0.166, 1.416, 1.153, 0xffac35, 0.882)
    hut.box(s * 1.324, 1.48, 1.149, 0.151, 2.702, 0.214, cedar)
    hut.rod([s * 1.324, 2.275, 1.166], [s * 0.531, 3.294, 1.166], 0.083, cedar)
  }
  hut.rod([0, 4.115, -1.36], [0, 4.115, 1.716], 0.122, 0x278777)
  hut.rod([0, 4.115, 1.717], [0, 4.115, 1.853], 0.123, brass)
  hut.drum(0, 3.42, 1.058, 0.312, 0.178, brass, 1, 20, face)
  hut.drum(0, 3.42, 1.162, 0.261, 0.105, lamp, 1, 20, face)
  for (const a of [0, pi / 2]) hut.box(0, 3.42, 1.238, 0.547, 0.045, 0.061, cedar, [0, 0, a])
  hut.glow(0, 3.46, 1.301, 1.69, 0xffa635, 0.94)
  hut.box(0.286, 1.234, 1.119, 1.357, 2.009, 0.184, slate)
  hut.box(0.287, 1.179, 1.227, 1.124, 1.915, 0.087, jade)
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++)
      hut.box(0.065 + 0.433 * j, 1.295 + 0.424 * i, 1.285, 0.382, 0.368, 0.056, light)
  hut.box(0.293, 1.013, 1.321, 1.173, 0.046, 0.109, cedar)
  hut.box(0.26, 0.61, 1.294, 0.78, 0.467, 0.075, 0x195e56)
  hut.drum(0.694, 0.884, 1.364, 0.071, 0.146, brass, 1, 8, face)
  hut.glow(0.286, 1.529, 1.38, 1.834, 0xff9c27, 0.749)
  hut.soft(0.063, 2.623, 1.327, 2.113, 0.604, 0.118, cedar)
  hut.sign(0.063, 2.623, 1.399, 2.043, 0.537, '守 山 屋', '#482c25', '#fff4ba')
  hut.box(0.242, 0.15, 1.536, 1.515, 0.182, 0.872, 0xbaa180)
  hut.box(0.242, 0.141, 1.957, 1.553, 0.132, 0.056, brass)
  hut.spill(0.414, 0.128, 2.116, 2.371, 0.965)
  lantern(hut.at(-0.771, 1.856, 1.457, 0, 1.34), 0.37)
  const letter = hut.at(1.333, 0, 1.984)
  letter.box(0, 0.526, 0, 0.129, 0.898, 0.132, cedar)
  letter.soft(0, 1.027, 0, 0.49, 0.674, 0.445, vermilion)
  letter.soft(0, 1.337, 0, 0.577, 0.171, 0.541, vermilion)
  letter.box(0, 1.169, 0.231, 0.371, 0.074, 0.042, ink)
  letter.box(0, 0.908, 0.235, 0.213, 0.135, 0.029, shell)
  letter.box(0, 0.919, 0.252, 0.17, 0.024, 0.011, copper)
  for (const x of [-1.031, 0.866]) pot(hut.at(x, 0.087, 1.55, 0, 0.762), 38)
  const mount = p.at(-1.474, 0, 0.177)
  mount.shade(0, 0.116, 0, 2.075, 2.612)
  for (let j = 0; j < 3; j++) {
    const leg = mount.at(0, 0, 0, (2 * pi * j) / 3 - 0.161)
    leg.rod([0, 1.729, 0.103], [0, 0.187, 1.067], 0.097, steel)
    leg.rod([0, 1.644, 0.156], [0, 0.822, 0.684], 0.109, brass)
    leg.rod([0, 1.081, 0.082], [0, 0.637, 0.776], 0.041, slate)
    leg.drum(0, 0.203, 1.055, 0.114, 0.177, ink)
  }
  mount.drum(0, 1.366, 0, 0.147, 0.768, steel)
  mount.drum(0, 1.678, 0, 0.328, 0.167, brass)
  mount.drum(0, 1.897, 0, 0.225, 0.289, ink)
  mount.ball(0, 1.94, 0, 0.27, 0.271, 0.265, slate)
  for (let j = 0; j < 8; j++) {
    const pebble = p.at(-1.798 + j * 0.159, 0.113, 0.745 + 0.059 * sin(5 * j))
    pebble.ball(0, 0.017, 0, 0.074, 0.036, 0.063, j % 3 ? 0x897766 : brass, true)
  }
  const panel = mount.at(-0.416, 1.284, 0.491, 0, 0.772)
  panel.soft(0, 0, 0, 1.232, 0.78, 0.153, 0x31865a)
  panel.soft(-0.212, 0.021, 0.104, 0.442, 0.414, 0.127, 0x8699a7)
  panel.soft(-0.224, 0.025, 0.166, 0.337, 0.331, 0.044, ink)
  panel.sign(-0.224, 0.031, 0.193, 0.292, 0.24, '5', '#222c38', '#ffd686')
  for (let j = 0; j < 9; j++) panel.box(-0.469 + j * 0.078, 0.315, 0.112, 0.057, 0.105, 0.091, brass)
  for (let j = 0; j < 2; j++) panel.box(0.473, -0.187 + 0.34 * j, 0.131, 0.314, 0.301, 0.204, 0x8b94a1)
  for (let j = 0; j < 4; j++) panel.box(0.091, -0.236 + 0.123 * j, 0.117, 0.094, 0.089, 0.079, ink)
  panel.drum(0.281, 0.291, 0.126, 0.046, 0.047, light, 1, 6, face)
  panel.glow(0.281, 0.293, 0.164, 0.42, 0xb5ff8f)
  for (let i = 0; i < 8; i++) {
    const wire = (k: number): Point => [
      -0.48 - 0.283 * sin((k * pi) / 8),
      0.3 + 0.159 * k,
      -0.056 - (0.279 * k) / 8,
    ]
    panel.rod(wire(i), wire(i + 1), 0.072, 0xdf9846)
  }
}
function lens(p: Parts) {
  p.soft(0, -0.566, 0, 1.015, 0.249, 0.821, slate)
  p.soft(0, 0, 0, 1.842, 1.164, 0.827, 0x183a48)
  p.soft(0, 0, 0.243, 1.809, 1.138, 0.673, 0x299578)
  for (const x of [-0.756, 0.756])
    for (const y of [-0.414, 0.414]) {
      p.drum(x, y, 0.582, 0.066, 0.052, brass, 1, 10, face)
      p.drum(x, y, 0.609, 0.034, 0.014, ink, 1, 10, face)
    }
  p.soft(0.073, 0, 0.576, 1.211, 1.171, 0.092, steel)
  for (const [z, r, w, tint] of [
    [0.669, 0.566, 0.168, ink],
    [0.763, 0.565, 0.043, brass],
    [0.924, 0.538, 0.279, steel],
    [1.082, 0.553, 0.119, ink],
    [1.152, 0.523, 0.055, brass],
    [1.181, 0.451, 0.061, 0x13202c],
  ]) {
    p.drum(0.079, 0, z, r, w, tint, 1, 32, face)
  }
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24
    p.box(0.079 + 0.553 * sin(a), 0.553 * cos(a), 0.959, 0.051, 0.043, 0.203, ink, [0, 0, -a])
    if (j % 3 === 0)
      p.box(0.079 + 0.501 * sin(a), 0.501 * cos(a), 1.186, 0.022, 0.049, 0.021, shell, [0, 0, -a])
  }
  p.ball(0.079, 0, 1.219, 0.396, 0.396, 0.086, 0x06364b)
  p.drum(0.079, 0, 1.306, 0.278, 0.02, ink, 1, 24, face)
  p.ball(0.079, 0, 1.329, 0.159, 0.159, 0.067, 0x2670ae)
  p.ball(-0.094, 0.168, 1.325, 0.119, 0.088, 0.044, cyan)
  p.ball(0.211, -0.129, 1.357, 0.037, 0.033, 0.031, light)
  p.glow(-0.061, 0.146, 1.425, 1.043, 0x5efffc, 0.778)
  p.drum(-0.727, 0.133, 0.626, 0.072, 0.088, flame, 1, 12, face)
  p.glow(-0.727, 0.133, 0.676, 0.621, 0xff5724)
  for (let j = 0; j < 3; j++) p.box(-0.693, -0.073 - 0.081 * j, 0.592, 0.216, 0.036, 0.045, ink)
  p.soft(0, 0.583, 0, 0.605, 0.313, 0.522, steel)
  p.soft(0, 0.674, 0.264, 0.481, 0.078, 0.043, lamp)
  p.drum(-0.579, 0.612, 0.046, 0.214, 0.169, brass)
}

export function lookout(kit: Workshop, floor: Group): Act {
  kit.build(floor, lodge, true)
  const camera = kit.moving(floor, lens)
  camera.position.set(-1.474, 2.635, 0.177)
  const hikers = [jade, vermilion].map((color) =>
    kit.moving(floor, (p) => {
      const walker = p.at(0, 0, 0, -0.846, 1.43)
      person(walker, color, true, 0.82)
      walker.soft(0, 0.318, -0.118, 0.264, 0.269, 0.144, 0x925438)
      walker.box(0, 0.286, -0.197, 0.173, 0.066, 0.02, brass)
      walker.drum(0, 0.491, -0.126, 0.076, 0.341, gold, 1, 8, [0, 0, pi / 2])
    }),
  )
  const envelope = kit.moving(floor, (p) => {
    p.soft(0, 0, 0, 0.787, 0.555, 0.081, shell)
    for (const s of [-1, 1]) {
      p.rod([s * 0.351, 0.221, 0.049], [0, -0.032, 0.06], 0.02, vermilion)
      p.rod([s * 0.351, -0.225, 0.049], [s * 0.072, 0, 0.055], 0.014, brass)
    }
    p.drum(0, -0.026, 0.077, 0.083, 0.056, vermilion, 1, 12, face)
    p.glow(0.096, 0.197, -0.117, 1.707, 0xff8f36, 0.977)
  })
  const signals = [cyan, '#ff5323'].map((tint) =>
    kit.moving(floor, (p) => {
      p.drum(0, 0, 0, 0.113, 0.162, tint, 1, 12)
      p.ball(0, 0.088, 0, 0.112, 0.121, 0.112, tint)
      p.glow(0, 0.067, 0, 1.617, tint === cyan ? 0x46fff2 : 0xff5723, 1.628)
    }),
  )
  const hello = kit.moving(floor, (p) => {
    for (let j = 0; j < 5; j++) {
      p.ball(
        0.103 * (j - 2),
        [0.006, 0.101, -0.009, 0.017, 0.103][j],
        0,
        0.028,
        [0.127, 0.237, 0.318, 0.221, 0.136][j],
        0.031,
        cyan,
      )
    }
    p.glow(0, 0.03, 0.087, 1.132, 0x55ffc7, 0.719)
  })
  return (choice, t) => {
    const u = ease(Math.min(1, t * 1.47)),
      pop = ease(Math.max(0, Math.min(1, (t - 0.307) * 3.98)))
    camera.rotation.y = choice === 2 ? 0.02 + 0.414 * sin(t * pi * 2) : 0.776 - u * 0.443
    camera.rotation.x = choice === 2 ? 0.025 : 0.018 + 0.162 * u
    hikers.forEach((hiker, i) => {
      hiker.visible = choice === i
      hiker.position.set(1.834 - u * 1.147, 0.133 + 0.043 * Math.abs(sin(u * pi * 4)), 1.38 - 0.262 * u)
    })
    signals.forEach((led, i) => {
      led.visible = choice === i && pop > 0.063
      led.position.set(1.985, 1.504, 0.973)
      led.scale.setScalar(pop)
    })
    envelope.visible = choice === 1 && pop > 0.01
    envelope.scale.setScalar(pop)
    envelope.position.set(2.06, 1.584 + 0.555 * pop, 1.034)
    envelope.rotation.z = -0.137
    hello.visible = choice === 0 && pop > 0.01
    hello.position.set(0.349, 1.605, 1.127)
    hello.scale.set(pop, pop * (1 + 0.204 * sin(t * 25)), pop)
  }
}
