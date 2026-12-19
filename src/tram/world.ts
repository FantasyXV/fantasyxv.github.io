import * as T from 'three'
import { Workshop, cos, sin, rail } from './workshop.ts'
import { plinth } from './base.ts'
import { carriage } from './car.ts'
import { shop } from './shop'
import type { District } from './district'
import { horizon } from './sky.ts'

import type { Frame } from './camera.ts'
import { views } from './camera.ts'

export function railway(canvas: HTMLCanvasElement, district: District, hi = false) {
  const { line, stations } = district
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: hi,
    powerPreference: 'low-power',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(26, 1, 0.16, 95)
  const room = new T.HemisphereLight(
    line === 'harbor' ? 0xaddbff : 0x97a7d9,
    line === 'harbor' ? 0x8e8d9a : 0xb36769,
    1.174,
  )
  const sun = new T.DirectionalLight(0xffb969, 3.55)
  sun.position.set(-9, 9, 1)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(hi ? 3072 : 1536)
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.7, far: 28 })
  sun.shadow.normalBias = 0.019
  sun.shadow.bias = -0.00014
  sun.shadow.radius = 3
  const edge = new T.DirectionalLight(0x91beed, 1.35)
  edge.position.set(5, 5, -6)
  const bounce = new T.DirectionalLight(0xffd4a4, 0.81)
  bounce.position.set(1, 4, 8)
  const street = new T.PointLight(0xffbb71, 4.734, 6.25, 2)
  const headlight = new T.PointLight(0xff9544, 1.48, 3.15, 2)
  const haze = (scene.fog = new T.Fog(0x574268, 15, 28))
  scene.add(room, sun, edge, bounce, street, headlight)
  const amber = new T.Color(line === 'harbor' ? 0xffda91 : 0xffb969),
    blue = new T.Color(0x94bafe)
  function lighting(moon: number) {
    sun.color.lerpColors(amber, blue, moon)
    sun.intensity = 3.55 - 2.38 * moon
    bounce.intensity = 0.81 - 0.584 * moon
    room.intensity = 1.174 - 0.56 * moon
    edge.intensity = 1.35 + 0.56 * moon
    kit.intensity.value = 1 + 0.33 * moon
    kit.reflected.opacity = 0.51 + 0.22 * moon
    street.intensity = 4.678 + moon * 0.917
  }
  const kit = new Workshop()
  lighting(0)
  kit.build(scene, (p) => plinth(p, line), true)
  const turnScenery = district.landscape(kit, scene)
  const acts = stations.map(({ make }, i) => make(kit, shop(scene, i)))
  function restore(choices: Map<number, number>) {
    acts.forEach((act, i) => {
      const [choice, at] = stations[i].initial
      act(choices.get(i) ?? choice, choices.has(i) ? 1 : at)
    })
  }
  restore(new Map())
  const truck = new T.Group()
  scene.add(truck)
  const car = kit.moving(truck, (p) => carriage(p, line))
  car.position.z = rail - 0.032

  function resize(w: number, h: number, density = 1) {
    renderer.setPixelRatio(density)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    kit.height.value = canvas.height
  }
  const target = new T.Vector3()
  let hills: ReturnType<typeof horizon> | undefined
  let dark = false
  function removeSky() {
    if (!hills) return
    scene.remove(hills)
    hills.geometry.dispose()
    hills.material.map!.dispose()
    hills.material.dispose()
    hills = undefined
  }
  function frame(f: Frame) {
    if (hills) {
      hills.visible = false
      camera.fov = 26
      camera.updateProjectionMatrix()
    }
    const { angle, depth, span, focus, train, tilt, yaw = 0 } = f
    turnScenery?.(train)
    truck.rotation.y = train
    street.position.set(sin(angle) * 8.977, 3.263, cos(angle) * 8.977)
    headlight.position.set(sin(train + 0.176) * rail, 0.951, cos(train + 0.176) * rail)
    const distance = span / (2 * Math.tan((camera.fov * Math.PI) / 360))
    target.set(sin(angle) * depth, focus, cos(angle) * depth)
    camera.position
      .set(
        cos(tilt) * sin(angle + yaw) * distance,
        sin(tilt) * distance,
        cos(tilt) * cos(angle + yaw) * distance,
      )
      .add(target)
    haze.near = distance + 1
    haze.far = haze.near + 15.5
    camera.lookAt(target)
    renderer.render(scene, camera)
  }
  // A seat at the front of the car. The lens pans toward a project on
  // approach and turns back to the curved rails as the tram accelerates.
  function ride(position: number, look: number, night: boolean, samples: number[], stillPhase?: number) {
    if (!hills || dark !== night) {
      removeSky()
      hills = horizon(night, line)
      scene.add(hills)
      dark = night
    }
    hills.visible = true
    const cycle = Math.PI * 2
    const at = Math.round(position)
    const i = ((at % 5) + 5) % 5
    const path = position - (0.702 * sin(cycle * position)) / cycle
    const delta = path - at
    const turn = (cycle / 5) * path - 0.26
    const a = Math.min(1, Math.max(0, 1 - (Math.abs(delta) - 0.045) * 2.96))
    const weight = a * a * (3 - 2 * a)
    const direction = turn + 0.566 + (0.658 + 0.828 * delta) * weight + look
    const slope = -0.166 + (stations[i].slope + 0.166) * weight
    const y = 2.372 + (stations[i].eye - 2.372) * weight
    camera.fov = (2 * Math.atan(Math.max(0.673, Math.min(1.104, 0.8 / camera.aspect))) * 180) / Math.PI
    camera.updateProjectionMatrix()
    camera.position.set(8.917 * sin(turn), y, 8.917 * cos(turn))
    hills.position.copy(camera.position)
    target.set(cos(direction), slope, -sin(direction)).add(camera.position)
    camera.lookAt(target)
    turnScenery?.(turn)
    truck.rotation.y = turn - 0.186
    street.position.set(sin(turn + 0.252) * 8.977, 3.263, cos(turn + 0.252) * 8.977)
    headlight.position.set(sin(turn) * rail, 0.68, cos(turn) * rail)
    haze.near = 4.125
    haze.far = 18.15
    const elapsed = position - at
    const phase =
      stillPhase ??
      stations[i].playhead?.((elapsed + 0.5) * 8.4) ??
      Math.min(1, Math.max(0, 0.5 + elapsed * 1.475))
    acts[i](samples[i], phase)
    renderer.render(scene, camera)
  }
  function dispose() {
    const textures = new Set<T.Texture>()
    const geometry = new Set<T.BufferGeometry>(),
      paints = new Set<T.Material>()
    scene.traverse((item) => {
      if (item instanceof T.InstancedMesh) item.dispose()
      if (item instanceof T.Mesh || item instanceof T.Points) {
        geometry.add(item.geometry)
        paints.add(item.material)
        if (item.material.map) textures.add(item.material.map)
      }
    })
    textures.forEach((t) => t.dispose())
    geometry.forEach((g) => g.dispose())
    paints.forEach((m) => m.dispose())
    sun.shadow.dispose()
    // Another district may take over the same context. Upload flags
    // left by the old panorama are illegal for WebGL's 3D textures.
    if (!renderer.getContext().isContextLost()) renderer.resetState()
    renderer.dispose()
  }
  // Only the front booths are clickable. Never raycast the thousands of
  // individual windows and roof tiles while the pointer moves.
  const bounds = new T.Box3(new T.Vector3(-2.36, 0.192, 3.981), new T.Vector3(2.36, 4.036, 6.931))
  const picks = views.map(({ angle }) => new T.Matrix4().makeRotationY(-angle))
  const nose = new T.Box3(new T.Vector3(-1.26, 0.088, rail - 0.52), new T.Vector3(1.26, 1.44, rail + 0.52))
  const local = new T.Ray(),
    rotation = new T.Matrix4()
  const ray = new T.Raycaster()
  const pointer = new T.Vector2()
  const point = new T.Vector3()
  // Use the actual textured plane so turning or zooming never moves a
  // letter away from the corresponding touch target.
  const radio = scene.getObjectByName('pinyin-radio')
  function tune(x: number, y: number, n: number) {
    if (!radio) return -1
    ray.setFromCamera(pointer.set(x, y), camera)
    const hit = ray.intersectObject(radio, false)[0]?.uv
    if (!hit) return -1
    const u = (hit.x * 640 - 12) / (640 - 24)
    return Math.min(n - 1, Math.max(0, Math.floor(u * n)))
  }
  function pick(x: number, y: number) {
    ray.setFromCamera(pointer.set(x, y), camera)
    let selected = -1
    let distance = Infinity
    const carAngle = truck.rotation.y
    local.copy(ray.ray).applyMatrix4(rotation.makeRotationY(-carAngle))
    if (local.origin.z > 0 && local.intersectsBox(nose))
      return ((Math.ceil((carAngle * 5) / (2 * Math.PI)) % 5) + 5) % 5
    picks.forEach((unit, i) => {
      local.copy(ray.ray).applyMatrix4(unit)
      if (local.origin.z < 0 || !local.intersectBox(bounds, point)) return
      const d = local.origin.distanceTo(point)
      if (d < distance) {
        selected = i
        distance = d
      }
    })
    return selected
  }
  return { frame, lighting, resize, dispose, pick, tune, acts, ride, restore }
}
