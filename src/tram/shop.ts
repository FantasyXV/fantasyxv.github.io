import * as T from 'three'
import { type Parts, arc, lamp, ink, brass, pi, seeded, flame } from './workshop.ts'
import { leaves } from './taipei.ts'

export type Act = (choice: number, progress: number, syllable?: number) => void
export function shop(scene: T.Scene, index: number) {
  const unit = new T.Group()
  scene.add(unit)
  unit.rotation.y = index * arc
  const floor = new T.Group()
  floor.position.set(0, 0.161, 5.46)
  unit.add(floor)
  return floor
}

// Animated enamel signs only need fresh lettering as the message changes.
export function display(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  width = 512,
  name = '',
) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = Math.round((width * h) / w)
  const ctx = c.getContext('2d')!
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 2
  const pane = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }))
  pane.name = name
  pane.position.set(x, y, z)
  parent.add(pane)
  return (draw: (d: CanvasRenderingContext2D, w: number, h: number) => void) => {
    ctx.save()
    draw(ctx, c.width, c.height)
    ctx.restore()
    tex.needsUpdate = true
  }
}

export function pavement(p: Parts, n: number) {
  const rand = seeded(13 + n)
  p.box(0, 0.036, -0.154, 5.246, 0.075, 3.284, 0x877268)
  for (let i = 0; i < 15; i++) {
    for (let j = 0; j < 4; j++) {
      const color = [0xb99d81, 0xc49775, 0xd1a87f, 0xd1ac86][Math.floor(rand() * 4)]
      p.box((i - 7) * 0.348, 0.083, 1.298 - 0.329 * j, 0.337, 0.048, 0.318, color)
    }
  }
  p.box(0, 0.108, 1.105, 5.071, 0.009, 0.091, 0xd8984f)
  p.box(0, 0.108, 1.015, 5.071, 0.009, 0.021, 0xd49945)
}

export function awning(p: Parts, width: number, count: number, a: number, b: number) {
  for (let i = 0; i < count; i++) {
    const x = ((i - (count - 1) * 0.5) * width) / count
    const color = i % 2 ? a : b
    p.box(x, -0.103, 0.282, width / count, 0.063, 0.624, color, [0.36, 0, 0])
    p.box(x, -0.245, 0.567, width / count, 0.102, 0.047, color)
    p.ball(x, -0.29, 0.567, (width / count) * 0.5, 0.069, 0.022, color)
  }
  for (const s of [-1, 1]) {
    p.rod([s * width * 0.449, -0.497, 0.021], [s * width * 0.449, -0.216, 0.498], 0.018, brass)
  }
  p.box(0, -0.209, 0.409, width * 0.96, 0.024, 0.081, lamp)
}

export function pot(p: Parts, t: number) {
  p.shade(0, 0.003, 0, 0.73, 0.61)
  p.drum(0, 0.147, 0, 0.135, 0.287, 0x994324, 1.39, 8)
  p.drum(0, 0.281, 0, 0.219, 0.063, 0xc76b41, 1, 8)
  p.drum(0, 0.319, 0, 0.191, 0.021, 0x4c3426, 1, 8)
  const rand = seeded(t)
  for (let i = 0; i < 12; i++) {
    const stem = p.at(0, 0.308, 0, i * pi * 0.774).at(0, 0, 0, [rand() * 1.28, 0, 0])
    stem.ball(0, 0.177, 0, 0.117, 0.179 + 0.161 * rand(), 0.13, leaves[i % leaves.length], true)
    if (i % 4 === 0) stem.ball(0, 0.343, 0, 0.072, 0.072, 0.066, 0xff8648, true)
  }
}

export function lantern(p: Parts, drop = 0.18) {
  p.rod([0, drop + 0.178, 0], [0, 0.16, 0], 0.011, ink)
  p.drum(0, 0.172, 0, 0.083, 0.057, brass)
  p.ball(0, 0, 0, 0.153, 0.197, 0.153, '#ff7435')
  p.drum(0, 0, 0, 0.158, 0.021, flame)
  p.drum(0, -0.177, 0, 0.085, 0.045, brass)
  p.drum(0, -0.242, 0, 0.034, 0.118, 0xc43125, 0.6, 6)
  p.glow(0, 0, 0.105, 1.226, 0xff6331, 1.45)
  p.glow(0, 0, -0.105, 0.77, 0xff5222, 1.03)
}

export function vent(p: Parts) {
  p.soft(0, 0, 0, 0.694, 0.437, 0.319, 0xb7ae98)
  p.drum(-0.1, 0, 0.169, 0.181, 0.041, ink, 1, 16, [pi / 2, 0, 0])
  p.drum(-0.1, 0, 0.192, 0.061, 0.026, 0xabad97, 1, 16, [pi / 2, 0, 0])
  for (let i = -2; i <= 2; i++) p.box(-0.117, 0.049 * i, 0.213, 0.303, 0.013, 0.013, 0xbbc4ac)
  p.box(0.224, 0.091, 0.163, 0.125, 0.084, 0.03, 0x40667d)
}
