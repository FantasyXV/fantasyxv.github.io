import type { Group } from 'three'
import {
  type Parts,
  type Workshop,
  pi,
  lamp,
  light,
  ink,
  brass,
  shell,
  cos,
  sin,
  seeded,
} from './workshop.ts'
import { pavement, awning, lantern, pot, type Act } from './shop.ts'
import { leaves } from './taipei.ts'

const plaster = 0xffc886
const frame = 0x85402c
const wood = 0x57272b
const red = 0xbd3e34
const roof = 0x206360
const dough = 0xffb750

function tileRoof(p: Parts, width: number, depth: number, rows: number) {
  p.box(0, 0, 0, width, 0.096, depth, 0x173f42)
  const n = Math.floor(width / 0.156)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * width) / n - width / 2
    p.drum(x, 0.061, 0, 0.056, depth + 0.045, i % 3 ? roof : 0x2e7471, 1, 8, [pi / 2, 0, 0])
    p.drum(x, 0.061, depth / 2 + 0.033, 0.064, 0.045, 0x307673, 1, 8, [pi / 2, 0, 0])
  }
  for (let i = 0; i < rows; i++)
    p.box(0, 0.057, depth * ((i + 0.5) / rows - 0.5), width, 0.028, 0.038, 0x2f8482)
  p.box(0, -0.026, depth / 2, width, 0.085, 0.081, wood)
  p.box(0, -0.061, depth / 2 + 0.026, width, 0.031, 0.044, brass)
}

function loaf(p: Parts) {
  p.soft(0, 0, 0, 0.468, 0.162, 0.159, 0xcd6429)
  for (let k = -1; k <= 1; k++) {
    p.ball(0.138 * k, 0.062, 0, 0.108, 0.099, 0.086, dough)
    p.box(0.138 * k, 0.103, 0.074, 0.029, 0.075, 0.023, shell, [0, 0, -0.42])
  }
}

function bakery(p: Parts) {
  const rand = seeded(985)
  pavement(p, 5)
  p.shade(0, 0.112, 0.042, 5.843, 2.091)
  p.box(0, 1.568, -0.925, 4.32, 2.949, 1.792, plaster)
  p.box(0, 0.292, -0.913, 4.511, 0.423, 1.991, frame)
  for (const s of [-1, 1]) {
    const end = p.at(2.151 * s, 0, -0.923, (s * pi) / 2)
    for (let i = -2; i <= 2; i++) {
      end.box(i * 0.362, 1.81, 0, 0.079, 2.481, 0.111, frame)
      end.box(i * 0.333, 2.525, 0, 0.234, 0.721, 0.045, lamp)
    }
    end.box(0, 1.104, 0, 1.606, 1.153, 0.112, wood)
    for (let i = -2; i <= 2; i++) end.box(i * 0.301, 1.133, 0.049, 0.257, 0.83, 0.055, i === 1 ? light : lamp)
    end.box(0, 1.237, 0.119, 1.614, 0.063, 0.05, frame)
    const bay = p.at(1.264 * s, 0, 0)
    bay.box(0, 1.119, 0.032, 1.651, 1.287, 0.17, wood)
    bay.box(0, 1.127, 0.116, 1.478, 1.126, 0.036, '#fd984a')
    bay.box(0, 1.558, 0.131, 1.472, 0.253, 0.047, lamp)
    for (const y of [0.549, 0.875, 1.209]) {
      bay.box(0, y, 0.188, 1.517, 0.061, 0.317, frame)
      for (let i = -1; i <= 1; i++) loaf(bay.at(i * 0.448, y + 0.092, 0.247, 0, 0.818))
    }
    for (let i = -2; i <= 2; i++) bay.box(0.381 * i, 1.085, 0.339, 0.044, 1.202, 0.046, frame)
    bay.box(0, 1.49, 0.342, 1.589, 0.043, 0.034, frame)
    bay.box(0, 0.475, 0.206, 1.684, 0.095, 0.378, wood)
    bay.spill(0, 0.114, 0.403, 1.97, 1.627, 0xff8939)
    bay.glow(0, 1.322, 0.423, 1.699, 0xff7924, 0.629)
    awning(bay.at(0, 1.871, 0.013), 1.781, 9, shell, red)
    pot(p.at(2.133 * s, 0.108, 0.786), s + 10)
  }
  // Red lintel, old shop sign and a glazed tiled roof.
  p.box(0, 0.975, 0.063, 0.891, 1.832, 0.161, wood)
  p.box(0, 1.033, 0.165, 0.711, 1.575, 0.041, frame)
  p.box(0, 1.235, 0.19, 0.607, 1.014, 0.031, '#ffaf56')
  for (let k = -1; k <= 1; k++) p.box(0.144 * k, 1.246, 0.221, 0.023, 1.091, 0.033, wood)
  p.box(0.286, 0.878, 0.225, 0.06, 0.116, 0.094, brass)
  p.box(0, 1.895, 0.081, 4.634, 0.128, 0.421, wood)
  p.box(0, 2.049, 0.069, 4.548, 0.185, 0.254, frame)
  p.box(0, 2.53, 0.049, 4.348, 0.984, 0.16, wood)
  for (let j = -5; j <= 5; j++) {
    p.box(j * 0.376, 2.565, 0.133, 0.307, 0.834, 0.022, j % 3 ? lamp : '#ff9e4d')
    p.box(j * 0.376, 2.517, 0.157, 0.025, 0.831, 0.029, frame)
  }
  p.box(0, 2.681, 0.167, 4.236, 0.043, 0.031, wood)
  p.box(0, 2.897, 0.167, 4.309, 0.049, 0.047, frame)
  p.box(0, 2.074, 0.29, 4.482, 0.17, 0.596, wood)
  for (let i = -12; i <= 12; i++) p.box(i * 0.174, 2.278, 0.526, 0.031, 0.389, 0.051, frame)
  p.box(0, 2.496, 0.526, 4.357, 0.064, 0.064, brass)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const flower = p.at((1.163 + rand() * 0.911) * s, 2.149 + rand() * 0.186, 0.576)
      flower.ball(0, 0, 0, 0.128, 0.126, 0.167, leaves[i % 4], true)
      if (i % 2 === 0) flower.ball(0, 0.047, 0.116, 0.053, 0.067, 0.081, i % 4 ? 0xfe534e : 0xffd075, true)
    }
  }
  p.soft(0, 2.063, 0.617, 2.316, 0.647, 0.193, brass)
  p.sign(0, 2.074, 0.722, 2.21, 0.556, '蜂 蜜 麵 包 店', '#753129', '#ffedb7')
  for (const x of [-2.232, 2.232, -1.576, 1.576]) {
    p.box(x, 3.062, 0.446, 0.094, 0.126, 1.407, frame)
    lantern(
      p.at(x, Math.abs(x) > 2 ? 2.232 : 2.487, 0.913, 0, Math.abs(x) > 2 ? 1.448 : 1.021),
      Math.abs(x) > 2 ? 0.392 : 0.404,
    )
  }
  p.box(0, 3.094, -0.94, 4.939, 0.199, 1.991, frame)
  p.box(0, 3.368, -0.661, 4.451, 0.461, 1.407, wood)
  tileRoof(p.at(0, 3.391, 0.171, [0.348, 0, 0]), 5.002, 2.078, 5)
  tileRoof(p.at(0, 3.414, -1.48, [-0.348, pi, 0]), 4.982, 1.69, 4)
  p.drum(0, 3.831, -0.713, 0.149, 5.004, roof, 1, 12, [0, 0, pi / 2])
  for (const s of [-1, 1]) p.ball(s * 2.485, 3.829, -0.713, 0.159, 0.164, 0.166, brass)
}

// The three silhouettes match the journals (chef's hat, ribbon and work cap).
function figure(kit: Workshop, stage: Group, id: number) {
  const hair = [0x8b432b, 0x362841, 0x9a471c][id]
  const jacket = [shell, 0xf05257, 0x219879][id]
  const peach = 0xffc794
  const actor = kit.moving(stage, (p) => {
    p.shade(0, 0.006, 0, 0.725, 0.483)
    p.soft(0, 0.442, 0, 0.359, 0.346, 0.276, jacket)
    p.drum(0, 0.289, 0, 0.219, 0.127, id === 0 ? 0xb93731 : jacket, 0.721, 8)
    p.box(0, 0.463, 0.143, 0.199, 0.24, 0.021, id === 0 ? red : 0xffae54)
    p.box(0, 0.405, 0.156, 0.151, 0.087, 0.011, jacket)
    p.ball(0, 0.771, 0, 0.219, 0.236, 0.194, peach)
    p.ball(0, 0.821, -0.066, 0.234, 0.226, 0.223, hair)
    for (const s of [-1, 1]) {
      p.ball(s * 0.079, 0.766, 0.184, 0.021, 0.031, 0.018, ink)
      p.ball(s * 0.131, 0.706, 0.152, 0.038, 0.023, 0.015, 0xf18368)
      p.ball(s * 0.19, 0.807, 0.066, 0.056, 0.088, 0.051, hair)
    }
    p.ball(-0.074, 0.919, 0.121, 0.122, 0.065, 0.041, hair)
    if (id === 0) {
      p.drum(0, 0.979, 0, 0.247, 0.145, shell)
      for (let i = 0; i < 5; i++)
        p.around((2 * pi * i) / 5, 0.135, 1.069).ball(0, 0, 0, 0.149, 0.124, 0.15, shell)
    } else if (id === 1) {
      p.ball(0.026, 0.699, -0.203, 0.196, 0.207, 0.19, hair)
      p.ball(-0.194, 0.979, 0.121, 0.101, 0.074, 0.065, 0xef473a)
      p.ball(-0.092, 1.043, 0.121, 0.068, 0.096, 0.071, 0xe83736)
      p.ball(-0.137, 0.984, 0.15, 0.054, 0.05, 0.058, 0xffac4e)
    } else {
      p.ball(0, 0.968, 0, 0.248, 0.151, 0.224, jacket)
      p.soft(0, 0.946, 0.186, 0.405, 0.056, 0.21, 0x1f645b)
      p.box(0, 1, 0.217, 0.096, 0.072, 0.021, brass)
    }
  })
  const limbs = [-1, 1].map((s) => {
    const arm = kit.moving(actor, (p) => {
      p.soft(0, -0.096, 0, 0.127, 0.199, 0.139, jacket)
      p.ball(0, -0.251, 0, 0.061, 0.084, 0.067, peach)
    })
    arm.position.set(0.195 * s, 0.531, 0)
    const shoe = kit.moving(actor, (p) => {
      p.box(0, -0.107, 0, 0.107, 0.206, 0.103, ink)
      p.soft(0, -0.211, 0.029, 0.132, 0.103, 0.195, wood)
    })
    shoe.position.set(0.082 * s, 0.259, 0)
    return { arm, shoe, s }
  })
  return (x: number, z: number, angle: number, hold: number, stride: number) => {
    actor.position.set(x, 0.116 + 0.027 * Math.abs(stride), z)
    actor.rotation.y = angle
    for (const { arm, shoe, s } of limbs) {
      arm.rotation.x = -1.448 * hold - stride * s * 0.481
      shoe.rotation.x = stride * s * 0.667
    }
  }
}

export function neighbors(kit: Workshop, stage: Group): Act {
  kit.build(stage, bakery, true)
  const residents = [0, 1, 2].map((id) => figure(kit, stage, id))
  const basket = kit.moving(stage, (p) => {
    p.drum(0, 0, 0, 0.18, 0.157, 0xbd642f, 1.24, 12)
    p.drum(0, 0.069, 0, 0.235, 0.045, brass, 1, 12)
    p.drum(0, -0.047, 0, 0.204, 0.026, 0xfbb255, 1, 12)
    p.drum(0, 0.088, 0, 0.193, 0.014, wood, 1, 12)
    p.hoop(0, 0.087, 0, 0.153, 0.019, 0xdd833a, [0, pi / 2, 0], 16)
    loaf(p.at(0, 0.133, 0, 1.254, 0.624))
  })
  const lights = [0, 1].map(() =>
    kit.moving(stage, (p) => {
      p.soft(0, 0, 0, 0.511, 0.243, 0.124, '#fff5bb')
      p.box(-0.085, -0.13, 0, 0.087, 0.09, 0.096, '#fff5bb', [0, 0, pi / 4])
      for (let i = -1; i <= 1; i++) p.box(i * 0.109, 0, 0.067, 0.062, 0.061, 0.024, wood)
      p.glow(0, 0, 0.136, 0.93, 0xff931c, 0.584)
    }),
  )
  return (choice, t) => {
    const ease = (a: number, b: number) => (1 - cos(pi * Math.min(1, Math.max(0, (t - a) / (b - a))))) * 0.5
    const sign = choice === 0 ? -1 : 1
    const close = ease(0.03, 0.362) - ease(0.685, 0.991)
    const transfer = ease(0.375, 0.698)
    const stride = sin(t * 6 * pi) * (0.981 - close)
    residents[0](0, 0.926, sign * (0.367 + 0.912 * close), 1 - transfer, 0.007)
    residents[choice + 1](
      sign * (1.414 - 0.637 * close),
      1.103,
      -sign * (0.503 + 0.899 * close),
      ease(0.229, 0.486),
      stride,
    )
    residents[choice === 0 ? 2 : 1](
      -sign * (1.281 + 0.266 * t),
      0.944,
      -sign * 1.432,
      0.004,
      0.41 * sin(t * 3 * pi),
    )
    basket.position.set(
      sign * (0.117 + 0.269 * close + 1.141 * (1 - close) * transfer),
      0.409 + 0.128 * sin(pi * transfer),
      1.289 - 0.171 * close + 0.119 * transfer,
    )
    lights.forEach((node, k) => {
      node.visible = t > 0.345
      node.position.set(k ? sign * (1.44 - 0.649 * close) : 0, 1.549 + 0.037 * cos(pi * 5 * t), 1.235)
      node.scale.setScalar(0.02 + 0.951 * ease(0.343, 0.485))
    })
  }
}
