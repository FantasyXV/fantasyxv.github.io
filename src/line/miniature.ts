import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { finish, group, paint, studio } from '../browser/studio'
import { type Line, type Station, type Frame, type Occupant } from './model'

const turn = Math.PI / 2
const widths = {
  conveyor: 4.1,
  buffer: 2.5,
  machine: 3.35,
  inspect: 2.05,
  press: 2.55,
  wash: 2.62,
  label: 2.4,
  pack: 2.66,
}
const serial = {
  conveyor: 'IN',
  buffer: 'Q',
  machine: 'CNC',
  inspect: 'QC',
  press: 'FORM',
  wash: 'WASH',
  label: 'ID',
  pack: 'PACK',
}
interface Place {
  x: number
  z: number
  w: number
  station: Station
}

// A consistent, schematic floor. Timing belongs to the scheduler, never the camera.
function arrange(stations: Station[]) {
  const rows = Math.ceil(stations.length / 4)
  const cols = Math.ceil(stations.length / rows)
  const pitch = 3.95
  let width = 0
  const places: Place[] = []
  for (let row = 0; row < rows; row++) {
    const batch = stations.slice(row * cols, (row + 1) * cols)
    const spans = batch.map((s) => (s.kind === 'conveyor' ? 1.08 + 0.76 * (s.sections ?? 4) : widths[s.kind]))
    const total = spans.reduce((a, b) => a + b) + 0.18 * (spans.length - 1)
    width = Math.max(width, total)
    let x = -total / 2
    const z = (row - (rows - 1) / 2) * pitch
    batch.forEach((station, i) => {
      places.push({ station, w: spans[i], x: x + spans[i] / 2, z })
      x += spans[i] + 0.18
    })
  }
  return { places, width: width + 1.05, depth: pitch * rows + 0.3 }
}

export function lineModel(canvas: HTMLCanvasElement, hi = false) {
  const view = studio(canvas, 6.2, hi)
  const { scene, camera } = view
  scene.environmentIntensity = 0.32
  for (const light of scene.children) {
    if (!(light instanceof T.DirectionalLight)) continue
    if (light.castShadow) {
      light.position.set(-4.8, 6.4, 3.45)
      light.shadow.camera.updateProjectionMatrix()
      light.intensity = 2.15
    } else if (light.intensity > 3) {
      light.intensity = 2.33
    }
  }
  const assembly = group(scene)
  const board = group(assembly)
  const motion = group(assembly)
  const cube = new T.BoxGeometry()
  const soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.062)
  const drum = new T.CylinderGeometry(1, 1, 1, 18)
  const panel = new T.PlaneGeometry()
  const shade = paint(160, 120, (c) => {
    c.filter = 'blur(9px)'
    c.fillStyle = '#04101c'
    c.fillRect(16, 17, 128, 86)
  })
  const shadow = new T.MeshBasicMaterial({ map: shade, transparent: true, opacity: 0.76, depthWrite: false })
  const mats = {
    steel: finish(0xa2afbc, 0.83, 0.29),
    enamel: finish(0xf0efde, 0.28, 0.34),
    ash: finish(0x95a4ae, 0.41, 0.43),
    shell: finish(0x45525e, 0.61, 0.33),
    carbon: finish(0x23313f, 0.64, 0.35),
    rubber: finish(0x101921, 0.11, 0.76),
    tarmac: finish(0x3a4851, 0.26, 0.68),
    bronze: finish(0xd38124, 0.6, 0.27),
    orange: finish(0xff5b11, 0.3, 0.26),
    yellow: finish(0xffb531, 0.21, 0.4),
    mint: new T.MeshBasicMaterial({ color: 0x9aefc1 }),
    ice: new T.MeshBasicMaterial({ color: 0xc0e6ff }),
    amber: new T.MeshBasicMaterial({ color: 0xffb547 }),
    signal: new T.MeshBasicMaterial({ color: 0xff692d }),
    darkGlass: finish(0x0f3046, 0.48, 0.15),
  }
  type Coating = T.Material
  const m = mats
  const markings = new Map<string, Coating>()
  function mark(text: string) {
    let material = markings.get(text)
    if (!material) {
      const map = paint(256, 80, (c) => {
        c.fillStyle = '#172531'
        c.fillRect(0, 0, 256, 80)
        c.fillStyle = '#ff8c4a'
        c.fillRect(10, 15, 6, 50)
        c.font = '700 46px Arial,sans-serif'
        c.textBaseline = 'middle'
        c.fillStyle = '#f7f2db'
        c.fillText(text, 28, 43, 215)
      })
      material = new T.MeshBasicMaterial({ map })
      markings.set(text, material)
    }
    return material
  }
  function mesh(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    material: Coating,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
  ) {
    const object = new T.Mesh(geometry, material)
    object.scale.set(w, h, d)
    object.position.set(x, y, z)
    object.castShadow = object.receiveShadow = material instanceof T.MeshStandardMaterial
    parent.add(object)
    return object
  }
  function slab(
    parent: T.Object3D,
    material: Coating,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    rounded = false,
  ) {
    return mesh(parent, rounded ? soft : cube, material, w, h, d, x, y, z)
  }
  function tube(
    parent: T.Object3D,
    material: Coating,
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
    side = false,
  ) {
    const t = mesh(parent, drum, material, r, h, r, x, y, z)
    if (side) t.rotation.x = turn
    return t
  }

  // Batch bolts, rollers, machined panels and paint stripes by shared finish.
  // They are fixed until the line itself is rearranged.
  function batch() {
    board.updateWorldMatrix(true, true)
    const inverse = board.matrixWorld.clone().invert()
    const byFinish = new Map<string, T.Mesh[]>()
    board.traverse((child) => {
      if (!(child instanceof T.Mesh)) return
      const key = child.geometry.uuid + child.material.uuid
      if (!byFinish.has(key)) byFinish.set(key, [])
      byFinish.get(key)!.push(child)
    })
    board.clear()
    for (const parts of byFinish.values()) {
      const first = parts[0]
      const batch = new T.InstancedMesh(first.geometry, first.material, parts.length)
      parts.forEach((p, i) => batch.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inverse, p.matrixWorld)))
      batch.castShadow = first.castShadow
      batch.receiveShadow = first.receiveShadow
      board.add(batch)
    }
  }
  function base(w: number, d: number) {
    slab(board, m.carbon, w, 0.24, d, 0, -0.15, 0, true)
    slab(board, m.tarmac, w - 0.09, 0.08, d - 0.09, 0, -0.04, 0, true)
    for (const side of [-1, 1]) {
      const z = (d / 2 - 0.28) * side
      slab(board, m.ash, w - 0.55, 0.008, 0.017, 0, 0.006, z)
      for (let x = 0.6 - w / 2; x < w / 2 - 0.45; x += 0.23)
        slab(board, m.ash, 0.012, 0.008, 0.065, x, 0.006, z + 0.045 * side)
      for (const x of [-1, 1]) {
        tube(board, m.rubber, 0.115, 0.017, x * (w / 2 - 0.2), 0.012, z)
        tube(board, m.steel, 0.074, 0.025, x * (w / 2 - 0.2), 0.016, z, false)
      }
    }
    for (let i = -Math.floor(w / 2); i <= w / 2; i++)
      slab(board, m.shell, 0.012, 0.006, d - 0.87, i, 0.003, 0)
    for (let i = -Math.floor(d / 2 - 0.55); i <= d / 2 - 0.55; i++)
      slab(board, m.shell, w - 0.66, 0.006, 0.012, 0, 0.003, i)
  }

  function bed(p: T.Group, w: number, deep: boolean) {
    const d = deep ? 1.82 : 1.32
    mesh(p, panel, shadow, w + 0.52, d + 0.74, 1, 0.045, 0.016, -0.034).rotation.x = -turn
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        const x = s * (w / 2 - 0.22),
          z = t * (d / 2 - 0.16)
        tube(p, m.rubber, 0.131, 0.085, x, 0.052, z)
        tube(p, m.steel, 0.069, 0.18, x, 0.16, z)
      }
      slab(p, m.yellow, w - 0.16, 0.014, 0.035, 0, 0.016, s * 1.35)
      for (const x of [-1, 1]) slab(p, m.yellow, 0.035, 0.014, 0.3, x * (w / 2 - 0.08), 0.016, s * 1.2)
    }
    slab(p, m.carbon, w - 0.18, 0.47, d - 0.08, 0, 0.436, 0, true)
    slab(p, m.ash, w - 0.1, 0.093, d, 0, 0.714, 0, true)
    slab(p, m.rubber, w - 0.06, 0.085, d - 0.04, 0, 0.79, 0, true)
    for (let i = 0; i < Math.max(2, Math.round(w * 2)); i++)
      slab(p, m.rubber, 0.046, 0.18, 0.034, -w / 2 + 0.24 + i * 0.09, 0.4, d / 2 - 0.035)
    slab(p, m.steel, 0.16, 0.16, 0.025, w / 2 - 0.3, 0.44, d / 2 - 0.028, true)
    tube(p, m.rubber, 0.05, 0.044, w / 2 - 0.3, 0.44, d / 2 - 0.006, true)
  }

  function conveyor(p: T.Group, w: number, buffer: boolean, capacity: number) {
    const rollers = Math.floor((w - 0.03) / 0.19)
    for (let i = 0; i < rollers; i++)
      tube(
        p,
        buffer ? m.rubber : m.steel,
        0.084,
        1.11,
        (i + 0.5 - rollers / 2) * ((w - 0.12) / rollers),
        0.89,
        0,
        true,
      )
    for (const s of [-1, 1]) {
      slab(p, buffer ? m.ash : m.enamel, w, 0.218, 0.105, 0, 0.869, 0.604 * s, true)
      slab(p, m.carbon, w - 0.24, 0.05, 0.042, 0, 1.085, 0.607 * s)
      const xs = Math.ceil(w / 1.1)
      for (let i = 0; i <= xs; i++) {
        const x = (i / xs - 0.5) * (w - 0.28)
        slab(p, m.steel, 0.055, 0.21, 0.073, x, 0.994, 0.614 * s)
        tube(p, m.shell, 0.034, 0.05, x, 0.895, 0.66 * s, true)
      }
    }
    if (buffer) {
      for (let i = 0; i <= capacity && capacity; i++) {
        const x = (i / capacity - 0.5) * (w - 0.08)
        slab(p, m.yellow, 0.036, 0.034, 1.01, x, 0.98, 0)
        slab(p, m.yellow, 0.052, 0.11, 0.08, x, 1.08, 0.61)
      }
      for (const s of [-1, 1]) {
        slab(p, m.yellow, 0.06, 0.54, 0.06, s * (w / 2 - 0.11), 1.17, -0.58)
        tube(p, m.steel, 0.033, w - 0.16, 0, 1.4, -0.58).rotation.z = turn
      }
    } else {
      const x = 0.44 - w / 2
      tube(p, m.carbon, 0.21, 0.42, x, 0.617, 0.825, true)
      tube(p, m.ash, 0.162, 0.076, x, 0.617, 1.056, true)
      tube(p, m.orange, 0.087, 0.086, x, 0.617, 1.077, true)
      for (let i = 0; i < 7; i++)
        slab(p, m.orange, 0.066, 0.086, 0.022, w / 2 - 0.92 + i * 0.104, 0.855, 0.666).rotation.z = -0.45
    }
  }
  function stationCase(p: T.Group, w: number, kind: Station['kind']) {
    const mill = kind === 'machine',
      inspector = kind === 'inspect'
    const high = mill ? 2.68 : inspector ? 1.98 : 2.33
    const half = w / 2
    if (inspector) {
      for (const s of [-1, 1]) {
        slab(p, m.steel, 0.107, 1.2, 0.095, -0.14, 1.47, 0.556 * s)
        slab(p, m.carbon, 0.18, 0.18, 0.18, -0.14, 1.065, 0.55 * s, true)
      }
      slab(p, m.enamel, 0.59, 0.26, 1.39, -0.14, high, 0.008, true)
      slab(p, m.ice, 0.31, 0.106, 0.98, -0.14, 1.82, 0)
      tube(p, m.rubber, 0.208, 0.19, -0.14, 1.744, 0)
      tube(p, m.darkGlass, 0.137, 0.065, -0.14, 1.638, 0)
      tube(p, m.mint, 0.09, 0.015, -0.14, 1.6, 0)
      for (let i = 0; i < 8; i++) tube(p, m.steel, 0.068, 1.1, (i - 3.5) * 0.195, 0.91, 0, true)
      slab(p, m.orange, 0.48, 0.066, 0.02, -0.14, high + 0.026, 0.71)
    } else {
      slab(p, m.enamel, w - 0.175, high - 0.83, 0.34, 0, (high + 0.83) / 2, -0.81, true)
      slab(p, m.shell, w - 0.53, high - 1.19, 0.11, 0, (high + 0.83) / 2, -0.634)
      for (const x of [-0.33, 0.33]) {
        tube(p, m.steel, 0.068, high - 0.85, x, 1 + (high - 1.11) / 2, -0.53)
      }
      slab(p, m.steel, w - 0.1, 0.125, 1.48, 0, 0.902, 0)
      for (let i = 0; i < 6; i++) slab(p, m.carbon, w - 0.21, 0.018, 0.041, 0, 0.967, -0.53 + i * 0.21)
      const c = mill ? m.enamel : kind === 'wash' ? m.ash : kind === 'press' ? m.yellow : m.enamel
      slab(p, c, w, 0.355, 1.92, 0, high - 0.099, -0.044, true)
      slab(p, m.carbon, w - 0.39, 0.055, 1.43, 0, high - 0.293, -0.04)
      slab(p, m.ice, w - 0.59, 0.032, 0.043, 0, high - 0.338, 0.574)
      for (const s of [-1, 1]) {
        const x = s * (half - 0.226)
        slab(p, c, 0.398, high - 0.83, 0.565, x, (high + 0.75) / 2, 0.665, true)
        slab(p, m.shell, 0.1, high - 1.235, 0.068, x - s * 0.192, (high + 0.74) / 2, 0.794, true)
        for (let i = 0; i < 6; i++) slab(p, m.carbon, 0.19, 0.017, 0.03, x, 1.005 + 0.069 * i, 0.955)
        tube(p, m.steel, 0.06, high - 1.16, x, (high + 0.72) / 2, -0.39)
      }
      slab(p, m.orange, w - 0.29, 0.054, 0.035, 0, high - 0.17, 0.932)
      if (mill) {
        slab(p, m.steel, 1.42, 0.09, 0.72, -0.23, high + 0.12, -0.23, true)
        for (let i = 0; i < 8; i++)
          slab(p, m.carbon, 0.069, 0.017, 0.55, -0.74 + i * 0.145, high + 0.17, -0.23)
      }
    }
    if (inspector) {
      slab(p, m.shell, 0.054, 0.58, 0.08, half - 0.24, 1.11, 0.59)
      slab(p, m.steel, 0.084, 0.15, 0.16, half - 0.24, 1.34, 0.653)
      slab(p, m.carbon, 0.16, 0.14, 0.27, half - 0.24, 0.9, 0.57, true)
    }
    const cx = half - 0.24,
      cy = high - (inspector ? 0.46 : 0.82),
      cz = inspector ? 0.78 : 1.02
    slab(p, m.carbon, 0.47, 0.619, 0.157, cx, cy, cz, true)
    slab(p, m.darkGlass, 0.369, 0.3, 0.043, cx, cy + 0.099, cz + 0.082)
    for (let i = 0; i < 3; i++)
      slab(p, m.mint, 0.225 - 0.045 * i, 0.023, 0.018, cx - 0.04, cy + 0.186 - 0.066 * i, cz + 0.11)
    tube(p, m.orange, 0.055, 0.036, cx - 0.076, cy - 0.163, cz + 0.104, true)
    tube(p, m.ash, 0.048, 0.036, cx + 0.063, cy - 0.163, cz + 0.104, true)
    return high
  }

  function processTool(parent: T.Group, station: Station) {
    const tool = group(parent)
    switch (station.kind) {
      case 'machine':
        slab(tool, m.carbon, 0.76, 0.578, 0.72, 0, 0.28, -0.14, true)
        slab(tool, m.orange, 0.69, 0.112, 0.065, 0, 0.32, 0.209)
        tube(tool, m.ash, 0.249, 0.398, 0, -0.104, 0)
        tube(tool, m.bronze, 0.156, 0.12, 0, -0.343, 0)
        tube(tool, m.steel, 0.081, 0.175, 0, -0.49, 0)
        break
      case 'inspect':
        slab(tool, m.mint, 0.026, 0.012, 0.888, 0, 0, 0)
        break
      case 'wash':
        for (let i = -2; i <= 2; i++) tube(tool, m.ice, 0.012, 0.31, i * 0.165, 0, 0.024)
        break
      default:
        tube(tool, m.steel, 0.198, 0.41, 0, 0.165, 0)
        slab(tool, m.orange, 0.898, 0.162, 0.79, 0, -0.076, 0, true)
        slab(tool, m.shell, 0.863, 0.066, 0.756, 0, -0.175, 0)
    }
    return tool
  }
  function billet(p: T.Group) {
    const part = group(p)
    mesh(part, panel, shadow, 0.83, 0.93, 1, 0, 0.007, 0).rotation.x = -turn
    slab(part, m.orange, 0.571, 0.183, 0.754, 0, 0.105, 0, true)
    slab(part, m.yellow, 0.555, 0.065, 0.724, 0, 0.197, 0, true)
    slab(part, m.carbon, 0.365, 0.063, 0.042, 0, 0.104, 0.376)
    tube(part, m.steel, 0.188, 0.071, 0, 0.257, 0)
    tube(part, m.shell, 0.086, 0.038, 0, 0.296, 0)
    return part
  }

  // The model reads the same snapshot as the accessible parts list and the trace.
  let trackedPosition: T.Vector3 | undefined
  function install({ x, z, w, station: s }: Place, index: number) {
    const p = group(board, x, 0, z),
      a = group(motion, x, 0, z)
    const belt = s.kind === 'conveyor',
      queue = s.kind === 'buffer'
    const slots = belt ? s.sections! : queue ? s.value : 1
    const deep = !belt && !queue && s.kind !== 'inspect'
    bed(p, w, deep)
    const height = !(queue || belt) ? stationCase(p, w, s.kind) : 1.21
    if (queue || belt) conveyor(p, w, queue, slots)
    const tool = belt || queue ? null : processTool(a, s)
    const parts = Array.from({ length: slots }, () => billet(a))
    const label = mark(String(index + 1).padStart(2, '0') + '  ' + serial[s.kind])
    mesh(p, panel, label, 0.95, 0.295, 1, 0, 0.433, deep ? 0.915 : 0.667)
    const lampX = w / 2 - 0.195
    const y = height + 0.205
    const foot = deep ? height : 0.83
    tube(p, m.shell, 0.068, y + 0.17 - foot, lampX, (y + 0.17 + foot) / 2, -0.606)
    tube(p, m.rubber, 0.117, 0.106, lampX, foot + 0.043, -0.606)
    tube(p, m.rubber, 0.09, 0.026, lampX, y + 0.407, -0.606)
    const beacon = tube(a, m.mint, 0.081, 0.235, lampX, y + 0.275, -0.606)
    const rail = slab(a, m.ice, w - 0.2, 0.025, 0.055, 0, 0.021, 1.35)
    const bars = Array.from({ length: 4 }, (_, i) =>
      slab(a, m.ice, 0.09, 0.021, 0.055, (i - 1.5) * 0.17, 0.02, 1.52),
    )
    return (row: Occupant[], focus: boolean, tracked: number) => {
      const held = row.some((u) => u.state === 'held')
      beacon.material = held
        ? m.signal
        : queue && slots > 0 && row.length === slots
          ? m.amber
          : row.length
            ? m.mint
            : m.shell
      rail.visible = focus
      bars.forEach((b, i) => (b.visible = focus && i <= index % 4))
      parts.forEach((part) => (part.visible = false))
      const item = row[0]
      for (const u of row) {
        const part = parts[u.slot]
        part.visible = true
        const position = belt ? u.slot + u.progress : u.slot + 0.5
        part.position.x = belt
          ? (position / slots - 0.5) * (w - 0.27)
          : queue
            ? (position / slots - 0.5) * (w - 0.08)
            : s.kind === 'inspect'
              ? -0.14
              : 0
        part.position.y = 0.976
        const k = queue && slots === 4 ? 0.84 : 1
        part.scale.set(k, 1, 1)
        if (tracked === u.id) trackedPosition = new T.Vector3(x + part.position.x, 1.34, z)
      }
      if (!tool) return
      const progress = item?.progress ?? 0
      const down = Math.sin(Math.PI * progress)
      if (s.kind === 'inspect') {
        tool.visible = !!item
        tool.position.set(-0.14 + 0.72 * (progress - 0.5), 1.305, 0)
      } else if (s.kind === 'wash') {
        tool.visible = !!item
        tool.position.set(0, 1.5 + down * 0.12, 0.21)
      } else if (s.kind === 'machine') {
        tool.position.set(0.086 * Math.sin(4 * Math.PI * progress), 2.129 - 0.23 * down, 0)
      } else {
        tool.position.set(0, 1.832 - 0.319 * down, 0)
      }
    }
  }

  let floor = arrange([])
  let update: ReturnType<typeof install>[] = []
  let signature = ''
  const hit = new T.Raycaster()
  const shapes: T.Box3[] = []
  const vector = new T.Vector3()
  function layout(line: Line) {
    const next = line.stations
      .map((s) => s.kind + ':' + (s.sections ?? (s.kind === 'buffer' ? s.value : 1)))
      .join(',')
    if (next === signature) return
    signature = next
    board.children.forEach((o) => {
      if (o instanceof T.InstancedMesh) o.dispose()
    })
    board.clear()
    motion.clear()
    shapes.length = 0
    floor = arrange(line.stations)
    const scale = 5.64 / Math.max(floor.width, floor.depth * 0.82)
    assembly.scale.setScalar(scale)
    base(floor.width, floor.depth)
    update = floor.places.map((place, i) => {
      const {
        x,
        z,
        w,
        station: { kind },
      } = place
      const high = kind === 'conveyor' || kind === 'buffer' ? 1.5 : 2.65
      shapes.push(new T.Box3(new T.Vector3(x - w / 2, 0, z - 1.22), new T.Vector3(x + w / 2, high, z + 1.22)))
      return install(place, i)
    })
    batch()
  }
  let aspect = 2
  function resize(w: number, h: number, density = 1) {
    aspect = w / h
    view.resize(w, h, density)
  }
  function pose(frame: Frame, selected: number, track: number, yaw: number, elevation: number) {
    const scale = assembly.scale.x
    const { width, depth } = floor
    const sin = Math.abs(Math.sin(yaw)),
      cos = Math.abs(Math.cos(yaw))
    const xspan = (width * cos + depth * sin) * scale
    const yspan = ((width * sin + depth * cos) * Math.sin(elevation) + 3.42 * Math.cos(elevation)) * scale
    const span = Math.max(xspan, yspan * aspect) * 0.524
    camera.left = -span
    camera.right = span
    camera.top = span / aspect
    camera.bottom = -camera.top
    const center = 1.34 * scale
    const r = 11 * Math.cos(elevation)
    camera.position.set(-r * Math.sin(yaw), 11 * Math.sin(elevation) + center, r * Math.cos(yaw))
    camera.lookAt(0, center, 0)
    camera.updateProjectionMatrix()
    trackedPosition = undefined
    update.forEach((render, i) => render(frame.stations[i], selected === i, track))
    view.render()
    // Project the actual part centre to the HTML label in front of the renderer.
    return projectTrackedPart()
  }
  function projectTrackedPart() {
    if (!trackedPosition) return
    const point = trackedPosition.multiplyScalar(assembly.scale.x).project(camera)
    return { x: (point.x + 1) / 2, y: (1 - point.y) / 2 }
  }
  function pick(u: number, v: number) {
    hit.setFromCamera(new T.Vector2(u * 2 - 1, 1 - v * 2), camera)
    const ray = hit.ray.applyMatrix4(assembly.matrixWorld.clone().invert())
    let i = -1,
      nearest = Infinity
    shapes.forEach((box, n) => {
      if (ray.intersectBox(box, vector)) {
        const d = vector.distanceTo(ray.origin)
        if (d < nearest) {
          i = n
          nearest = d
        }
      }
    })
    return i
  }
  function dispose() {
    board.children.forEach((o) => {
      if (o instanceof T.InstancedMesh) o.dispose()
    })
    for (const mat of markings.values()) {
      if (mat instanceof T.MeshBasicMaterial) mat.map?.dispose()
      mat.dispose()
    }
    shade.dispose()
    shadow.dispose()
    for (const item of [cube, soft, drum, panel, ...Object.values(m)]) item.dispose()
    view.dispose()
  }
  return { layout, resize, pose, pick, dispose }
}
