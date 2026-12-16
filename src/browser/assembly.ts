import * as T from 'three'
import { group } from './studio'

type Point = [number, number, number]

// Keep assembly travel local to the parent. An axial offset on a wrist or
// hinge then follows the joint at every pose and turntable angle.
export class Assembly {
  private parts: { part: T.Group; travel: T.Vector3; guide?: T.Line }[] = []
  private ink = new T.LineDashedMaterial({
    color: 0xffb779,
    dashSize: 0.075,
    gapSize: 0.043,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
  private extent = 0

  layer(parent: T.Object3D, travel: Point, anchor?: Point) {
    const part = group(parent)
    let guide: T.Line | undefined
    if (anchor) {
      const path = new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(...travel)])
      guide = new T.Line(path, this.ink)
      guide.position.set(...anchor)
      guide.computeLineDistances()
      guide.visible = false
      parent.add(guide)
    }
    this.parts.push({ part, travel: new T.Vector3(...travel), guide })
    return part
  }

  open(amount: number) {
    if (this.extent === amount) return
    this.extent = amount
    for (const { part, travel, guide } of this.parts) {
      part.position.copy(travel).multiplyScalar(amount)
      if (guide) {
        guide.visible = amount > 0.1
        guide.scale.setScalar(amount)
      }
    }
  }
}
