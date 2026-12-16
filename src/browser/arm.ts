import type { Assembly } from './assembly'
import * as T from 'three'
import { group, box, cyl, finish, PI, put, paint, studio } from './studio'

// Two rigid links and a vertical parallel gripper. All distances are in scene units.
const upper = 2.14,
  fore = 2.38,
  baseX = 1.1,
  baseZ = -0.34,
  shoulder = 0.94
const white = finish(0xdedfdc, 0.32, 0.27),
  graphite = finish(0x23262c, 0.57, 0.3)
const steel = finish(0x9ca2aa, 0.84, 0.24),
  dark = finish(0x0b0c10, 0.26, 0.5),
  silver = finish(0x9399a1, 0.42, 0.35)
const orange = finish(0xff520b, 0.24, 0.28),
  led = new T.MeshBasicMaterial({ color: 0xff7634 })
const pitch = finish(0x35383d, 0.7, 0.32)
const stud = new T.CylinderGeometry(0.035, 0.035, 0.024, 12)
function boltRing(p: T.Object3D, r: number, y: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = (2 * PI * i) / n,
      x = r * Math.cos(a),
      z = r * Math.sin(a)
    put(p, stud, steel, x, y, z)
    cyl(p, dark, 0.019, 0.005, x, y + 0.013, z, 0.019, 6)
  }
}
function cable(p: T.Object3D, material: T.Material, r: number, points: number[][]) {
  const line = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
  put(p, new T.TubeGeometry(line, 48, r, 10, false), material)
}
function hub(p: T.Object3D, scale: number, parts?: Assembly) {
  const h = group(p)
  h.scale.setScalar(scale)
  h.rotation.x = PI / 2
  cyl(h, graphite, 0.42, 0.63)
  for (const side of [-1, 1]) {
    const pack = parts?.layer(h, [0, 0.58 * side, 0], [0, 0.32 * side, 0]) ?? h
    const a = group(pack)
    a.rotation.x = side < 0 ? PI : 0
    cyl(a, white, 0.435, 0.155, 0, 0.292, 0, 0.46)
    cyl(a, silver, 0.426, 0.02, 0, 0.376)
    cyl(a, dark, 0.407, 0.05, 0, 0.4)
    cyl(a, steel, 0.388, 0.018, 0, 0.43)
    cyl(a, graphite, 0.368, 0.055, 0, 0.455)
    const cap = parts?.layer(a, [0, 0.38, 0], [0, 0.489, 0]) ?? a
    cyl(cap, orange, 0.29, 0.016, 0, 0.487)
    cyl(cap, pitch, 0.264, 0.029, 0, 0.501)
    cyl(cap, dark, 0.214, 0.01, 0, 0.518)
    cyl(cap, graphite, 0.19, 0.013, 0, 0.527)
    cyl(cap, steel, 0.064, 0.013, 0, 0.535)
    cyl(cap, dark, 0.038, 0.02, 0, 0.537, 0, 0.038, 6)
    boltRing(a, 0.33, 0.481, 8)
  }
}
// Cast housings, cable glands and service loops turn with the corresponding link.
function link(p: T.Object3D, length: number, small: boolean) {
  const l = group(p),
    s = small ? 0.79 : 1
  const body = group(l, 0, length / 2, 0)
  body.scale.set(s, 1, s)
  box(body, graphite, 0.65, length - 0.16, 0.57)
  box(body, white, 0.74, length - 0.36, 0.59, 0, 0, 0, 0.14)
  for (const sign of [-1, 1]) {
    box(body, silver, 0.445, length - 0.75, 0.032, 0, 0, 0.286 * sign, 0.012)
    box(body, white, 0.41, length - 0.8, 0.042, 0, 0, 0.292 * sign, 0.02)
  }
  for (const y of [0.24, length - 0.24]) {
    cyl(l, pitch, 0.36 * s, 0.25, 0, y)
    cyl(l, steel, 0.36 * s, 0.035, 0, y + Math.sign(length / 2 - y) * 0.136)
  }
  if (small) {
    const map = paint(800, 148, (c) => {
      c.fillStyle = '#262a2f'
      c.font = 'bold 106px Arial'
      c.fillText('K T   —   0 1', 146, 114)
      c.fillStyle = '#ff642c'
      for (let i = 0; i < 3; i++) c.fillRect(42 + i * 24, 40, 13, 74)
    })
    const label = put(
      body,
      new T.PlaneGeometry(0.99, 0.23),
      new T.MeshBasicMaterial({ map, transparent: true }),
      0,
      0,
      0.315,
    )
    label.rotation.z = -PI / 2
    for (let i = 0; i < 5; i++) box(body, graphite, 0.029, 0.22, 0.03, -0.11 + i * 0.055, 0.57, 0.31, 0.01)
    cable(l, graphite, 0.045, [
      [0.1, 0.06, -0.14],
      [0.46, 0.21, -0.16],
      [0.47, 0.78, -0.15],
      [0.45, 1.66, -0.15],
      [0.33, 2.19, -0.11],
      [0.12, 2.35, -0.1],
    ])
    cable(l, orange, 0.029, [
      [0.21, 0.01, -0.02],
      [0.54, 0.12, 0.02],
      [0.53, 0.92, 0],
      [0.49, 1.9, 0],
      [0.23, 2.32, 0],
    ])
    for (const v of [0.62, 1.78]) box(l, graphite, 0.23, 0.09, 0.29, 0.396, v, -0.058, 0.03)
  } else {
    for (let i = 0; i < 4; i++) box(body, graphite, 0.25, 0.033, 0.02, 0, -0.38 + i * 0.069, 0.31)
    for (const z of [-0.12, 0.04]) {
      cable(l, z > 0 ? orange : graphite, z > 0 ? 0.044 : 0.072, [
        [0.14, -0.26, z],
        [0.53, -0.1, z],
        [0.61, 0.35, z],
        [0.514, 1.22, z],
        [0.52, 2, z],
        [0.34, 2.59, z],
        [-0.07, 2.65, z],
        [-0.28, 2.26, z],
      ])
    }
    for (const y of [0.73, 1.39]) box(l, pitch, 0.27, 0.105, 0.38, 0.45, y, -0.04, 0.04)
  }
  return l
}
function tool(p: T.Object3D, parts?: Assembly) {
  hub(p, 0.68, parts)
  const carriage = parts?.layer(p, [0, -0.38, 0], [0, -0.27, 0]) ?? p
  const collar = group(carriage, 0, -0.27, 0)
  cyl(collar, white, 0.24, 0.29, 0, -0.035, 0, 0.215)
  cyl(collar, graphite, 0.222, 0.16, 0, -0.23)
  cyl(collar, orange, 0.229, 0.045, 0, -0.21)
  cyl(collar, steel, 0.17, 0.106, 0, -0.34)
  box(collar, graphite, 0.88, 0.23, 0.34, 0, -0.47, 0, 0.048)
  box(collar, steel, 0.79, 0.087, 0.25, 0, -0.593, 0, 0.013)
  box(collar, led, 0.11, 0.032, 0.012, -0.29, -0.46, 0.172)
  for (const x of [-0.12, 0, 0.12]) box(collar, steel, 0.05, 0.02, 0.012, x, -0.46, 0.172)
  cable(collar, dark, 0.023, [
    [0.17, 0.25, -0.02],
    [0.358, 0.067, 0],
    [0.35, -0.29, 0],
    [0.21, -0.46, 0],
  ])
  return [-1, 1].map((s) => {
    const finger = group(parts?.layer(collar, [0.26 * s, -0.29, 0], [s * 0.436, -0.65, 0]) ?? collar)
    box(finger, graphite, 0.17, 0.1, 0.29, 0, -0.676)
    box(finger, steel, 0.075, 0.395, 0.211, 0, -0.865)
    box(finger, dark, 0.048, 0.21, 0.223, -s * 0.044, -0.969)
    box(finger, orange, 0.055, 0.042, 0.19, s * 0.02, -1.049)
    return finger
  })
}
export function floor(scene: T.Object3D, bench = true) {
  const map = paint(1536, 1536, (c) => {
    const side = c.canvas.width
    for (let i = 0; i <= 48; i++) {
      c.strokeStyle = i % 4 ? '#373942' : '#4a4d55'
      c.lineWidth = i % 4 ? 1.25 : 1.9
      c.beginPath()
      c.moveTo(i * 32, 0)
      c.lineTo(i * 32, side)
      c.moveTo(0, i * 32)
      c.lineTo(side, i * 32)
      c.stroke()
      if (i % 4 === 0)
        for (let j = 0; j <= 48; j += 4) {
          c.fillStyle = '#858990'
          c.fillRect(i * 32 - 6, j * 32 - 1, 12, 2)
          c.fillRect(i * 32 - 1, j * 32 - 6, 2, 12)
        }
    }
    const fade = c.createRadialGradient(768, 768, 60, 768, 768, 647)
    fade.addColorStop(0, '#fff')
    fade.addColorStop(0.55, '#ffffffaa')
    fade.addColorStop(1, '#ffffff00')
    c.globalCompositeOperation = 'destination-in'
    c.fillStyle = fade
    c.fillRect(0, 0, side, side)
  })
  const flat = new T.PlaneGeometry(12, 12)
  put(
    scene,
    flat,
    new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.66, depthWrite: false }),
  ).rotation.x = -PI / 2
  const shadow = put(scene, flat, new T.ShadowMaterial({ opacity: 0.37 }), 0, 0.003)
  shadow.rotation.x = -PI / 2
  shadow.receiveShadow = true
  const soft = paint(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 1, 128, 128, 128)
    g.addColorStop(0, '#000')
    g.addColorStop(0.48, '#000a')
    g.addColorStop(1, '#0000')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 256)
  })
  const mat = new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false })
  const foot = put(scene, new T.PlaneGeometry(2.65, 2.65), mat, baseX, 0.006, baseZ)
  foot.rotation.x = -PI / 2
  foot.visible = bench
  const contact = put(scene, new T.PlaneGeometry(1.39, 1.39), mat)
  contact.rotation.x = -PI / 2
  contact.visible = bench
  return contact
}
const source = [-1.34, 0.2],
  destination = [-0.38, 1.42]
function socket(scene: T.Object3D, [x, z]: number[]) {
  const target = group(scene, x, 0.012, z)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      box(target, led, 0.194, 0.009, 0.021, 0.36 * i, 0, j * 0.448, 0)
      box(target, led, 0.021, 0.009, 0.194, 0.448 * i, 0, j * 0.36, 0)
    }
  for (const r of [0, PI / 2]) box(target, silver, 0.17, 0.008, 0.018, 0, 0, 0, 0).rotation.y = r
}
export function armRig(scene: T.Object3D, contact: T.Object3D, parts?: Assembly) {
  for (const pad of [source, destination]) socket(scene, pad)
  const base = group(scene, baseX, 0, baseZ)
  cyl(base, dark, 0.8, 0.072, 0, 0.038)
  cyl(base, graphite, 0.74, 0.11, 0, 0.124, 0, 0.82)
  cyl(base, steel, 0.683, 0.03, 0, 0.185)
  boltRing(base, 0.7, 0.18, 12)
  const column = parts?.layer(base, [0, 0.358, 0], [0, 0.189, 0]) ?? base
  cyl(column, pitch, 0.545, 0.12, 0, 0.258, 0, 0.629)
  cyl(column, led, 0.55, 0.026, 0, 0.315)
  cyl(column, graphite, 0.549, 0.055, 0, 0.348)
  cyl(column, white, 0.435, 0.382, 0, 0.557, 0, 0.549)
  cyl(column, pitch, 0.449, 0.08, 0, 0.728)
  const arm = group(parts?.layer(column, [0, 0.415, 0], [0, 0.735, 0]) ?? column, 0, shoulder, 0)
  hub(arm, 1.08, parts)
  const elbow = group(arm),
    wrist = group(arm)
  hub(elbow, 0.96, parts)
  const link1 = link(arm, upper, false),
    link2 = link(elbow, fore, true)
  const fingers = tool(wrist, parts)
  const cube = group(scene)
  box(cube, orange, 0.6, 0.6, 0.6, 0, 0, 0, 0.048)
  const face = new T.MeshBasicMaterial({ color: 0xffedce })
  for (let i = 0; i < 4; i++) {
    const panel = group(cube)
    panel.rotation.y = (PI / 2) * i
    for (let j = 0; j < 3; j++)
      box(panel, face, 0.028, 0.146, 0.004, -0.061 + j * 0.061, 0, 0.301, 0).rotation.z = -0.33
  }
  const bounce = new T.PointLight(0xff5c17, 0.42, 1.3)
  cube.add(bounce)
  bounce.position.y = 0.31
  const ease = (v: number) => {
    v = T.MathUtils.clamp(v, 0, 1)
    return v * v * (3 - 2 * v)
  }
  // The jaws close before lifting. Only the wrist translates while the object is on the table.
  return function articulate(t: number) {
    const phase = (start: number, end: number) => ease((t - start) / (end - start))
    const grab = phase(0.16, 0.24) - phase(0.76, 0.84),
      transfer = phase(0.34, 0.66)
    const spin = (p: number[]) => Math.atan2(p[1] - baseZ, baseX - p[0])
    const yaw = T.MathUtils.lerp(spin(source), spin(destination), transfer)
    const reach = (p: number[]) => Math.hypot(p[0] - baseX, p[1] - baseZ)
    const d = T.MathUtils.lerp(reach(source), reach(destination), transfer)
    const lift = 0.71 * (phase(0.24, 0.42) - phase(0.58, 0.76))
    const height = 1.6 + 0.6 * (1 - phase(0, 0.16) + phase(0.84, 1)) + lift
    const dy = height - shoulder,
      dist = Math.hypot(d, dy)
    const a = Math.atan2(dy, d) + Math.acos((upper ** 2 + dist ** 2 - fore ** 2) / (2 * upper * dist))
    const ux = upper * Math.cos(a),
      uy = upper * Math.sin(a)
    arm.rotation.y = yaw
    link1.rotation.z = PI / 2 - a
    elbow.position.set(-ux, uy, 0)
    link2.rotation.z = PI / 2 - Math.atan2(dy - uy, d - ux)
    wrist.position.set(-d, dy, 0)
    fingers.forEach((f, i) => {
      f.position.x = (i * 2 - 1) * (0.448 - 0.08 * grab)
    })
    cube.position.set(baseX - d * Math.cos(yaw), 0.312 + lift, baseZ + d * Math.sin(yaw))
    cube.rotation.y = yaw
    contact.position.set(cube.position.x, 0.009, cube.position.z)
    contact.scale.setScalar(1 + lift * 0.62)
  }
}
export function robot(canvas: HTMLCanvasElement, hi = false) {
  const { scene, camera, render, resize } = studio(canvas, 5.94, hi)
  const move = armRig(scene, floor(scene))
  function pose(t: number, orbit = 0) {
    move(t)
    const v = -0.27 + orbit
    camera.position.set(9 * Math.sin(v), 4.72, 9 * Math.cos(v))
    camera.lookAt(-0.005, 1.66, 0.05)
    render()
  }
  return { resize, pose }
}
