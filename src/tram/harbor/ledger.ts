import { sash } from './quay'
import type { Group } from 'three'
import { type Parts, type Workshop, ink, brass, pi, tau, light, lamp, flame, sin } from '../workshop'
import { display, pot, type Act } from '../shop'
import { person } from '../base'
import { ease } from '../camera'
import { wharf, blue, coral, deep, salt, cedar, bulbRow } from './quay'
import { sales, lots } from '../../ledger/lots'

const face: [number, number, number] = [pi / 2, 0, 0]
const stone = 0xc78a57
const edge = 0x822f22
const accents = [0xe55839, 0x2dad95, 0xe8a635]
const xAt = (i: number) => (i - 1) * 1.056 - 0.417

function clock(p: Parts) {
  p.drum(0, 0, 0, 0.612, 0.468, deep, 1, 36, face)
  p.drum(0, 0, 0.286, 0.563, 0.144, brass, 1, 36, face)
  p.drum(0, 0, 0.382, 0.488, 0.072, '#ffe9a9', 1, 36, face)
  for (let j = 0; j < 12; j++) {
    const tick = p.at(0, 0, 0.427, [0, 0, (j * pi) / 6])
    tick.box(0, 0.412, 0, 0.034, j % 3 ? 0.072 : 0.113, 0.01, blue)
  }
  p.rod([0, 0, 0.448], [0.293, 0.152, 0.448], 0.023, blue)
  p.rod([0, 0, 0.459], [-0.131, 0.203, 0.459], 0.03, blue)
  p.drum(0, 0, 0.47, 0.041, 0.032, coral, 1, 10, face)
}

function office(p: Parts) {
  wharf(p, 945)
  for (const s of [-1, 1]) {
    const side = p.at(s * 2.36, 1.769, -0.945, (s * pi) / 2)
    sash(side.at(0, 0.44, 0, 0, 0.831), 4, 2)
    sash(side.at(0, -0.647, 0, 0, 0.831), 4, 2, false)
    const rear = p.at(s * 1.224, 1.944, -1.791, pi)
    sash(rear, 4, 3)
  }
  for (const x of [-2.379, 2.379]) p.box(x, 1.41, -1.697, 0.093, 2.836, 0.099, cedar)
  p.shade(-0.096, 0.102, 0.056, 6.006, 3.965)
  p.box(0, 1.626, -0.95, 4.702, 3.154, 1.666, stone)
  p.box(0, 2.002, -0.102, 4.667, 2.049, 0.094, edge)
  p.box(-0.253, 2.081, -0.026, 2.813, 1.482, 0.185, brass)
  p.box(-0.253, 2.064, 0.084, 2.711, 1.384, 0.072, deep)
  for (const s of [-1, 1]) {
    const wing = p.at(s * 1.927, 0, -0.101)
    wing.box(0, 2.248, 0, 0.579, 1.254, 0.17, blue)
    for (const j of [-1, 0, 1]) {
      wing.box(0, 2.348 + j * 0.263, 0.088, 0.432, 0.218, 0.037, j === 0 ? light : lamp)
      wing.box(0, 2.348 + j * 0.263, 0.116, 0.023, 0.243, 0.032, cedar)
    }
    wing.glow(0, 2.36, 0.138, 0.911, 0xff9a31, 0.5)
    const post = p.at(s * 2.238, 0.103, 0.068)
    post.drum(0, 1.543, 0, 0.156, 2.748, salt, 1, 12)
    for (const y of [0.196, 0.35, 2.779, 2.951]) post.drum(0, y, 0, 0.194, 0.111, brass, 1, 12)
    post.box(0, 0.127, 0, 0.449, 0.224, 0.427, cedar)
  }
  p.soft(0, 2.992, -0.791, 4.936, 0.171, 2.231, cedar)
  p.box(0, 3.101, -0.825, 5.051, 0.088, 2.374, brass)
  p.drum(0, 3.286, -0.764, 1.773, 0.527, blue, 0.836, 4, pi / 4)
  for (const s of [-1, 1]) {
    const roof = p.at(s * 1.824, 3.342, -0.795)
    roof.box(0, 0, 0, 1.093, 0.505, 1.864, blue)
    roof.soft(0, 0.3, 0, 1.192, 0.178, 1.952, deep)
    roof.rod([0, 0.36, 0.143], [0, 0.978, 0.143], 0.036, brass)
    roof.ball(0, 0.962, 0.143, 0.081, 0.086, 0.081, flame)
    roof.glow(0, 0.957, 0.143, 0.833, 0xff912c)
    roof.sign(0, 0, 0.945, 0.936, 0.379, s < 0 ? '持 股' : '帳 本', '#802a26', '#ffde94')
  }
  clock(p.at(0, 3.657, 0.391))
  for (let i = 0; i < 2; i++) bulbRow(p.at((i ? 1 : -1) * 1.423, 2.989, 0.343), 1.926, 9)
  // Walnut counter and three graduated chip trays.
  p.soft(-0.014, 0.542, 0.492, 4.786, 0.906, 1.621, cedar)
  p.soft(-0.014, 0.926, 0.527, 4.828, 0.082, 1.682, brass)
  p.soft(-0.014, 1.026, 0.54, 4.974, 0.13, 1.787, 0x66332b)
  p.soft(-0.014, 1.11, 0.54, 4.861, 0.084, 1.76, 0x23726a)
  for (const [i, lot] of lots.entries()) {
    const x = xAt(i)
    p.shade(x, 1.156, 0.79, 1.133, 1.016)
    p.drum(x, 1.175, 0.79, 0.473, 0.067, ink, 1, 28)
    p.drum(x, 1.217, 0.79, 0.427, 0.061, brass, 1, 28)
    p.soft(x, 0.576, 1.336, 0.957, 0.539, 0.074, accents[i])
    p.sign(
      x,
      0.578,
      1.379,
      0.888,
      0.438,
      String.fromCharCode(65 + i) + '  $' + lot.price,
      ['#983e2d', '#125755', '#845013'][i],
      '#fff1ce',
    )
  }
  const slot = p.at(1.728, 1.156, 0.71)
  slot.soft(0, 0.376, 0, 0.941, 0.779, 1.105, blue)
  slot.box(0, 0.77, 0, 0.994, 0.073, 1.155, brass)
  slot.box(0, 0.815, 0, 0.822, 0.033, 0.912, ink)
  slot.sign(0, 0.422, 0.562, 0.76, 0.31, 'SELL', '#222d3b', '#ffd983')
  slot.box(0, 0.17, 0.567, 0.688, 0.039, 0.021, lamp)
  slot.glow(0, 0.17, 0.601, 0.557, 0xff8e37, 0.86)
  p.soft(1.728, 0.57, 1.339, 0.946, 0.531, 0.085, brass)
  p.sign(1.728, 0.578, 1.394, 0.867, 0.42, '$18', '#243746', '#ffd98b')
  person(p.at(-2.242, 0.1, 1.368, 0.331), 0x282e45, true)
  pot(p.at(2.373, 0.096, -0.622, 0.287, 0.82), 245)
}
function chip(p: Parts, col: number) {
  p.drum(0, 0, 0, 0.373, 0.133, col, 1, 20)
  p.drum(0, 0.062, 0, 0.37, 0.021, salt, 1, 20)
  p.drum(0, 0.078, 0, 0.323, 0.022, col, 1, 20)
  p.drum(0, 0.091, 0, 0.21, 0.01, brass, 1, 20)
  for (let i = 0; i < 8; i++) p.around((tau * i) / 8, 0.363).box(0, 0, 0, 0.079, 0.096, 0.024, salt)
}
export function ledger(kit: Workshop, floor: Group): Act {
  kit.build(floor, office, true)
  // Group each stack so the moving top piece leaves a real empty space.
  const tokens = lots.map((lot, i) =>
    Array.from({ length: lot.shares }, () => kit.moving(floor, (p) => chip(p, accents[i]))),
  )
  const board = display(floor, -0.253, 2.175, 0.128, 2.531, 1.024, 512)
  const deck = (j: number) => 1.312 + j * 0.152
  let last = ''
  return (choice, t) => {
    const sale = sales[choice]
    const n = sale.moves.length
    const off = t * (n + 0.435)
    tokens.forEach((stack, i) =>
      stack.forEach((token, j) => {
        token.visible = true
        token.position.set(xAt(i), deck(j), 0.79)
        token.rotation.set(0, 0, 0)
      }),
    )
    let proceeds = 0,
      basis = 0
    const used = [0, 0, 0]
    sale.moves.forEach((lot, k) => {
      const j = lots[lot].shares - 1 - used[lot]++
      const token = tokens[lot][j]
      if (off <= k) return
      const fraction = ease(Math.min(1, (off - k) / 1.435))
      const arc = sin(pi * fraction)
      const x = xAt(lot)
      token.position.set(
        x + (1.728 - x) * fraction,
        deck(j) + (1.884 - deck(j)) * fraction + 0.832 * arc,
        0.79 - 0.08 * fraction + 0.438 * arc,
      )
      token.rotation.z = -arc * 0.841
      token.rotation.y = tau * fraction
      token.visible = fraction < 1
      if (fraction >= 0.92) {
        proceeds += 18
        basis += lots[lot].price
      }
    })
    const key = [proceeds, basis, choice].join('/')
    if (key === last) return
    last = key
    board((d, w, h) => {
      d.fillStyle = '#0e2b34'
      d.fillRect(0, 0, w, h)
      d.textAlign = 'center'
      d.fillStyle = '#b2dfd5'
      d.font = 'bold 41px Manrope,sans-serif'
      d.fillText(['FIFO', 'LOW COST', 'BY LOT'][choice], 142, 64)
      d.font = 'bold 61px Manrope,sans-serif'
      d.fillStyle = '#fff3bc'
      d.fillText(proceeds + ' − ' + basis, 138, 155)
      d.fillStyle = '#9bffe1'
      d.font = '800 85px Manrope,sans-serif'
      d.fillText('+' + (proceeds - basis), 386, 136)
      d.fillStyle = '#4c8479'
      d.fillRect(270, 25, 3, h - 50)
    })
  }
}
