import * as T from 'three'
import { Workshop, brass, ink } from '../src/tram/workshop'
import { terminal } from '../src/tram/mountain/digits'

// A second view of the computer at stop M01. The orthographic camera keeps
// its monitor flat, so the code page can project live SVG into the frame.
export function computer() {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power',
  })
  const width = 1440
  const height = 1200
  renderer.setSize(width, height)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const span = 3.04
  const camera = new T.OrthographicCamera(
    (-span * width) / height,
    (span * width) / height,
    span,
    -span,
    0.2,
    40,
  )
  camera.position.set(2.95, 6.47, 10)
  camera.lookAt(0, 1.72, 0)
  const sky = new T.HemisphereLight(0x98bbf8, 0xc76e41, 0.86)
  const sun = new T.DirectionalLight(0xffc675, 2.85)
  sun.position.set(-8, 7, 4)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(2048)
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.7, far: 24 })
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.0001
  sun.shadow.radius = 4
  const rim = new T.DirectionalLight(0x94c0ff, 2.55)
  rim.position.set(5, 4, -5)
  const lamp = new T.PointLight(0xff8c31, 5, 4, 2)
  lamp.position.set(1.1, 3.85, 0.72)
  const bounce = new T.PointLight(0x54ffc5, 1.64, 2.61, 2)
  bounce.position.set(-0.49, 1.83, 0.94)
  scene.add(sky, sun, rim, lamp, bounce)
  const kit = new Workshop()
  kit.height.value = height * 9.6
  kit.intensity.value = 1.25
  kit.build(scene, terminal, true)
  kit.build(
    scene,
    (p) => {
      p.soft(0, -0.113, -0.18, 5.51, 0.266, 3.8, 0x733822)
      p.soft(0, -0.215, -0.18, 5.518, 0.066, 3.81, brass)
      p.soft(0, -0.261, -0.18, 5.4, 0.119, 3.75, ink)
    },
    true,
  )
  renderer.render(scene, camera)
  // Project the three corners of the computer's screen into the 840 × 700 SVG.
  const project = (x: number, y: number) => {
    const point = new T.Vector3(-0.57 + x, 2.559 + y, 0.302).project(camera)
    return new T.Vector2((point.x + 1) * 420, (1 - point.y) * 350)
  }
  const start = project(-2.193 / 2, 1.629 / 2)
  const right = project(2.193 / 2, 1.629 / 2)
    .sub(start)
    .divideScalar(520)
  const down = project(-2.193 / 2, -1.629 / 2)
    .sub(start)
    .divideScalar(386)
  const matrix = [right.x, right.y, down.x, down.y, start.x, start.y]
    .map((v) => Number(v.toFixed(5)))
    .join(' ')
  const image = renderer.domElement.toDataURL('image/webp', 0.9)
  renderer.dispose()
  return { image, matrix }
}
