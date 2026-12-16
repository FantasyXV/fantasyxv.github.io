import type { Assembly } from './assembly'
import * as T from 'three'
import { box, cyl, group, finish, PI, put, paint } from './studio'

const white = finish(0xf0efeb, 0.29, 0.27),
  black = finish(0x181c22, 0.44, 0.33),
  dark = finish(0x0c0f11, 0.2, 0.56)
const steel = finish(0xa1a8ad, 0.78, 0.29),
  orange = finish(0xff5813, 0.25, 0.34),
  slate = finish(0x334556, 0.56, 0.3)
const led = new T.MeshBasicMaterial({ color: 0xff804a })
const sea = new T.MeshBasicMaterial({ color: 0x58ffcc })
function vertical(
  p: T.Object3D,
  material: T.Material,
  r: number,
  d: number,
  x: number,
  y: number,
  z: number,
) {
  const part = cyl(p, material, r, d, x, y, z)
  part.rotation.x = PI / 2
  return part
}
function bolt(p: T.Object3D, x: number, y: number, z: number) {
  vertical(p, steel, 0.037, 0.018, x, y, z)
  box(p, dark, 0.042, 0.008, 0.005, x, y, z + 0.01, 0).rotation.z = 0.5
}
function shadow(p: T.Object3D, w: number, d: number, x = 0, z = 0) {
  const texture = paint(256, 256, (c) => {
    const gradient = c.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, '#000f')
    gradient.addColorStop(0.5, '#000c')
    gradient.addColorStop(1, '#0000')
    c.fillStyle = gradient
    c.fillRect(0, 0, 256, 256)
  })
  put(
    p,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    x,
    0.008,
    z,
  ).rotation.x = -PI / 2
}
// A model of a condenser capsule and its board, visible inside the shell.
function capsule(body: T.Object3D) {
  const gold = finish(0xe3a552, 0.72, 0.27)
  const board = finish(0x087370, 0.38, 0.31)
  box(body, slate, 0.29, 1.27, 0.1, 0, -0.015)
  vertical(body, gold, 0.45, 0.205, 0, 0.535, 0)
  for (const sign of [-1, 1]) {
    const cage = group(body, 0, 0.535)
    cage.rotation.y = sign > 0 ? 0 : PI
    vertical(cage, black, 0.397, 0.028, 0, 0, 0.098)
    vertical(cage, gold, 0.359, 0.041, 0, 0, 0.102)
    for (let i = -10; i <= 10; i++) {
      const chord = 2 * Math.sqrt(0.35 ** 2 - (i * 0.033) ** 2)
      box(cage, slate, chord, 0.008, 0.008, 0, i * 0.033, 0.124, 0)
    }
    vertical(cage, black, 0.064, 0.015, 0, 0, 0.13)
    vertical(cage, steel, 0.036, 0.021, 0, 0, 0.137)
  }
  const pcb = group(body, 0, -0.555)
  box(pcb, board, 0.77, 0.91, 0.045)
  for (const sign of [-1, 1]) {
    const side = group(pcb)
    side.rotation.y = sign > 0 ? 0 : PI
    box(side, black, 0.268, 0.269, 0.061, 0, 0.02, 0.055)
    for (let j = 0; j < 6; j++)
      for (const edge of [-1, 1]) {
        box(side, steel, 0.071, 0.013, 0.014, 0.155 * edge, 0.118 - 0.04 * j, 0.043, 0)
        box(side, gold, 0.127, 0.008, 0.008, 0.237 * edge, 0.118 - 0.04 * j, 0.024, 0)
      }
    for (const y of [-0.33, 0.318]) {
      for (const x of [-0.28, 0, 0.28]) {
        vertical(side, slate, 0.076, 0.139, x, y, 0.073)
        vertical(side, steel, 0.068, 0.016, x, y, 0.144)
      }
    }
  }
}
export function microphone(p: T.Object3D, parts: Assembly, levels: Float32Array) {
  shadow(p, 3, 2.8)
  cyl(p, dark, 0.8, 0.092, 0, 0.057)
  cyl(p, black, 0.69, 0.16, 0, 0.16, 0, 0.803)
  cyl(p, steel, 0.69, 0.032, 0, 0.248)
  cyl(p, black, 0.671, 0.044, 0, 0.283)
  cyl(p, orange, 0.247, 0.055, 0, 0.32)
  cyl(p, slate, 0.19, 0.29, 0, 0.484)
  cyl(p, steel, 0.144, 0.13, 0, 0.667)
  box(p, black, 1.23, 0.183, 0.303, 0, 0.79, 0, 0.087)
  box(p, steel, 1.045, 0.025, 0.322, 0, 0.789)
  const lift = parts.layer(p, [0, 0.44, 0], [0, 0.82, 0])
  const body = group(lift, 0, 2.246)
  body.rotation.x = -0.17
  capsule(body)
  for (const side of [-1, 1]) {
    const support = parts.layer(p, [0.97 * side, 0, 0], [side * 0.5, 0.783, 0])
    const hinge = parts.layer(support, [0.539 * side, 0, 0], [side * 0.72, 2.06, 0])
    const mount = group(hinge, 0.749 * side, 2.058)
    mount.rotation.z = (side * -PI) / 2
    box(support, black, 0.153, 1.29, 0.31, 0.779 * side, 1.55, 0, 0.058)
    const curve = put(support, new T.TorusGeometry(0.24, 0.087, 10, 22, PI / 2), black, 0.54 * side, 0.985)
    curve.rotation.z = side === -1 ? PI : 1.5 * PI
    cyl(mount, steel, 0.223, 0.333)
    cyl(mount, orange, 0.226, 0.033, 0, 0.134)
    cyl(mount, black, 0.203, 0.153, 0, 0.225)
    cyl(mount, steel, 0.11, 0.025, 0, 0.309)
    cyl(mount, dark, 0.063, 0.028, 0, 0.32, 0, 0.063, 6)
    const shell = group(body)
    shell.rotation.y = side < 0 ? PI : 0
    const face = parts.layer(shell, [0, 0, 1.62], [0, 0.53, 0])
    box(face, white, 1.26, 2.35, 0.492, 0, 0, 0.238, 0.214)
    box(face, slate, 1.277, 0.071, 0.493, 0, -0.182, 0.242, 0.035)
    box(face, orange, 1.284, 0.025, 0.494, 0, -0.212, 0.243, 0.01)
    box(face, black, 1.028, 2.12, 0.029, 0, 0, -0.003, 0.012)
    for (let i = 0; i < 5; i++) box(face, black, 0.059, 0.031, 0.24, (i - 2) * 0.138, 1.168, 0.119, 0.014)
    for (let i = 0; i < 9; i++) {
      const y = 0.006 + 0.119 * i
      const w = 0.565 - (i > 6 ? (i - 6) * 0.053 : 0)
      const pts = Array.from({ length: 21 }, (_, j) => {
        const x = w * (j / 10 - 1)
        const round = Math.max(0, Math.abs(x) - 0.286) ** 2 + Math.max(0, y - 0.831) ** 2
        return new T.Vector3(x, y, 0.141 + Math.sqrt(0.344 ** 2 - round))
      })
      put(face, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 28, 0.032, 8, false), dark)
      for (const tip of [pts[0], pts[20]])
        put(face, new T.SphereGeometry(0.032, 10, 10), dark, tip.x, tip.y, tip.z)
    }
    box(face, white, 0.108, 1.17, 0.108, 0, 0.478, 0.478, 0.045)
    box(face, black, 0.78, 0.46, 0.077, 0, -0.57, 0.45, 0.038)
    for (let i = 0; i < 3; i++)
      box(face, led, 0.043, 0.164, 0.015, -0.085 + i * 0.085, -0.553, 0.489, 0).rotation.z = -0.35
    for (const x of [-0.298, 0.298]) {
      const screw = parts.layer(face, [0, 0, 0.424], [x, -0.55, 0.493])
      bolt(screw, x, -0.55, 0.493)
      vertical(screw, steel, 0.018, 0.122, x, -0.55, 0.426)
    }
    for (let i = 0; i < 5; i++) box(face, black, 0.056, 0.246, 0.05, (i - 2) * 0.14, -0.95, 0.426, 0.017)
  }
  const wave = group(p, 0, 1.35, 0.98)
  const meter = Array.from({ length: levels.length }, (_, i) => {
    const bar = box(
      wave,
      i % 5 === 1 ? white : led,
      0.043,
      0.16,
      0.045,
      (i - 16) * 0.105,
      0,
      -0.12 * Math.cos(i * 0.37),
    )
    return bar
  })
  return (v: number, solo: boolean, spread = 0) => {
    body.rotation.x = -0.17 + (solo ? 0 : 0.27 * Math.sin(2 * PI * v))
    wave.visible = solo && spread < 0.01
    for (const [i, bar] of meter.entries()) {
      bar.scale.y = 0.3 + levels[i] * 6.15 + 1.8 * (0.5 + 0.5 * Math.cos(i * 0.67)) * Math.sin((i / 32) * PI)
    }
  }
}
export function production(p: T.Object3D, parts: Assembly) {
  const foundation = group(p)
  shadow(p, 5.65, 2.19)
  for (const z of [-0.493, 0.493]) {
    const rail = parts.layer(foundation, [0, 0.12, Math.sign(z) * 0.754], [0, 0.532, z])
    box(rail, slate, 4.15, 0.241, 0.109, 0, 0.532, z)
    box(rail, white, 4.09, 0.152, 0.124, 0, 0.552, z)
    box(rail, orange, 4.04, 0.038, 0.13, 0, 0.596, z)
    for (const x of [-1.84, -0.578, 0.578, 1.84]) {
      box(rail, steel, 0.138, 0.41, 0.145, x, 0.234, z)
      box(rail, black, 0.224, 0.103, 0.224, x, 0.066, z)
      const fastener = parts.layer(rail, [0, 0, Math.sign(z) * 0.319], [x, 0.505, z])
      bolt(fastener, x, 0.505, z + 0.064)
    }
  }
  const conveyor = parts.layer(p, [0, 0.802, 0], [1.812, 0.612, 0])
  for (let i = -13; i <= 13; i++) {
    const drum = cyl(conveyor, steel, 0.072, 0.928, i * 0.147, 0.611)
    drum.rotation.x = PI / 2
  }
  box(p, black, 1.4, 0.112, 1.392, 0, 0.084)
  box(p, white, 1.31, 0.367, 1.214, 0, 0.279)
  for (const x of [-0.592, 0.592])
    for (const z of [-0.54, 0.54]) box(p, slate, 0.128, 1.116, 0.153, x, 1.023, z)
  const head = parts.layer(p, [0, 1.717, 0], [0, 1.568, 0])
  box(head, slate, 1.329, 0.386, 1.28, 0, 1.645, 0, 0.067)
  box(head, white, 1.392, 0.342, 1.315, 0, 1.72, 0, 0.069)
  box(head, orange, 1.381, 0.086, 1.314, 0, 1.561)
  const cover = parts.layer(head, [0, 0.39, 0], [0, 1.92, 0])
  box(cover, black, 0.88, 0.047, 0.774, 0, 1.898)
  for (let i = 0; i < 10; i++) box(cover, steel, 0.782, 0.015, 0.032, 0, 1.929, -0.3 + 0.067 * i, 0)
  for (let i = 0; i < 3; i++)
    box(head, black, 0.045, 0.151, 0.018, -0.499 + 0.076 * i, 1.75, 0.656).rotation.z = -0.32
  bolt(head, 0.54, 1.735, 0.66)
  const press = group(parts.layer(p, [0, 1.16, 0]), 0, 1.414)
  cyl(press, steel, 0.128, 0.39, 0, 0.074)
  box(press, black, 0.676, 0.128, 0.708, 0, -0.11)
  box(press, led, 0.669, 0.023, 0.702, 0, -0.166)
  const beacon = parts.layer(head, [0, 0.628, 0], [-0.511, 2, 0.476])
  cyl(beacon, black, 0.078, 0.222, -0.511, 1.989, 0.476)
  const light = cyl(beacon, sea, 0.064, 0.13, -0.511, 2.154, 0.476)
  const controls = parts.layer(p, [1.77, 1.1, 0.77], [0.54, 1.26, 0.672])
  box(controls, black, 0.533, 0.343, 0.124, 0.54, 1.26, 0.672)
  box(controls, slate, 0.447, 0.26, 0.063, 0.54, 1.26, 0.719)
  for (let j = 0; j < 6; j++)
    box(
      controls,
      j === 5 ? led : sea,
      0.031,
      0.051 + 0.091 * (0.5 + 0.5 * Math.sin(j * 4)),
      0.021,
      0.389 + j * 0.061,
      1.257,
      0.75,
      0,
    )
  const parcels = Array.from({ length: 3 }, () => {
    const parcel = group(parts.layer(p, [0, 0.998, 0]), 0, 0.936)
    box(parcel, orange, 0.535, 0.49, 0.557, 0, 0, 0, 0.044)
    box(parcel, white, 0.083, 0.498, 0.564, 0, 0, 0, 0.02)
    box(parcel, white, 0.11, 0.081, 0.015, 0.15, 0.122, 0.281)
    return parcel
  })
  return (t: number) => {
    // The last carton queues while each upstream section indexes in turn.
    // Running time backwards returns the very same three cartons to their start.
    parcels[2].position.x = 1.433 + 0.29 * T.MathUtils.smoothstep(t, 0.12, 0.48)
    parcels[1].position.x = 0.862 * T.MathUtils.smoothstep(t, 0.26, 0.66)
    parcels[0].position.x = -1.433 * (1 - T.MathUtils.smoothstep(t, 0.34, 0.76))
    const stamp = 1 - T.MathUtils.smoothstep(Math.min(Math.abs(t - 0.12), Math.abs(t - 0.88)), 0.02, 0.118)
    press.position.y = 1.414 - 0.051 * stamp
    light.material = stamp > 0.35 ? led : sea
  }
}

export function village(p: T.Object3D, parts: Assembly) {
  const plaster = finish(0xffe6bd, 0.06, 0.65),
    roof = finish(0xd85625, 0.06, 0.66),
    coffee = finish(0x693425, 0.01, 0.6)
  const grass = finish(0x7a9567, 0.025, 0.78),
    jade = finish(0x356c55, 0.1, 0.58)
  const leaves = finish(0x7c9c52, 0.05, 0.81),
    sun = finish(0xf5bd43, 0.17, 0.57)
  const light = new T.MeshBasicMaterial({ color: 0xffdd88 })
  shadow(p, 5.45, 3.86)
  box(p, black, 3.87, 0.182, 2.82, 0, 0.116, 0, 0.09)
  const park = parts.layer(p, [0, 0.47, 0], [1.54, 0.192, 0.665])
  box(park, grass, 3.82, 0.141, 2.77, 0, 0.224, 0, 0.065)
  box(park, plaster, 3.8, 0.035, 0.56, 0, 0.294, 0.62)
  box(park, plaster, 0.495, 0.043, 1.7, -0.183, 0.294, -0.53)
  function house(x: number, z: number, scale: number, tiles: T.Material) {
    const rise = parts.layer(park, [Math.sign(x) * 0.549, 0.534, 0], [x, 0.315, z])
    const h = group(rise, x, 0.29, z)
    h.scale.setScalar(scale)
    box(h, plaster, 1.25, 1.112, 1.034, 0, 0.554)
    const attic = parts.layer(h, [0, 0.68, 0], [0, 1.084, 0])
    box(attic, plaster, 0.882, 0.882, 1.036, 0, 1.1).rotation.z = PI / 4
    const door = parts.layer(h, [0, 0, 0.465], [0, 0.348, 0.519])
    box(door, coffee, 0.277, 0.566, 0.05, 0, 0.285, 0.519)
    box(h, slate, 1.277, 0.081, 1.074, 0, 0.03)
    for (const s of [-1, 1]) {
      const tileset = parts.layer(attic, [0.34 * s, 0.366, 0], [0.379 * s, 1.407, 0])
      const g = group(tileset, 0.38 * s, 1.407, 0)
      g.rotation.z = (-s * PI) / 4
      box(g, tiles, 1.176, 0.124, 1.34)
      for (let j = -4; j <= 4; j++) box(g, tiles, 1.156, 0.037, 0.033, 0, 0.064, j * 0.141)
      for (const k of [0, 1]) {
        const w = group(door, s * 0.384, 0.402 + k * 0.465, 0.526)
        box(w, coffee, 0.266, 0.313, 0.042)
        box(w, light, 0.206, 0.257, 0.031, 0, 0, 0.022)
        box(w, coffee, 0.023, 0.26, 0.02, 0, 0, 0.04)
        box(w, coffee, 0.211, 0.02, 0.02, 0, 0.017, 0.04)
        box(h, coffee, 0.021, 0.307, 0.27, s * 0.626, 0.647, k * 0.439 - 0.22)
        box(h, light, 0.023, 0.25, 0.214, s * 0.638, 0.647, k * 0.439 - 0.22)
      }
    }
    vertical(attic, coffee, 0.129, 0.062, 0, 1.263, 0.521)
    vertical(attic, light, 0.087, 0.064, 0, 1.263, 0.529)
    box(
      parts.layer(attic, [0.676, 0.922, 0], [0.356, 1.503, -0.257]),
      coffee,
      0.174,
      0.632,
      0.209,
      0.356,
      1.503,
      -0.257,
    )
  }
  house(-0.904, -0.483, 1.11, roof)
  house(0.69, -0.336, 0.908, slate)
  for (const [x, z, s] of [
    [1.51, -0.06, 1],
    [-1.636, 0.185, 0.876],
    [1.52, -0.89, 1.2],
    [-1.318, 1.12, 0.578],
    [1.605, 1.07, 0.43],
  ]) {
    const tree = group(parts.layer(park, [Math.sign(x) * 0.963, 0.29, 0]), x, 0.28, z)
    tree.scale.setScalar(s)
    cyl(tree, coffee, 0.035, 0.809, 0, 0.425, 0, 0.082, 10)
    put(tree, new T.DodecahedronGeometry(0.361, 1), z < 0 ? jade : leaves, 0, 0.954).scale.y = 1.42
  }
  const people = [0, 1].map((i) => {
    const person = group(park, 0, 0.32, 0.62)
    for (const s of [-1, 1]) cyl(person, black, 0.035, 0.116, s * 0.046, 0.055)
    cyl(person, i ? sun : orange, 0.083, 0.162, 0, 0.18, 0, 0.114, 16)
    put(person, new T.SphereGeometry(0.111, 24, 16), plaster, 0, 0.338)
    put(person, new T.SphereGeometry(0.121, 24, 12, 0, 2 * PI, 0, PI * 0.445), i ? coffee : slate, 0, 0.35)
    return person
  })
  const bubble = group(park, 0, 1, 0.75)
  box(bubble, white, 0.58, 0.264, 0.111, 0, 0, 0, 0.055)
  for (const i of [-1, 0, 1]) vertical(bubble, black, 0.033, 0.025, i * 0.124, 0, 0.058)
  box(bubble, white, 0.115, 0.115, 0.09, -0.112, -0.118).rotation.z = PI / 4
  return (v: number) => {
    const u = Math.min(1, v * 1.41)
    people.forEach((person, i) => {
      person.position.x = (1 - i * 2) * (1.141 - u * 0.893)
      person.position.y = 0.315 + 0.061 * Math.abs(Math.sin(u * PI * 6))
    })
    bubble.visible = v > 0.718
    bubble.scale.setScalar(Math.max(0.01, Math.min(1, (v - 0.718) * 8)))
  }
}
