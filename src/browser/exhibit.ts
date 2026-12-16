import * as T from 'three'
import { studio, group } from './studio'
import { armRig, floor } from './arm'
import { microphone, production, village } from './objects'

export const exhibits = ['overview', 'voice', 'factory', 'robot', 'town'] as const
export type Exhibit = (typeof exhibits)[number]
type Coord = [number, number, number, number, number]
// Position, yaw and scale on the shared bench, then in the close-up view.
const table: Coord[] = [
  [-1.67, 0, -1.12, 0.35, 0.884],
  [-1.42, 0, 1.21, 0.293, 0.64],
  [0.945, 0, -1.4, 0.1, 0.827],
  [1.413, 0, 1.17, -0.333, 0.569],
]
const focus: Coord[] = [
  [0, 0, 0, 0.386, 1.096],
  [0, 0.225, 0, -0.449, 1.142],
  [0, 0, 0, 0.19, 0.972],
  [0, 0.109, 0, -0.439, 1.035],
]
export function exhibit(canvas: HTMLCanvasElement, hi = false) {
  const { scene, camera, resize, render } = studio(canvas, 6.39, hi)
  const penumbra = floor(scene, false)
  const groups = table.map(() => group(scene))
  const contact = penumbra.clone()
  contact.visible = true
  groups[2].add(contact)
  const move = [microphone(groups[0]), production(groups[1]), armRig(groups[2], contact), village(groups[3])]
  const ray = new T.Raycaster()
  const transforms = () =>
    groups.map((g) => [g.position.x, g.position.y, g.position.z, g.rotation.y, g.scale.x] as Coord)
  function pick(px: number, py: number) {
    ray.setFromCamera(new T.Vector2(px * 2 - 1, 1 - 2 * py), camera)
    let object = ray.intersectObjects(groups, true).find((x) => x.object.castShadow)?.object
    if (!object) return
    while (object.parent && object.parent !== scene) object = object.parent
    return exhibits[groups.findIndex((g) => g === object) + 1]
  }
  function pose(view: Exhibit, v = 0, orbit = 0, start?: Coord[], mix = 1) {
    const selected = exhibits.indexOf(view) - 1
    groups.forEach((g, i) => {
      const dst = selected === i ? [...focus[i]] : table[i].slice()
      if (selected >= 0 && selected !== i) dst[4] = 0
      if (selected === i) dst[3] += orbit
      const [x, y, z, a, k] = dst.map((end, j) => (start ? T.MathUtils.lerp(start[i][j], end, mix) : end))
      g.visible = k > 0.001
      g.position.set(x, y, z)
      g.rotation.y = a
      g.scale.setScalar(k)
      if (g.visible) move[i](selected === i ? v : 0, selected === i)
    })
    camera.position.set(0, 5.92, 8.8)
    camera.lookAt(0, 1.44, 0)
    render()
  }
  return { pick, pose, transforms, resize }
}
