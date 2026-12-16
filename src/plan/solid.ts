import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { studio, group, paint, finish } from '../browser/studio'
import { limits, room, axle, type Drawing, type Review } from './geometry'

const size = 0.425
const steel = 0x708da2,
  deep = 0x142b3b,
  graphite = 0x2f4354,
  enamel = 0xb1cdd6,
  glass = 0x1b6679
const brass = 0xff962c,
  light = 0xfff5dd,
  stripe = 0x31c1d5,
  green = 0x4df1bc,
  fault = 0xff4b38

// The isometric preview reads the same centimetre coordinates as the plan.
// The housings share geometry and a draw call, even after adding more machines.
export function planScene(canvas: HTMLCanvasElement) {
  const view = studio(canvas, 7)
  const { scene, camera } = view
  scene.environmentIntensity = 0.42
  const stage = group(scene)
  stage.scale.setScalar(size)
  const shell = new RoundedBoxGeometry(1, 1, 1, 1, 0.04)
  const coat = finish(0xffffff, 0.33, 0.38)
  const cabinets = new T.InstancedMesh(shell, coat, 1400)
  cabinets.castShadow = cabinets.receiveShadow = true
  cabinets.frustumCulled = false
  stage.add(cabinets)
  const whole = new T.Matrix4(),
    part = new T.Matrix4(),
    rotation = new T.Matrix4()
  const colour = new T.Color()
  let index = 0
  function panel(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    part.makeScale(w, h, d).setPosition(x, y, z)
    cabinets.setMatrixAt(index, whole.multiplyMatrices(rotation, part))
    cabinets.setColorAt(index++, colour.setHex(c))
  }
  const base = finish(0x314961, 0.35, 0.46)
  const slab = new T.Mesh(shell, base)
  slab.position.y = -0.17
  slab.scale.set(12.18, 0.32, 8.18)
  slab.receiveShadow = true
  stage.add(slab)
  const map = paint(1536, 1024, () => {})
  const board = new T.PlaneGeometry(12, 8)
  const surface = new T.MeshStandardMaterial({ map, roughness: 0.72 })
  const plate = new T.Mesh(board, surface)
  plate.rotation.x = -Math.PI / 2
  plate.receiveShadow = true
  stage.add(plate)
  let previous = ''
  function floor(plan: Drawing, issue: boolean) {
    const key = plan.aisle + '-' + issue
    if (previous === key) return
    previous = key
    const c = (map.image as HTMLCanvasElement).getContext('2d')!
    c.save()
    c.scale(1.28, 1.28)
    c.fillStyle = '#1d3b53'
    c.fillRect(0, 0, 1200, 800)
    c.strokeStyle = '#42617a'
    c.lineWidth = 0.65
    c.beginPath()
    for (let x = 0; x <= 1200; x += 50) {
      c.moveTo(x, 0)
      c.lineTo(x, 800)
    }
    for (let y = 0; y <= 800; y += 50) {
      c.moveTo(0, y)
      c.lineTo(1200, y)
    }
    c.stroke()
    c.fillStyle = issue ? '#80382b' : '#1c656a'
    const x = axle - plan.aisle / 2
    c.fillRect(x, 0, plan.aisle, 800)
    c.fillStyle = issue ? '#f69063' : '#7de5c9'
    c.fillRect(x, 0, 4, 800)
    c.fillRect(x + plan.aisle - 4, 0, 4, 800)
    c.strokeStyle = issue ? '#ffc1aa' : '#9cf0d2'
    c.lineWidth = 4
    for (let y = 45; y < 800; y += 120) {
      c.beginPath()
      c.moveTo(578, y + 20)
      c.lineTo(600, y)
      c.lineTo(622, y + 20)
      c.stroke()
    }
    c.lineWidth = 2
    c.strokeStyle = '#dbeae8'
    c.strokeRect(1, 1, 1198, 798)
    c.restore()
    map.needsUpdate = true
  }

  const trolley = group(stage)
  function partOfCart(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    const mesh = new T.Mesh(shell, finish(c, 0.24, 0.47))
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.castShadow = mesh.receiveShadow = true
    trolley.add(mesh)
  }
  partOfCart(graphite, 0, 0.12, 0, 1.65, 0.2, 1.32)
  partOfCart(brass, 0, 0.29, 0, 1.8, 0.27, 1.4)
  partOfCart(deep, 0, 0.44, 0, 1.53, 0.07, 1.16)
  partOfCart(light, 0, 0.54, 0, 1.14, 0.18, 0.91)
  for (const s of [-1, 1]) {
    partOfCart(green, s * 0.6, 0.28, -0.703, 0.33, 0.07, 0.04)
    partOfCart(steel, s * 0.32, 0.66, 0, 0.07, 0.04, 0.87)
    for (const k of [-1, 1]) partOfCart(deep, s * 0.85, 0.11, k * 0.39, 0.09, 0.19, 0.28)
  }
  const shapes: { id: number; bounds: T.Box3 }[] = []
  function layout(plan: Drawing, id: number, checks: Review) {
    floor(plan, checks.narrow || !!checks.obstacle)
    index = shapes.length = 0
    for (const m of plan.machines) {
      const b = limits(m)
      shapes.push({
        id: m.id,
        bounds: new T.Box3(
          new T.Vector3(b.left / 100 - 6, 0, b.top / 100 - 4),
          new T.Vector3(b.right / 100 - 6, 1.55, b.bottom / 100 - 4),
        ),
      })
      rotation
        .makeRotationY((-m.angle * Math.PI) / 180)
        .setPosition((m.x - axle) / 100, 0, (m.y - room.h / 2) / 100)
      const invalid = checks.conflicts.has(m.id)
      const select = m.id === id
      const casing = invalid ? fault : select ? brass : enamel
      const trim = select ? light : invalid ? brass : stripe
      panel(deep, 0, 0.13, 0, 1.96, 0.24, 1.48)
      panel(graphite, 0, 0.24, 0, 1.99, 0.15, 1.49)
      panel(casing, 0, 0.89, -0.08, 1.98, 1.21, 1.32)
      panel(casing, -0.82, 0.85, 0.62, 0.3, 1.1, 0.2)
      panel(casing, 0.68, 0.85, 0.62, 0.56, 1.1, 0.2)
      panel(deep, -0.138, 0.85, 0.627, 1.02, 0.97, 0.135)
      panel(glass, -0.138, 0.85, 0.706, 0.95, 0.8, 0.023)
      // Cabinet vents and the service hatch face the back of the aisle.
      panel(steel, 0.23, 0.81, -0.742, 1.16, 0.9, 0.018)
      panel(casing, 0.23, 0.81, -0.754, 1.1, 0.85, 0.018)
      panel(deep, 0.66, 0.81, -0.766, 0.06, 0.2, 0.02)
      for (let j = 0; j < 5; j++) panel(graphite, -0.656, 1.02 - j * 0.09, -0.745, 0.36, 0.046, 0.02)
      panel(trim, 0, 1.36, -0.746, 1.93, 0.05, 0.02)
      panel(graphite, -0.992, 0.924, 0.12, 0.017, 0.5, 0.55)
      for (let j = 0; j < 4; j++) panel(steel, -1.002, 0.75 + j * 0.1, 0.12, 0.02, 0.056, 0.47)
      panel(steel, -0.138, 0.91, 0.727, 0.056, 0.88, 0.036)
      panel(deep, 0.678, 1.046, 0.727, 0.366, 0.47, 0.04)
      panel(stripe, 0.678, 1.12, 0.75, 0.286, 0.213, 0.012)
      panel(invalid ? brass : green, 0.58, 0.875, 0.75, 0.057, 0.055, 0.022)
      panel(steel, 0.72, 0.875, 0.75, 0.148, 0.055, 0.022)
      panel(graphite, 0, 1.411, 0.651, 1.97, 0.12, 0.16)
      panel(trim, 0, 1.405, 0.742, 1.9, 0.05, 0.012)
      panel(graphite, -0.12, 1.49, -0.12, 1.23, 0.062, 0.66)
      for (let j = 0; j < 9; j++) panel(steel, -0.6 + j * 0.12, 1.54, -0.12, 0.05, 0.036, 0.54)
      panel(deep, 0.79, 1.59, -0.53, 0.058, 0.28, 0.058)
      panel(invalid ? fault : green, 0.79, 1.78, -0.53, 0.088, 0.12, 0.088)
      if (select) panel(light, 0, 0.03, 0.731, 1.95, 0.06, 0.038)
    }
    cabinets.count = index
    cabinets.instanceMatrix.needsUpdate = true
    if (cabinets.instanceColor) cabinets.instanceColor.needsUpdate = true
  }
  let aspect = 1
  function resize(w: number, h: number) {
    aspect = w / h
    view.resize(w, h, Math.min(devicePixelRatio, 1.7))
  }
  function show(cartY: number, angle: number, opened = 1) {
    trolley.visible = cartY >= -70 && cartY <= room.h + 70
    trolley.position.z = (cartY - room.h / 2) / 100
    const yaw = angle * opened
    const elevation = Math.PI * 0.499 - opened * 0.89
    const sin = Math.abs(Math.sin(yaw)),
      cos = Math.abs(Math.cos(yaw))
    const height = ((12.2 * sin + 8.2 * cos) * Math.sin(elevation) + 2.16 * Math.cos(elevation)) * aspect
    const half = Math.max(12.2 * cos + 8.2 * sin, height) * size * 0.54
    const radius = 10 * Math.cos(elevation),
      mid = 0.29 * opened
    camera.left = -half
    camera.right = half
    camera.top = half / aspect
    camera.bottom = -camera.top
    camera.position.set(-radius * Math.sin(yaw), 10 * Math.sin(elevation) + mid, radius * Math.cos(yaw))
    camera.lookAt(0, mid, 0)
    camera.updateProjectionMatrix()
    view.render()
  }
  // Map a pointer to the floor even when it lands on the roof of a machine.
  // The initial grab offset keeps the item under the pointer across the drag.
  const plane = new T.Plane(new T.Vector3(0, 1, 0), 0)
  function pick(u: number, v: number) {
    const hit = new T.Raycaster()
    hit.setFromCamera(new T.Vector2(u * 2 - 1, 1 - v * 2), camera)
    const ray = hit.ray.applyMatrix4(stage.matrixWorld.clone().invert())
    const point = new T.Vector3()
    let nearest = Infinity,
      id = 0
    for (const shape of shapes) {
      if (!ray.intersectBox(shape.bounds, point)) continue
      const d = point.distanceTo(ray.origin)
      if (d < nearest) {
        nearest = d
        id = shape.id
      }
    }
    ray.intersectPlane(plane, point)
    return { id, x: axle + point.x * 100, y: room.h / 2 + point.z * 100 }
  }
  function project(id: number) {
    const position = shapes.find((item) => item.id === id)!.bounds.getCenter(new T.Vector3())
    position.y = 1.88
    position.applyMatrix4(stage.matrixWorld).project(camera)
    return { left: (position.x + 1) * 50, top: (1 - position.y) * 50 }
  }
  function dispose() {
    cabinets.dispose()
    for (const item of [shell, coat, base, board, map, surface]) item.dispose()
    for (const part of trolley.children) if (part instanceof T.Mesh) part.material.dispose()
    view.dispose()
  }
  return { layout, resize, show, pick, project, dispose }
}
