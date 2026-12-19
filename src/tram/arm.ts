import type { Group } from 'three'
import { type Parts, type Workshop, pi, tau, lamp, light, ink, sin, cos, brass } from './workshop.ts'
import { display, pavement, type Act } from './shop.ts'
import { trials } from './lab.ts'
import { zone, half } from '../reach/geometry.ts'

const steel = 0x93a8ac
const white = 0xf5f2df
const dark = 0x26323e
const red = 0xe54f19
const mint = '#79f9f6'
const mm = 0.0235
const goal = -1.259
const floor = 0.694
const railZ = 0.412
const side = half * mm * 2
const radius = zone * mm

function deck(p: Parts) {
  pavement(p, 3)
  p.shade(0, 0.109, 0.11, 5.832, 2.895)
  p.soft(0, 0.262, -0.116, 4.905, 0.323, 2.862, dark)
  p.soft(0, 0.495, -0.126, 4.973, 0.183, 2.887, steel)
  p.soft(0, 0.586, -0.126, 4.859, 0.128, 2.885, red)
  p.box(0, 0.659, -0.123, 4.819, 0.059, 2.79, 0x1c3548)
  for (let i = 0; i < 18; i++) p.box(-2.26 + 0.264 * i, 0.675, 0.217, 0.008, 0.031, 2.14, 0x376178)
  for (let i = 0; i < 9; i++) p.box(0, 0.675, 1.196 - 0.261 * i, 4.696, 0.033, 0.008, 0x376178)
  for (const s of [-1, 1]) {
    p.box(goal + radius * s, 0.692, railZ, 0.036, 0.016, 2 * radius + 0.04, mint)
    p.box(goal, 0.692, railZ + radius * s, 2 * radius, 0.016, 0.041, mint)
    p.box(goal, 0.695, railZ, 0.273, 0.014, 0.025, mint, s === 1 ? pi / 2 : 0)
    p.box(s * 2.064, 0.362, 1.338, 0.627, 0.059, 0.029, lamp)
  }
  // A machine vision camera looks down onto the entire work plane.
  p.box(0, 1.216, -1.364, 4.892, 1.771, 0.396, dark)
  p.box(0.054, 2.131, -1.366, 4.913, 0.085, 0.513, steel)
  p.box(0.041, 2.08, -1.122, 4.861, 0.036, 0.029, mint)
  for (const s of [-1, 1]) {
    p.box(s * 2.293, 1.956, -1.294, 0.251, 2.895, 0.369, steel)
    p.box(s * 2.293, 1.986, -1.098, 0.166, 2.765, 0.04, dark)
    p.box(s * 2.293, 3.534, -1.294, 0.288, 0.197, 0.371, red)
  }
  p.box(0, 3.664, -1.297, 4.932, 0.171, 0.423, ink)
  p.box(0, 3.726, -1.271, 4.908, 0.042, 0.409, steel)
  p.box(goal, 3.548, -0.578, 0.286, 0.164, 1.614, dark)
  p.soft(goal, 3.416, 0.082, 0.751, 0.34, 0.667, white)
  p.drum(goal, 3.199, 0.079, 0.247, 0.182, ink)
  p.drum(goal, 3.135, 0.079, 0.25, 0.05, brass)
  p.drum(goal, 3.081, 0.079, 0.198, 0.082, 0x124f6c)
  p.box(goal, 3.413, 0.42, 0.482, 0.092, 0.038, ink)
  p.box(goal + 0.106, 3.413, 0.444, 0.127, 0.044, 0.013, mint)
  p.spill(goal, floor + 0.009, railZ, 1.928, 1.794, 0x296675)
  p.box(-1.168, 1.415, -1.108, 1.801, 0.968, 0.157, steel)
  p.box(-1.168, 1.415, -1.008, 1.714, 0.917, 0.083, ink)
  p.sign(0.848, 1.457, -1.151, 1.897, 0.581, '機 器 視 覺', '#183a4e', '#85ebea')
  const base = p.at(1.691, floor, railZ)
  base.shade(0, 0.019, 0, 1.937, 1.896)
  base.drum(0, 0.113, 0, 0.614, 0.186, ink, 1, 24)
  base.drum(0, 0.224, 0, 0.57, 0.119, steel, 0.91, 24)
  base.drum(0, 0.32, 0, 0.516, 0.117, dark, 1, 24)
  base.drum(0, 0.446, 0, 0.499, 0.094, red, 1, 24)
  base.drum(0, 0.541, 0, 0.447, 0.167, white, 0.849, 24)
  base.drum(0, 0.621, 0, 0.374, 0.092, dark, 1, 24)
  for (let i = 0; i < 8; i++) base.around((i * tau) / 8, 0.477).drum(0, 0.281, 0, 0.04, 0.068, dark, 1, 6)
}

function hub(p: Parts) {
  const end = p.at(0, 0, 0, [pi / 2, 0, 0])
  end.drum(0, 0, 0, 0.354, 0.489, white, 1, 24)
  for (const s of [-1, 1]) {
    end.drum(0, s * 0.245, 0, 0.329, 0.055, dark, 1, 24)
    end.drum(0, s * 0.288, 0, 0.245, 0.049, red, 1, 24)
    end.drum(0, s * 0.316, 0, 0.184, 0.024, ink, 1, 24)
    end.drum(0, s * 0.34, 0, 0.085, 0.035, steel, 1, 8)
    for (let k = 0; k < 6; k++)
      end.box(0.286 * cos((tau * k) / 6), s * 0.278, 0.286 * sin((tau * k) / 6), 0.041, 0.014, 0.041, steel)
  }
}

const reach = 1.591
function link(p: Parts, long: boolean) {
  const r = long ? 1 : 0.829
  p.soft(reach / 2, 0, 0, reach, 0.509 * r, 0.412 * r, dark)
  p.soft(reach / 2, 0, 0.004, reach - 0.238, 0.511 * r, 0.448 * r, white)
  p.box(reach / 2, -0.164 * r, 0.232 * r, 1.136, 0.042, 0.012, red)
  for (let i = 0; i < 3; i++) p.box(0.509 + i * 0.069, 0, 0.229 * r, 0.034, 0.147, 0.028, dark, [0, 0, 0.324])
  const wire = p.at(0, 0.261 * r, -0.082)
  wire.rod([0.186, 0, 0], [0.381, 0.124, 0], 0.037, dark)
  wire.rod([0.381, 0.124, 0], [1.216, 0.124, 0], 0.037, dark)
  wire.rod([1.216, 0.124, 0], [1.395, 0, 0], 0.037, dark)
  hub(p.at(0, 0, 0, 0, r))
}

export function robot(kit: Workshop, stage: Group): Act {
  kit.build(stage, deck, true)
  const screen = display(stage, -1.168, 1.415, -0.946, 1.633, 0.815)
  const upper = kit.moving(stage, (p) => link(p, true))
  const lower = kit.moving(stage, (p) => link(p, false))
  const wrist = kit.moving(stage, (p) => {
    hub(p.at(0, 0, 0, 0, 0.661))
    p.drum(0, -0.268, 0, 0.157, 0.151, ink)
    p.box(0, -0.386, 0, 0.861, 0.109, 0.287, steel)
    p.box(0, -0.363, 0.157, 0.277, 0.059, 0.024, lamp)
  })
  const fingers = [-1, 1].map(() =>
    kit.moving(wrist, (p) => {
      p.box(0, -0.614, 0, 0.082, 0.438, 0.196, dark)
      p.box(0, -0.827, 0, 0.089, 0.117, 0.201, red)
    }),
  )
  const block = kit.moving(stage, (p) => {
    p.soft(0, 0, 0, side, side, side, 0xff581b)
    for (const x of [-0.104, 0, 0.104]) p.box(x, -0.064, side / 2, 0.066, 0.19, 0.015, white, [0, 0, -0.322])
    p.box(0, side / 2, 0, 0.128, 0.013, 0.029, white)
    p.box(0, side / 2, 0, 0.029, 0.013, 0.128, white)
  })
  const shadow = kit.moving(stage, (p) => p.shade(0, 0, 0, 1.136, 0.994))
  const sx = 1.691,
    sy = 1.453
  const lastX = 74
  let previous = ''
  return (choice, t) => {
    const ease = (a: number, b: number) =>
      (1 - cos(Math.PI * Math.min(1, Math.max(0, (t - a) / (b - a))))) * 0.5
    const lift = ease(0.152, 0.316) - ease(0.65, 0.804)
    const open = 1 - ease(0.041, 0.146) + ease(0.822, 0.904)
    const retract = ease(0.91, 1)
    const x = lastX + (trials[choice].x - lastX) * ease(0.268, 0.693)
    const bx = goal + mm * x
    const y = floor + side + 0.488 + lift * 0.686 + (0.44 * (1 - ease(0, 0.09)) + 0.472 * retract)
    // Both links are the same length. Use the higher intersection of the two circles.
    const dx = bx - sx,
      dy = y - sy
    const ratio = Math.sqrt((reach * reach) / (dx * dx + dy * dy) - 0.25)
    const mx = (bx + sx) / 2 + dy * ratio
    const my = (sy + y) / 2 - dx * ratio
    upper.position.set(sx, sy, railZ)
    upper.rotation.z = Math.atan2(my - sy, mx - sx)
    lower.position.set(mx, my, railZ)
    lower.rotation.z = Math.atan2(y - my, bx - mx)
    wrist.position.set(bx, y, railZ)
    fingers.forEach((finger, k) => (finger.position.x = (2 * k - 1) * (side / 2 + 0.041 + 0.13 * open)))
    block.position.set(bx, floor + side / 2 + 0.686 * lift + 0.01, railZ)
    shadow.position.set(bx, 0.714, railZ)
    shadow.scale.setScalar(1 + lift * 0.261)
    const key = String(Math.round(x))
    if (previous === key) return
    previous = key
    screen((ctx, w, h) => {
      ctx.fillStyle = '#0e2131'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#d6eced'
      ctx.textAlign = 'center'
      ctx.font = 'bold 61px Manrope,sans-serif'
      ctx.fillText('X  +' + key + ' mm', w / 2, h * 0.366)
      ctx.fillStyle = x > zone ? '#fff3c0' : x + half > zone ? '#ff8860' : '#8bffe9'
      ctx.font = 'bold 81px Manrope,sans-serif'
      ctx.fillText(zone - Math.round(x) - half + ' mm', w / 2, h * 0.786)
    })
  }
}
