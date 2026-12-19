import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Coordinates in a shopfront's frame. +Z faces its customers, +X follows the tram.
export const pi = Math.PI
export const tau = 2 * pi
export const arc = tau / 5
export const { sin, cos } = Math
export const rail = 8.32
export const road = 7.35
export const brass = 0xe69b4a
export const ink = 0x202836
export const shell = 0xffeac6
export const lamp = '#ffdf86'
export const light = '#fff6bb'
export const flame = '#ff843d'
export const brick = 0xcb5943
export const enamel = 0x277477
export type Point = [number, number, number]
export type Paint = number | string // Solid pigment or luminous glass

export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const identity = new T.Matrix4()
const up = new T.Vector3(0, 1, 0)
const origin = new T.Vector3()
const scale = new T.Vector3()
const rotation = new T.Quaternion()
const euler = new T.Euler()

function wash() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  for (const [t, a] of [
    [0, 1],
    [0.48, 0.61],
    [0.78, 0.14],
    [1, 0],
  ])
    gradient.addColorStop(t, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}

export class Workshop {
  readonly cube = new T.BoxGeometry()
  readonly rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.12)
  readonly sphere = new T.SphereGeometry(1, 10, 7)
  readonly crown = new T.IcosahedronGeometry(1, 0)
  readonly disk = new T.PlaneGeometry().rotateX(-pi / 2)
  readonly metal = new T.MeshLambertMaterial({ vertexColors: true })
  readonly lamps = new T.MeshBasicMaterial({ vertexColors: true })
  readonly pools = new T.MeshBasicMaterial({
    map: wash(),
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  })
  readonly reflected = new T.MeshBasicMaterial({
    map: this.pools.map,
    transparent: true,
    opacity: 0.51,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  readonly rounds = new Map<string, T.BufferGeometry>()
  readonly height = { value: 1 }
  readonly intensity = { value: 1 }
  readonly halos = new T.ShaderMaterial({
    uniforms: { screenHeight: this.height, power: this.intensity },
    vertexShader: `
      attribute vec3 tint;
      attribute float size;
      varying vec3 vTint;
      uniform float screenHeight;
      void main() {
        vec4 pos = modelViewMatrix * vec4(position,1.);
        gl_Position = projectionMatrix * pos;
        vTint = tint;
        gl_PointSize = size * screenHeight * projectionMatrix[1][1] * .5 / -pos.z;
      }`,
    fragmentShader: `
      varying vec3 vTint;
      uniform float power;
      void main() {
        float d=2.*length(gl_PointCoord - .5);
        float glow=pow(max(1.-d,0.),3.);
        gl_FragColor=vec4(vTint,glow*power);
      }`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  round(factor: number, n: number, ratio = 1) {
    const key = n + ':' + factor + ':' + ratio
    if (!this.rounds.has(key))
      this.rounds.set(key, new T.CylinderGeometry(factor, 1, 1, n, 1, false, 0, ratio * tau))
    return this.rounds.get(key)!
  }
  build(parent: T.Object3D, draw: (scene: Parts) => void, shadows = false) {
    const batch = new Batch(this, parent)
    draw(new Parts(batch, identity))
    batch.install(shadows)
  }
  moving(parent: T.Object3D, draw: (scene: Parts) => void) {
    const node = new T.Group()
    parent.add(node)
    this.build(node, draw)
    return node
  }
}

// Instance identical pieces together. A whole street of windows costs one draw.
class Batch {
  stamps = new Map<T.Material, Map<T.BufferGeometry, { matrix: T.Matrix4; paint: Paint }[]>>()
  lights: { p: T.Vector3; tint: T.Color; size: number }[] = []
  constructor(
    readonly kit: Workshop,
    readonly parent: T.Object3D,
  ) {}
  add(
    geo: T.BufferGeometry,
    matrix: T.Matrix4,
    paint: Paint,
    mat = typeof paint === 'string' ? this.kit.lamps : this.kit.metal,
  ) {
    if (!this.stamps.has(mat)) this.stamps.set(mat, new Map())
    const group = this.stamps.get(mat)!
    if (!group.has(geo)) group.set(geo, [])
    group.get(geo)!.push({ matrix, paint })
  }
  install(shadows: boolean) {
    for (const [material, shapes] of this.stamps) {
      for (const [shape, items] of shapes) {
        if (!shape.hasAttribute('color') && material.vertexColors) {
          // Darken the roots of the trees, the feet of the buildings and the
          // underside of each piece. One colour ramp per mould, shared by every copy.
          const v = shape.getAttribute('position')
          shape.computeBoundingBox()
          const { min, max } = shape.boundingBox!
          const ramp = new T.BufferAttribute(new Float32Array(v.count * 3), 3)
          for (let i = 0; i < v.count; i++) {
            const a = (v.getY(i) - min.y) / (max.y - min.y || 1)
            ramp.setXYZ(i, 0.689 + 0.434 * a, 0.606 + 0.493 * a, 0.668 + 0.384 * a)
          }
          shape.setAttribute('color', ramp)
        }
        const set = new T.InstancedMesh(shape, material, items.length)
        const color = new T.Color()
        items.forEach(({ matrix, paint }, i) => {
          set.setMatrixAt(i, matrix)
          set.setColorAt(i, color.set(paint))
        })
        set.castShadow = shadows && material === this.kit.metal
        set.receiveShadow = material === this.kit.metal
        set.renderOrder = material === this.kit.reflected ? 2 : 1
        this.parent.add(set)
      }
    }
    if (this.lights.length) {
      const dots = new T.BufferGeometry()
      dots.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          this.lights.flatMap((l) => l.p.toArray()),
          3,
        ),
      )
      dots.setAttribute(
        'tint',
        new T.Float32BufferAttribute(
          this.lights.flatMap((l) => l.tint.toArray()),
          3,
        ),
      )
      dots.setAttribute(
        'size',
        new T.Float32BufferAttribute(
          this.lights.map((l) => l.size),
          1,
        ),
      )
      const pts = new T.Points(dots, this.kit.halos)
      pts.renderOrder = 3
      this.parent.add(pts)
    }
  }
}

export class Parts {
  constructor(
    private batch: Batch,
    private transform: T.Matrix4,
  ) {}
  private pose(x: number, y: number, z: number, twist?: Point | number, w = 1, h = 1, d = 1) {
    if (typeof twist === 'number') euler.set(0, twist, 0)
    else if (twist) euler.set(...twist)
    else euler.set(0, 0, 0)
    rotation.setFromEuler(euler)
    return new T.Matrix4()
      .compose(origin.set(x, y, z), rotation, scale.set(w, h, d))
      .premultiply(this.transform)
  }
  at(x: number, y: number, z: number, twist?: Point | number, factor = 1) {
    return new Parts(this.batch, this.pose(x, y, z, twist, factor, factor, factor))
  }
  around(angle: number, radius: number, y = 0) {
    return this.at(sin(angle) * radius, y, cos(angle) * radius, angle)
  }
  private part(
    geo: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: Paint,
    twist?: Point | number,
  ) {
    this.batch.add(geo, this.pose(x, y, z, twist, w, h, d), c)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, twist?: Point | number) {
    this.part(this.batch.kit.cube, x, y, z, w, h, d, c, twist)
  }
  soft(x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, twist?: Point | number) {
    this.part(this.batch.kit.rounded, x, y, z, w, h, d, c, twist)
  }
  drum(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: Paint,
    factor = 1,
    n = 16,
    twist?: Point | number,
    ratio = 1,
  ) {
    this.part(this.batch.kit.round(factor, n, ratio), x, y, z, r, h, r, c, twist)
  }
  hoop(
    x: number,
    y: number,
    z: number,
    r: number,
    tube: number,
    c: Paint,
    twist: Point = [pi / 2, 0, 0],
    n = 48,
  ) {
    const shape = new T.TorusGeometry(r, tube, 6, n)
    this.part(shape, x, y, z, 1, 1, 1, c, twist)
  }
  ball(x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, faceted = false) {
    this.part(faceted ? this.batch.kit.crown : this.batch.kit.sphere, x, y, z, w, h, d, c)
  }
  rod(a: Point, b: Point, r: number, c: Paint, n = 8) {
    const start = new T.Vector3(...a)
    const delta = new T.Vector3(...b).sub(start)
    const len = delta.length()
    rotation.setFromUnitVectors(up, delta.normalize())
    const m = new T.Matrix4().compose(start.addScaledVector(delta, len / 2), rotation, scale.set(r, len, r))
    this.batch.add(this.batch.kit.round(1, n), m.premultiply(this.transform), c)
  }
  shade(x: number, y: number, z: number, w: number, d: number, c: Paint = 0x130f19) {
    this.batch.add(this.batch.kit.disk, this.pose(x, y, z, 0, w, 1, d), c, this.batch.kit.pools)
  }
  spill(x: number, y: number, z: number, w: number, d: number, c: Paint = 0xff9737) {
    this.batch.add(this.batch.kit.disk, this.pose(x, y, z, 0, w, 1, d), c, this.batch.kit.reflected)
  }
  glow(x: number, y: number, z: number, size: number, color: Paint = 0xff8431, intensity = 1) {
    this.batch.lights.push({
      p: new T.Vector3(x, y, z).applyMatrix4(this.transform),
      size,
      tint: new T.Color(color).multiplyScalar(intensity),
    })
  }
  sign(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    title: string,
    bg: string,
    fg: string,
    vertical = false,
  ) {
    const c = document.createElement('canvas')
    c.width = vertical ? 96 : Math.round((96 * w) / h)
    c.height = vertical ? Math.round((96 * h) / w) : 96
    const ctx = c.getContext('2d')!
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.strokeStyle = ctx.fillStyle = fg
    ctx.lineWidth = 3
    ctx.strokeRect(6, 6, c.width - 12, c.height - 12)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '800 61px Manrope, "TC Pinyin","Microsoft JhengHei",sans-serif'
    if (vertical)
      [...title].forEach((char, i) => ctx.fillText(char, 48, ((i + 0.5) * c.height) / title.length, 76))
    else ctx.fillText(title, c.width / 2, c.height / 2 + 1, c.width - 30)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const plane = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }))
    plane.applyMatrix4(this.pose(x, y, z))
    this.batch.parent.add(plane)
  }
}
