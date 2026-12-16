import { Assembly } from './assembly'
import * as T from 'three'
import { studio, group } from './studio'
import { armRig, floor } from './arm'
import { microphone, production, village } from './objects'

export const exhibits = ['overview', 'voice', 'factory', 'robot', 'town'] as const
export type Exhibit = (typeof exhibits)[number]
type Coord = [number, number, number, number, number]
// Position, yaw and scale on the shared bench, then in the close-up view.
const table: Coord[] = [
  [-1.663, 0, -1.872, 0.35, 0.811],
  [-1.52, 0, 1.487, 0.293, 0.618],
  [0.991, 0, -1.811, 0.085, 0.763],
  [1.443, 0, 1.409, -0.301, 0.521],
]
// Pull the four kits into separate rows as their housings come apart.
const openTable: Coord[] = [
  [-1.52, 0, -3.22, 1.078, 0.522],
  [-1.52, 0, 1.43, 0.435, 0.429],
  [1.662, 0, -3.44, 0.523, 0.44],
  [1.501, 0, 1.754, -0.34, 0.38],
]
const focus: Coord[] = [
  [0, 0, 0.465, 0.386, 1.092],
  [0, 0.225, 0, -0.449, 1.142],
  [0, 0, 0.218, 0.19, 0.929],
  [0, 0.109, 0, -0.439, 1.035],
]
// The outer pieces move along their mounting axes. Pull the model back
// a little in the same gesture to fit its full extent in the frame.
const open: Coord[] = [
  [0, 0, 0.82, 1.028, 0.842],
  [0, 0, 0, 0.52, 0.815],
  [0, 0, 0, 0.65, 0.75],
  [0, 0, 0, -0.33, 0.735],
]
export function exhibit(canvas: HTMLCanvasElement, hi = false) {
  const { scene, camera, resize, render } = studio(canvas, 6.39, hi)
  const penumbra = floor(scene, false)
  const groups = table.map(() => group(scene))
  const contact = penumbra.clone()
  contact.visible = true
  groups[2].add(contact)
  const kits = groups.map(() => new Assembly())
  const levels = new Float32Array(33)
  const move = [
    microphone(groups[0], kits[0], levels),
    production(groups[1], kits[1]),
    armRig(groups[2], contact, kits[2]),
    village(groups[3], kits[3]),
  ]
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
  function pose(view: Exhibit, v = 0, orbit = 0, start?: Coord[], mix = 1, spread = 0, previousSpread = 0) {
    const selected = exhibits.indexOf(view) - 1
    groups.forEach((g, i) => {
      const dst = selected === i ? [...focus[i]] : table[i].slice()
      if (selected >= 0 && selected !== i) dst[4] = 0
      const shown = selected < 0 || selected === i
      if (shown) {
        const end = selected < 0 ? openTable[i] : open[i]
        for (let j = 0; j < 5; j++) dst[j] = T.MathUtils.lerp(dst[j], end[j], spread)
        if (selected === i) dst[3] += orbit
      }
      const [x, y, z, a, k] = dst.map((end, j) => (start ? T.MathUtils.lerp(start[i][j], end, mix) : end))
      g.visible = k > 0.001
      g.position.set(x, y, z)
      g.rotation.y = a
      g.scale.setScalar(k)
      if (g.visible) {
        const separation = T.MathUtils.lerp(previousSpread, shown ? spread : 0, mix)
        kits[i].open(separation)
        // On the shared table the arm lifts the block to inspect it, then
        // sets it down at the same point. The full transfer plays solo.
        const motion = selected < 0 && i === 2 ? 0.47 * Math.sin(v * Math.PI) : v
        move[i](shown ? motion : 0, selected === i, separation)
      }
    })
    camera.position.set(0, 5.92, 8.8)
    camera.lookAt(0, 1.44, 0)
    render()
  }
  return { pick, pose, transforms, resize, levels }
}
