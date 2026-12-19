import type { Group } from 'three'
import {
  type Parts,
  type Workshop,
  type Point,
  pi,
  ink,
  brass,
  shell,
  lamp,
  seeded,
  cos,
  sin,
} from '../workshop'
import { type Act, display } from '../shop'
import { ease } from '../camera'
import { clearing, jade, cedar, copper, vermilion } from './forest'

const face: Point = [pi / 2, 0, 0]
const redwood = 0x652c21
const bindings = [0xd6a03f, 0x1e7d77, 0x384779, 0xb43922, 0xc9703a, 0x58999a, 0x7f2730, 0x556339, 0xad5c43]
function volume(p: Parts, h: number, w: number, index: number) {
  p.box(0, h / 2, 0, w, h, 0.384, bindings[index % bindings.length])
  p.box(0, h - 0.013, 0, w * 0.683, 0.022, 0.328, 0xdfc39a)
  p.box(0, 0.111, 0.203, w * 0.917, 0.029, 0.023, brass)
  p.box(0, h - 0.117, 0.201, w * 0.653, 0.069, 0.021, 0xe4c188)
}
function clock(p: Parts) {
  p.drum(0, 0, 0, 0.643, 0.454, redwood, 1, 32, face)
  p.drum(0, 0, 0.249, 0.608, 0.138, brass, 1, 32, face)
  p.drum(0, 0, 0.341, 0.548, 0.073, '#ffe5a7', 1, 32, face)
  for (let k = 0; k < 12; k++) {
    const a = (k * pi) / 6
    p.box(0.457 * sin(a), 0.457 * cos(a), 0.392, 0.031, k % 3 ? 0.071 : 0.123, 0.017, cedar, [0, 0, -a])
  }
  p.rod([0, 0, 0.417], [0.348, -0.071, 0.417], 0.027, ink)
  p.rod([0, 0, 0.417], [-0.136, 0.209, 0.417], 0.041, ink)
  p.drum(0, 0, 0.431, 0.047, 0.063, vermilion, 1, 12, face)
  p.glow(0, 0.129, 0.473, 1.799, 0xffba44, 0.283)
}
function fileSleeper(p: Parts) {
  p.shade(0, 0.002, 0.033, 0.804, 0.449)
  p.ball(-0.059, 0.166, 0, 0.376, 0.203, 0.239, 0xca722b)
  for (let j = 0; j < 3; j++) p.ball(-0.292 + j * 0.136, 0.287, 0.131, 0.033, 0.053, 0.047, cedar)
  p.ball(0.219, 0.209, 0.067, 0.193, 0.165, 0.198, 0xe18e31)
  for (const s of [-1, 1]) {
    p.drum(0.22 + s * 0.113, 0.355, 0.039, 0.091, 0.173, copper, 0, 3)
    p.ball(0.219 + 0.081 * s, 0.177, 0.214, 0.089, 0.084, 0.066, shell)
    p.rod([0.219 + 0.054 * s, 0.245, 0.266], [0.219 + 0.104 * s, 0.259, 0.233], 0.016, ink)
  }
  p.ball(0.219, 0.185, 0.287, 0.027, 0.019, 0.017, ink)
  for (let i = 0; i < 9; i++) {
    const a = (k: number): Point => [
      -0.377 + 0.286 * sin(k * 0.296),
      0.094,
      0.147 + 0.198 * sin((k * pi) / 9),
    ]
    p.rod(a(i), a(i + 1), 0.054, i > 6 ? shell : 0xde8425)
  }
}
function shelves(p: Parts) {
  const rand = seeded(457)
  clearing(p, 189)
  p.shade(0.006, 0.119, -0.119, 5.074, 3.489)
  p.box(0, 1.863, -1.425, 4.523, 3.564, 0.633, redwood)
  for (const side of [-1, 1]) {
    const stack = p.at(side * 1.746, 0, -0.863)
    for (let j = 0; j < 5; j++) {
      stack.box(0, 0.275 + 0.812 * j, -0.142, 1.249, 0.093, 0.947, copper)
      stack.box(0, 0.252 + 0.812 * j, 0.333, 1.196, 0.04, 0.031, brass)
      if (j === 4) break
      let x = -0.467
      for (let k = 0; k < 8 && x < 0.439; k++) {
        const w = 0.114 + 0.107 * rand()
        const book = stack.at(x + w / 2, 0.323 + 0.812 * j, 0.025, 0)
        volume(book, 0.391 + 0.326 * rand(), w, k + 4 * j + (side === 1 ? 1 : 0))
        x += w + 0.018
        if (x > 0.229) break
      }
      stack.box(0, 0.965 + 0.812 * j, 0.205, 0.995, 0.033, 0.044, lamp)
      stack.glow(0.009, 0.879 + 0.812 * j, 0.334, 1.026, 0xff923a, 0.571)
    }
    for (const x of [-0.561, 0.562]) {
      stack.box(x, 1.796, 0.26, 0.108, 3.336, 0.254, cedar)
      stack.box(x, 1.819, 0.392, 0.031, 3.17, 0.029, brass)
      stack.drum(x, 3.522, 0.261, 0.103, 0.146, copper)
    }
    stack.box(0, 3.601, -0.153, 1.293, 0.166, 1.351, redwood)
    stack.box(0, 3.676, -0.143, 1.217, 0.037, 1.285, brass)
    stack.box(0, 3.757, -0.125, 1.073, 0.123, 1.147, copper)
    stack.box(side * 0.566, 1.877, -0.199, 0.102, 3.318, 1.159, 0x91412c)
    const step = p.at(side * 2.031, 0.124, 0.54, -side * 0.126)
    for (let j = 0; j < 4; j++) {
      const book = step.at(0, 0.069 + j * 0.122, 0, 0.123 * cos(j * 2))
      book.box(0, 0, 0, 0.612, 0.119, 0.411, bindings[(j + 5) % 9])
      book.box(0.012, 0, 0.013, 0.585, 0.064, 0.411, shell)
    }
    if (side > 0) fileSleeper(step.at(0.034, 0.486, 0.093, -0.274, 0.961))
    else {
      const lampstand = step.at(0.011, 0.513, -0.013)
      lampstand.drum(0, 0.064, 0, 0.22, 0.103, brass, 0.55)
      lampstand.drum(0, 0.41, 0, 0.048, 0.797, brass)
      lampstand.drum(0, 0.681, 0, 0.114, 0.139, redwood)
      lampstand.drum(0, 0.852, 0, 0.313, 0.181, lamp, 0.411, 10)
      lampstand.drum(0, 0.978, 0, 0.379, 0.321, jade, 0.586, 10)
      lampstand.drum(0, 1.143, 0, 0.229, 0.046, brass, 1, 10)
      lampstand.glow(0.021, 0.774, 0.156, 1.752, 0xffb14a, 1.05)
    }
  }
  p.soft(0, 2.466, -0.667, 2.31, 2.854, 1.188, cedar)
  p.drum(0, 3.417, -0.714, 0.992, 0.991, copper, 1, 24, face)
  p.drum(0, 3.41, -0.223, 0.872, 0.249, redwood, 1, 24, face)
  for (let k = 0; k < 15; k++)
    p.ball(0.798 * cos((k * pi) / 14), 3.411 + 0.819 * sin((k * pi) / 14), -0.062, 0.036, 0.043, 0.031, lamp)
  clock(p.at(0, 3.503, -0.099))
  p.soft(0, 2.641, -0.024, 2.365, 0.59, 0.38, redwood)
  p.sign(0, 2.632, 0.179, 2.278, 0.518, '山 城 書 庫', '#553028', '#ffdc8d')
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 3; k++) {
      const drawer = p.at((k - 1) * 0.711, 1.343 + 0.399 * j, -0.017)
      drawer.box(0, 0, 0, 0.681, 0.369, 0.148, k % 2 ? copper : 0xaf5032)
      drawer.box(0, 0.048, 0.111, 0.414, 0.152, 0.033, brass)
      drawer.box(0, 0.05, 0.133, 0.359, 0.098, 0.021, shell)
      drawer.box(0, 0.051, 0.147, 0.232, 0.023, 0.009, cedar)
      drawer.drum(0, -0.085, 0.127, 0.055, 0.109, brass, 1, 10, face)
    }
  p.box(0, 0.586, -0.277, 3.441, 0.96, 1.86, redwood)
  p.soft(0, 1.066, -0.043, 3.586, 0.197, 1.779, copper)
  p.box(0, 1.142, 0.075, 3.396, 0.08, 1.477, 0xb96a31)
  p.soft(0, 0.527, 0.496, 3.32, 0.806, 0.491, cedar)
  for (let j = 0; j < 3; j++) p.box((j - 1) * 1.048, 0.756, 0.671, 1.031, 0.638, 0.227, ink)
  for (const s of [-1, 1]) {
    p.box(s * 1.731, 0.565, 0.643, 0.206, 0.932, 0.249, copper)
    p.box(s * 1.734, 0.56, 0.779, 0.046, 0.837, 0.036, brass)
  }
  p.spill(0.147, 0.125, 1.196, 3.148, 1.084)
}

export function library(kit: Workshop, floor: Group): Act {
  kit.build(floor, shelves, true)
  const drawers = [0, 1, 2].map((i) => {
    const x = (i - 1) * 1.048
    const drawer = kit.moving(floor, (p) => {
      p.box(0, -0.042, -0.417, 0.916, 0.183, 0.812, cedar)
      p.box(0, 0, 0, 0.989, 0.59, 0.143, 0xa24924)
      p.sign(0, 0.044, 0.082, 0.472, 0.258, 'R' + (i + 1), '#ffdda1', '#5e2318')
      p.box(0, -0.163, 0.129, 0.286, 0.058, 0.107, brass)
      for (let k = 0; k < 8; k++)
        p.box(0, 0.141, -0.188 - k * 0.068, 0.827, 0.269, 0.06, k % 2 ? 0xd2ab68 : shell)
    })
    const card = kit.moving(floor, (p) => {
      p.box(0, 0, 0, 1.137, 1.172, 0.065, 0xead496)
      p.box(0, 0.599, 0, 0.457, 0.136, 0.057, [vermilion, jade, 0x17856e][i])
    })
    const label = display(card, 0, 0, 0.035, 1.085, 1.139, 272)
    label((d, w, h) => {
      d.fillStyle = '#ffefc2'
      d.fillRect(0, 0, w, h)
      d.strokeStyle = '#be8a51'
      d.lineWidth = 4
      d.strokeRect(5, 5, w - 10, h - 10)
      d.fillStyle = '#934027'
      d.font = '800 46px Manrope,sans-serif'
      d.textAlign = 'center'
      d.fillText('R' + (i + 1), w / 2, 65)
      d.fillStyle = '#362b29'
      d.font = '800 87px Manrope,sans-serif'
      d.fillText(i ? 'FRI' : 'WED', w / 2, 161, w - 28)
      for (const [j, pass] of [i !== 0, i === 2].entries()) {
        const x = w / 2 + (j - 0.5) * 84
        d.strokeStyle = pass ? '#07735d' : '#b23724'
        d.lineWidth = 10
        d.lineCap = 'round'
        d.lineJoin = 'round'
        d.beginPath()
        if (pass) {
          d.moveTo(x - 20, 222)
          d.lineTo(x - 3, 237)
          d.lineTo(x + 19, 204)
        } else {
          d.moveTo(x - 15, 206)
          d.lineTo(x + 15, 236)
          d.moveTo(x + 15, 206)
          d.lineTo(x - 15, 236)
        }
        d.stroke()
      }
    })
    drawer.position.set(x, 0.747, 0.884)
    return { x, drawer, card }
  })
  return (choice, t) => {
    const pop = ease(Math.min(1, Math.max(0, (t - 0.104) * 2.272)))
    drawers.forEach(({ x, drawer, card }, i) => {
      const move = i === choice ? ease(Math.min(t * 2.16, 1)) : 0
      drawer.position.z = 0.871 + 0.634 * move
      card.visible = i === choice && pop > 0.001
      card.scale.setScalar(0.546 + pop * 0.649)
      card.position.set(x, 0.911 + 0.982 * pop, drawer.position.z - 0.191)
      card.rotation.set(-0.568 * (1 - pop) - 0.077, -x * 0.067, -x * 0.088)
    })
  }
}
