import type { Group } from 'three'
import {
  type Parts,
  type Workshop,
  type Point,
  pi,
  tau,
  ink,
  brass,
  shell,
  light,
  lamp,
  sin,
} from '../workshop'
import { type Act, display } from '../shop'
import { person } from '../base'
import { ease } from '../camera'
import { delays, dispatch } from '../../delivery/limits'
import { clearing, slate, gold, jade, cedar, copper, vermilion } from './forest'
const face: Point = [pi / 2, 0, 0]
const mint = '#83ffe1'
const cinnabar = '#ff6136'
const wheat = 0xecd0a3

function parcel(p: Parts, n: number) {
  p.box(0, 0.222, 0, 0.591, 0.437, 0.549, n % 2 ? 0xda8d4a : 0xc87843)
  p.box(0, 0.222, 0, 0.092, 0.447, 0.566, shell)
  p.box(0, 0.228, 0, 0.598, 0.062, 0.557, brass)
  p.box(0.161, 0.33, 0.279, 0.164, 0.117, 0.017, shell)
  for (let j = 0; j < 4; j++) p.box(0.102 + 0.034 * j, 0.335, 0.289, 0.013, 0.073, 0.006, ink)
}
function depot(p: Parts) {
  clearing(p, 351)
  p.shade(0, 0.124, 0.017, 5.174, 3.24)
  const barn = p.at(-0.119, 0, -0.993)
  barn.box(0, 1.485, 0, 4.31, 2.798, 1.722, 0xab4930)
  barn.box(0, 1.321, 0.818, 4.326, 0.344, 0.161, 0xd76c3a)
  for (let j = 0; j < 4; j++) barn.box(0, 0.347 + j * 0.554, 0.861, 4.308, 0.041, 0.057, copper)
  for (const side of [-1, 1]) {
    barn.box(side * 2.163, 1.461, 0, 0.103, 2.792, 1.945, cedar)
    for (const k of [-1, 0, 1]) {
      const window = barn.at(side * 2.225, 2.014, 0.579 * k, (side * pi) / 2)
      window.box(0, 0, 0, 0.477, 1.175, 0.06, slate)
      for (const j of [0, 1, 2]) window.box(0, 0.344 * (j - 1), 0.045, 0.393, 0.31, 0.053, lamp)
      window.glow(0.02, 0.066, 0.101, 0.934, 0xffae4f, 0.511)
    }
    const angle = -side * 0.409
    const roof = barn.at(0, 3.717, 0, [0, 0, angle])
    roof.box(side * 1.223, 0, 0, 2.566, 0.142, 2.203, slate)
    roof.box(side * 1.221, -0.053, 1.106, 2.575, 0.174, 0.146, jade)
    roof.box(side * 1.221, -0.138, 1.107, 2.55, 0.063, 0.15, gold)
    for (let j = 0; j < 10; j++) roof.box(side * (0.166 + j * 0.253), 0.08, 0, 0.051, 0.089, 2.267, 0x406578)
    barn.rod([0, 3.934, 0], [side * 2.204, 2.719, 0], 0.044, ink)
  }
  for (let i = 0; i < 6; i++) barn.box(0, 2.917 + 0.137 * i, 0.001, 3.811 - 0.636 * i, 0.151, 1.879, cedar)
  barn.rod([0, 3.781, -1.14], [0, 3.781, 1.144], 0.137, jade)
  barn.soft(0, 3.456, 1.352, 2.364, 0.68, 0.303, cedar)
  barn.sign(0, 3.456, 1.513, 2.291, 0.577, '山 城 宅 配', '#a53e28', '#fff3c2')
  for (const s of [-1, 1]) barn.box(s * 0.761, 3.316, 1.102, 0.087, 0.217, 0.543, cedar)
  barn.box(0, 3.794, 1.321, 2.212, 0.083, 0.316, brass)
  barn.box(0, 2.739, 0.974, 4.578, 0.159, 0.962, slate)
  barn.box(0, 2.703, 1.439, 4.412, 0.121, 0.088, brass)
  barn.box(0, 2.668, 1.482, 4.213, 0.049, 0.051, lamp)
  for (let j = 0; j < 4; j++) barn.glow((j - 1.5) * 1.081, 2.707, 1.523, 1.247, 0xff9933, 0.656)
  barn.box(0, 1.919, 0.949, 3.851, 1.343, 0.247, cedar)
  barn.soft(0, 1.919, 1.117, 3.779, 1.237, 0.144, brass)
  barn.soft(0, 1.919, 1.196, 3.669, 1.157, 0.134, ink)
  for (let i = 0; i < 3; i++) {
    const gate = barn.at((i - 1) * 1.298, 0, 0.941)
    gate.box(0, 0.742, 0.017, 1.184, 1.267, 0.201, slate)
    for (let k = 0; k < 6; k++)
      gate.box(0, 0.252 + k * 0.167, 0.134, 1.034, 0.159, 0.093, k % 2 ? 0x726d65 : 0x837a6e)
    for (let k = 0; k < 4; k++) gate.box((k - 1.5) * 0.242, 0.96, 0.185, 0.213, 0.114, 0.049, light)
    gate.box(0, 0.181, 0.301, 1.165, 0.161, 0.538, cedar)
  }
  for (const s of [-1, 1]) {
    barn.box(2.041 * s, 1.407, 1.136, 0.169, 2.488, 0.265, wheat)
    for (let i = 0; i < 3; i++)
      barn.box(2.041 * s, 0.352 + 0.213 * i, 1.284, 0.174, 0.101, 0.039, ink, [0, 0, 0.34])
    barn.glow(s * 1.944, 1.478, 1.363, 0.944, 0xffaf57, 0.668)
  }
  p.box(0, 0.109, 0.951, 4.307, 0.085, 1.031, 0x50525b)
  for (let j = 0; j < 9; j++) p.box((j - 4) * 0.462, 0.164, 1.391, 0.259, 0.025, 0.044, shell)
  p.spill(0.017, 0.168, 1.052, 3.829, 0.821, 0xff9c33)
  for (let j = 0; j < 4; j++)
    parcel(p.at(-2.08 + (j % 2) * 0.513, 0.158 + Math.floor(j / 2) * 0.381, 0.861, 0.148, 0.853), j)
  parcel(p.at(-1.863, 0.902, 0.825, -0.218, 0.754), 2)
  person(p.at(-1.312, 0.172, 1.293, 0.549), jade, true)
  const pole = p.at(1.988, 0.143, 1.08)
  pole.drum(0, 0.284, 0, 0.126, 0.593, ink, 0.919, 10)
  pole.drum(0, 0.793, 0, 0.047, 0.712, brass, 1, 10)
  pole.soft(0, 1.323, 0, 0.484, 1.049, 0.398, ink)
  for (const y of [1.115, 1.538]) {
    pole.drum(0, y, 0.226, 0.19, 0.139, 0x3b484e, 1, 16, face)
    pole.drum(0, y, 0.296, 0.143, 0.029, ink, 1, 16, face)
    pole.soft(0, y + 0.181, 0.281, 0.413, 0.049, 0.238, slate)
  }
  pole.drum(0, 1.908, 0, 0.096, 0.172, brass)
  pole.ball(0, 2.04, 0, 0.101, 0.102, 0.101, light)
}
function van(p: Parts) {
  p.shade(0, 0.024, 0, 2.383, 0.989)
  p.soft(0, 0.224, 0, 2.027, 0.199, 0.722, ink)
  p.soft(-0.391, 0.659, 0, 1.424, 0.833, 0.835, wheat)
  p.soft(-0.391, 1.074, 0, 1.466, 0.101, 0.863, 0xf9dbaa)
  p.soft(0.683, 0.598, 0, 0.684, 0.742, 0.731, gold)
  p.soft(0.971, 0.441, 0, 0.438, 0.391, 0.733, 0xe88323)
  p.soft(1.171, 0.287, 0, 0.169, 0.111, 0.801, 0xb7b29d)
  p.soft(0.68, 0.955, 0, 0.767, 0.105, 0.771, gold)
  p.box(1.045, 0.735, 0, 0.056, 0.264, 0.573, slate, [0, 0, 0.063])
  for (let k = 0; k < 3; k++) p.box(1.202, 0.398 + k * 0.06, 0, 0.025, 0.035, 0.328, ink)
  for (const s of [-1, 1]) {
    const cab = p.at(0.697, 0.737, s * 0.369)
    cab.box(0, 0, 0, 0.484, 0.244, 0.022, slate)
    cab.box(0.038, -0.027, 0.013 * s, 0.027, 0.149, 0.021, 0x769eae, [0, 0, -0.536])
    cab.box(-0.169, -0.207, 0.034 * s, 0.119, 0.036, 0.049, cedar)
    cab.rod([0.171, 0.026, 0], [0.223, 0.021, s * 0.131], 0.016, slate)
    cab.soft(0.235, 0.032, 0.172 * s, 0.099, 0.156, 0.08, ink)
    p.drum(1.189, 0.487, 0.281 * s, 0.096, 0.072, light, 1, 10, [0, 0, pi / 2])
    p.glow(1.286, 0.506, 0.28 * s, 0.594, 0xffc45e, 0.916)
    const side = p.at(-0.421, 0.712, 0.433 * s, s === 1 ? 0 : pi)
    side.box(0, 0, 0, 1.284, 0.294, 0.037, vermilion)
    side.drum(0, 0, 0.036, 0.275, 0.057, vermilion, 1, 12, face)
    side.box(0, 0, 0.067, 0.339, 0.237, 0.033, shell)
    for (const k of [-1, 1]) side.rod([k * 0.139, 0.081, 0.101], [0, -0.033, 0.101], 0.016, vermilion)
    side.box(0, -0.217, 0.014, 1.304, 0.045, 0.033, 0xe97b35)
    for (const x of [-0.745, 0.787]) {
      p.drum(x, 0.206, s * 0.341, 0.217, 0.151, ink, 1, 16, face)
      p.drum(x, 0.206, s * 0.426, 0.117, 0.051, 0xa5a293, 1, 12, face)
      p.drum(x, 0.206, s * 0.461, 0.07, 0.033, slate, 1, 8, face)
    }
  }
}
export function freight(kit: Workshop, floor: Group): Act {
  kit.build(floor, depot, true)
  const truck = kit.moving(floor, van)
  const lights = [mint, cinnabar].map((tint, i) =>
    kit.moving(floor, (p) => {
      p.drum(1.988, i ? 1.681 : 1.258, 1.397, 0.146, 0.072, tint, 1, 16, face)
      p.glow(1.991, i ? 1.681 : 1.258, 1.49, 1.259, i ? 0xff5932 : 0x3dffbc, 1.691)
    }),
  )
  const panel = display(floor, -0.119, 1.921, 0.284, 3.514, 1.031, 700)
  let previous = -1
  return (choice, t) => {
    const delay = delays[choice]
    const { late, returned } = dispatch(0, delay)
    const u = ease(t)
    truck.position.set(-0.246 + 0.688 * u, 0.161 + 0.011 * Math.abs(sin(6 * pi * u)), 0.949)
    lights[0].visible = returned
    lights[1].visible = !returned
    const n = Math.min(13, Math.floor(34 * t))
    if (previous === n + choice * 14) return
    previous = n + choice * 14
    panel((d, w, h) => {
      d.fillStyle = '#142b39'
      d.fillRect(0, 0, w, h)
      d.font = '800 54px Manrope,sans-serif'
      d.textAlign = 'left'
      d.fillStyle = '#ffe2a1'
      d.fillText('T1', 28, 74)
      d.textAlign = 'center'
      d.fillText('+' + delay, 286, 74)
      d.fillStyle = returned ? mint : cinnabar
      d.fillText('↩', 495, 74)
      d.fillText(returned ? '✓' : '×', 593, 74)
      for (let i = 0; i < 13; i++) {
        const x = (i + 0.5) * 50 + 24
        const tint = i < n ? (late[i] ? cinnabar : mint) : '#7f908d'
        d.fillStyle = tint
        d.font = '800 30px Manrope,sans-serif'
        d.fillText(String(i + 1), x, 177)
        d.beginPath()
        d.arc(x, 118, 14, 0, tau)
        d.fill()
        if (i < n && late[i]) {
          d.fillStyle = '#44120c'
          d.font = '800 33px sans-serif'
          d.fillText('×', x, 129)
        }
      }
    })
  }
}
