import { sash } from './quay'
import type { Group } from 'three'
import { type Workshop, type Parts, brass, pi, ink, flame } from '../workshop'
import { type Act, display, pot } from '../shop'
import { person } from '../base'
import { ease } from '../camera'
import { wharf, blue, gold, salt, deep, jade, cedar, coral, bulbRow } from './quay'
const face: [number, number, number] = [pi / 2, 0, 0]
const postbox = 0xb72e24
const butter = 0xffc149
const go = '#59ffd1'
const wait = '#ff6426'
function envelope(p: Parts) {
  p.soft(0, 0, 0, 1.032, 0.626, 0.119, 0xf5d697)
  p.box(0, 0.002, 0.067, 0.965, 0.569, 0.039, salt)
  for (const s of [-1, 1]) {
    p.rod([0, -0.042, 0.089], [s * 0.462, 0.26, 0.089], 0.02, 0xac6332)
    p.rod([s * 0.068, -0.008, 0.089], [s * 0.462, -0.274, 0.089], 0.016, 0xbc8a52)
  }
  p.drum(0, -0.072, 0.097, 0.104, 0.032, postbox, 1, 12, face)
  p.drum(0, -0.074, 0.116, 0.064, 0.024, coral, 1, 10, face)
  p.box(0.361, 0.185, 0.113, 0.159, 0.121, 0.028, jade)
  p.box(0.361, 0.185, 0.132, 0.069, 0.089, 0.009, brass, [0, 0, 0.249])
}

function office(p: Parts) {
  wharf(p, 314)
  for (const s of [-1, 1]) {
    const window = p.at(s * 2.445, 1.701, -0.666, (s * pi) / 2)
    sash(window, 4, 3)
    const rear = p.at(s * 1.201, 1.762, -1.624, pi)
    sash(rear, 4, 2)
    rear.box(0, 0.649, 0.096, 1.711, 0.091, 0.345, coral)
  }
  p.shade(0, 0.11, -0.07, 5.713, 3.181)
  p.soft(0, 1.482, -0.664, 4.86, 2.792, 1.891, 0xe0ab60)
  p.box(0, 1.865, 0.241, 4.668, 1.92, 0.174, 0x7e3029)
  for (const s of [-1, 1]) {
    const side = p.at(s * 1.622, 1.989, 0.354)
    side.box(0, 0, 0, 1.152, 1.499, 0.112, cedar)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) {
        const slot = side.at((j - 0.5) * 0.514, (i - 1.5) * 0.347, 0.069)
        slot.box(0, 0, 0, 0.474, 0.302, 0.046, ink)
        if ((i + j * 4 + s) % 3) envelope(slot.at(0.041, -0.033, 0.05, [0.12, 0, 0.121 * s], 0.351))
        else {
          slot.box(0, 0, 0.043, 0.436, 0.257, 0.104, 0xa44b2c)
          slot.box(0, 0.044, 0.102, 0.106, 0.067, 0.033, brass)
        }
      }
    p.box(s * 2.321, 1.514, 0.365, 0.156, 2.768, 0.153, 0xda832e)
    p.box(s * 2.338, 1.417, 0.496, 0.097, 2.554, 0.078, salt)
  }
  p.box(0, 2.161, 0.352, 1.931, 1.476, 0.177, deep)
  p.box(0, 2.146, 0.469, 1.781, 1.275, 0.116, brass)
  p.box(0, 2.128, 0.54, 1.713, 1.186, 0.027, ink)
  p.box(0, 2.897, -0.409, 5.113, 0.171, 2.399, cedar)
  p.box(0, 3.025, -0.47, 5.173, 0.086, 2.566, brass)
  p.box(0, 3.091, -0.478, 5.207, 0.063, 2.617, jade)
  bulbRow(p.at(0, 2.892, 0.773), 4.876, 22)
  // Gabled sorting office with a red semaphore on its roof.
  for (const s of [-1, 1]) {
    const gable = p.at(s * 1.191, 3.555, -0.537, [0, 0, -s * 0.354])
    gable.box(0, 0, 0, 2.761, 0.172, 2.453, deep)
    gable.box(0, 0.083, 1.177, 2.81, 0.066, 0.274, blue)
    for (let k = -5; k < 6; k++) gable.box(k * 0.247, 0.097, 0, 0.046, 0.076, 2.373, 0x307b77)
  }
  for (let j = 0; j < 9; j++) p.box(0, 3.179 + 0.091 * j, 0.128, 4.027 - 0.437 * j, 0.09, 0.777, 0xac432a)
  p.soft(0, 3.421, 0.51, 2.361, 0.58, 0.402, ink)
  p.sign(0, 3.421, 0.724, 2.244, 0.489, 'H I K A R I', '#166451', '#ffecad')
  p.rod([0, 3.914, -0.257], [0, 4.489, -0.257], 0.043, brass)
  p.ball(0, 4.516, -0.257, 0.079, 0.084, 0.081, flame)
  p.glow(0, 4.557, -0.257, 1.004, 0xff5121, 1.21)
  // Track running across the parcel counter.
  p.box(0, 0.362, 0.502, 4.29, 0.51, 1.306, blue)
  p.soft(0, 0.645, 0.593, 4.483, 0.118, 1.328, brass)
  for (const s of [-1, 1]) p.box(0, 0.727, 0.827 + s * 0.273, 4.162, 0.047, 0.05, ink)
  for (let k = 0; k < 16; k++) p.box((k - 7.5) * 0.231, 0.715, 0.833, 0.074, 0.03, 0.752, cedar)
  for (let k = 0; k < 12; k++) {
    p.box((k - 5.5) * 0.335, 0.377, 1.167, 0.227, 0.186, 0.044, k % 2 ? 0x23434b : 0x163543)
    p.box((k - 5.5) * 0.335, 0.383, 1.193, 0.124, 0.031, 0.021, gold)
  }
  const mailbox = p.at(1.741, 0.716, 0.793)
  mailbox.soft(0, 0.441, 0, 0.657, 0.861, 0.866, postbox)
  mailbox.drum(0, 0.854, 0, 0.332, 0.873, coral, 1, 24, face)
  mailbox.box(0, 0.867, 0.466, 0.511, 0.142, 0.116, ink)
  mailbox.box(0, 0.93, 0.488, 0.539, 0.046, 0.117, brass)
  mailbox.sign(0, 0.513, 0.446, 0.438, 0.238, 'A', '#e8cd8c', '#813222')
  mailbox.box(0, 0.084, 0, 0.732, 0.122, 0.917, ink)
  p.box(-0.249, 1.053, 1.179, 0.09, 0.661, 0.091, blue)
  p.box(-0.249, 1.36, 1.204, 0.191, 0.18, 0.188, ink)
  p.box(-0.249, 0.803, 1.207, 0.196, 0.082, 0.243, salt)
  pot(p.at(-2.389, 0.093, 1.158, 0, 0.739), 234)
  person(p.at(2.301, 0.101, 1.121, -1.132), 0x257c78, true, -0.482)
}
function cart(p: Parts) {
  p.soft(0, 0.116, 0, 1.096, 0.123, 0.652, deep)
  p.box(0, 0.191, 0, 1.073, 0.095, 0.569, butter)
  for (const s of [-1, 1]) {
    p.drum(s * 0.317, 0.081, 0.275, 0.109, 0.094, ink, 1, 12, face)
    p.drum(s * 0.317, 0.081, 0.326, 0.059, 0.042, brass, 1, 12, face)
  }
  envelope(p.at(0, 0.533, 0, [-0.086, 0, 0], 0.95))
}
export function hikari(kit: Workshop, floor: Group): Act {
  kit.build(floor, office, true)
  const truck = kit.moving(floor, cart)
  const gate = kit.moving(floor, (p) => {
    p.box(0.364, 0, 0, 0.92, 0.11, 0.071, salt)
    for (let j = 0; j < 4; j++) p.box(0.034 + j * 0.216, 0, 0, 0.109, 0.116, 0.077, coral)
    p.drum(0, 0, 0.051, 0.069, 0.082, brass, 1, 12, face)
  })
  gate.position.set(-0.249, 1.361, 1.334)
  const signals = [go, wait].map((tint) =>
    kit.moving(floor, (p) => {
      p.box(0, 1.623, 0.63, 0.937, 0.036, 0.038, tint)
      p.glow(0, 1.624, 0.693, 1.415, tint, 0.628)
      for (const s of [-1, 1]) {
        p.ball(s * 1.348, 3.286, 0.721, 0.093, 0.093, 0.105, tint)
        p.glow(s * 1.348, 3.312, 0.814, 0.929, tint, 1.215)
      }
    }),
  )
  const receipt = kit.moving(floor, (p) => {
    p.soft(0, 0, 0, 0.579, 0.469, 0.028, salt)
    p.sign(0, 0, 0.021, 0.524, 0.386, '01', '#135453', '#fff8c9')
  })
  const board = display(floor, 0, 2.206, 0.571, 1.582, 0.938, 406)
  let old = -1
  return (choice, t) => {
    const blend = (start: number, size: number) => ease(Math.max(0, Math.min(1, (t - start) / size)))
    const same = choice === 0,
      changed = choice === 1,
      replay = choice === 2
    const approved = same && t > 0.137
    const exit = same ? blend(0.631, 0.181) : 0
    gate.rotation.z = approved ? 1.513 * (blend(0.14, 0.228) - blend(0.793, 0.2)) : 0
    truck.visible = exit < 1 && !replay
    truck.position.set(-1.333 + 0.71 * blend(0, 0.3) + (same ? 1.768 * blend(0.32, 0.468) : 0), 0.768, 0.842)
    truck.scale.setScalar(1 - 0.969 * exit)
    receipt.visible = replay || exit > 0.17
    receipt.position.set(1.736, 1.726 + 0.52 * (replay ? blend(0.02, 0.35) : exit), 0.788)
    receipt.rotation.z = 0.116
    signals[0].visible = !changed
    signals[1].visible = changed
    const stamp = t > 0.718 || !same
    const index = 2 * choice + Number(stamp)
    if (index === old) return
    old = index
    board((d, w, h) => {
      d.fillStyle = '#112a36'
      d.fillRect(0, 0, w, h)
      d.textAlign = 'center'
      d.fillStyle = changed ? wait : go
      d.font = 'bold 98px Manrope,sans-serif'
      d.fillText(changed ? 'A ≠ B' : replay ? '↺  01' : 'A = A', w / 2, 113)
      d.fillStyle = '#ffecbd'
      d.font = 'bold 63px Manrope,sans-serif'
      d.fillText(changed ? 'REVIEW' : replay ? '1 COPY' : stamp ? 'SENT' : 'OK', w / 2, 200)
    })
  }
}
