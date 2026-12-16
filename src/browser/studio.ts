import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export const PI = Math.PI
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
export function put<G extends T.BufferGeometry>(
  parent: T.Object3D,
  geo: G,
  mat: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = mat instanceof T.MeshStandardMaterial
  parent.add(m)
  return m
}
export function box(
  p: T.Object3D,
  m: T.Material,
  w: number,
  h: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
  r = 0.02,
) {
  return put(p, r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
}
export function cyl(p: T.Object3D, m: T.Material, r: number, h: number, x = 0, y = 0, z = 0, b = r, n = 56) {
  return put(p, new T.CylinderGeometry(r, b, h, n), m, x, y, z)
}
export function finish(color: number, metalness = 0.15, roughness = 0.32) {
  return new T.MeshStandardMaterial({ color, roughness, metalness })
}
export function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function studio(canvas: HTMLCanvasElement, span: number, hi = false) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: hi })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.1, 70)
  const room = new RoomEnvironment()
  const generator = new T.PMREMGenerator(renderer)
  const reflection = generator.fromScene(room, 0.04)
  scene.environment = reflection.texture
  scene.environmentIntensity = 0.48
  room.dispose()
  generator.dispose()
  const key = new T.DirectionalLight(0xfff7eb, 2.5)
  key.position.set(-4, 7, 3)
  key.castShadow = true
  key.shadow.mapSize.setScalar(hi ? 2048 : 1024)
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, near: 1, far: 18 })
  key.shadow.normalBias = 0.009
  key.shadow.bias = -0.00022
  key.shadow.radius = 4
  const edge = new T.DirectionalLight(0xc2dafa, 3.5)
  edge.position.set(3, 4, -5)
  const fill = new T.DirectionalLight(0xffe2d1, 0.35)
  fill.position.set(-2, 1, -5)
  scene.add(key, edge, fill)
  function resize(w: number, h: number, density = 1) {
    renderer.setPixelRatio(density)
    renderer.setSize(w, h, false)
    camera.top = (span * h) / w / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  function dispose() {
    reflection.dispose()
    key.shadow.dispose()
    renderer.dispose()
  }
  return { scene, camera, resize, render: () => renderer.render(scene, camera), dispose }
}
