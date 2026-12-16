import * as T from 'three'
import { studio, group, box, cyl, finish, put, paint } from '../browser/studio'
import { half, zone, width, type Placement } from './geometry'

// The table, its marks and the inspection controls share one mm scale.
const scale = 0.032
function plate(c: CanvasRenderingContext2D, numeral: number) {
  const g = c.createLinearGradient(-90, -60, 80, 60)
  g.addColorStop(0, '#364758')
  g.addColorStop(0.46, '#223343')
  g.addColorStop(1, '#1b2c3a')
  c.fillStyle = g
  c.fillRect(-100, -100, 200, 200)
  for (let d = -100; d <= 100; d += 5) {
    c.fillStyle = d % 10 ? '#495762' : '#5b6771'
    const w = d % 10 ? 0.065 : 0.105
    c.fillRect(d - w / 2, -100, w, 200)
    c.fillRect(-100, d - w / 2, 200, w)
  }
  // Millimetre ruler and small registration crosses.
  for (let d = -90; d <= 90; d++) {
    c.fillStyle = d % 10 ? '#92a6b0' : '#e7fbff'
    for (const sign of [-1, 1]) {
      c.fillRect(d - 0.07, sign * 57, 0.14, -sign * (d % 10 ? (d % 5 ? 1 : 2) : 4))
      if (Math.abs(d) < 50) c.fillRect(sign * 91, d - 0.07, -sign * (d % 10 ? (d % 5 ? 1 : 2) : 4), 0.14)
    }
  }
  c.font = 'bold ' + numeral + 'px Arial'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#ebfaff'
  for (let x = -80; x <= 80; x += numeral > 5 ? 40 : 20) {
    c.fillText((x > 0 ? '+' : '') + x, x, 61.5)
    c.fillText((x > 0 ? '+' : '') + x, x, -61.5)
  }
  c.fillStyle = '#abbbc6'
  for (let x = -80; x <= 80; x += 20)
    for (let y = -40; y <= 40; y += 20) {
      c.fillRect(x - 1.4, y - 0.12, 2.8, 0.24)
      c.fillRect(x - 0.12, y - 1.4, 0.24, 2.8)
    }
  for (let d = -82; d < 82; d += 3) {
    c.fillRect(d, -0.115, 1.4, 0.23)
    if (Math.abs(d) < 50) c.fillRect(-0.115, d, 0.23, 1.4)
  }
  c.fillStyle = '#29747980'
  c.fillRect(-zone, -zone, 2 * zone, 2 * zone)
  c.strokeStyle = '#7eeee1'
  c.lineWidth = 0.42
  c.strokeRect(-zone, -zone, 2 * zone, 2 * zone)
  c.beginPath()
  c.arc(0, 0, 3, 0, Math.PI * 2)
  c.stroke()
  c.fillStyle = '#effffb'
  c.fillRect(-6, -0.2, 12, 0.4)
  c.fillRect(-0.2, -6, 0.4, 12)
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      c.fillRect(zone * x, zone * y, x * 1.3, -y * 8)
      c.fillRect(zone * x, zone * y, -x * 8, y * 1.3)
    }
}
export function inspectionView(canvas: HTMLCanvasElement) {
  const view = studio(canvas, width * scale)
  const { scene, camera } = view
  scene.environmentIntensity = 0.34
  const table = group(scene)
  table.scale.setScalar(scale)
  let rulerSize = 0
  const map = paint(2048, 2048, (c) => {
    c.translate(1024, 1024)
    c.scale(2048 / width, 2048 / width)
  })
  function resize(w: number, h: number, density: number) {
    view.resize(w, h, density)
    // Keep the marks fixed in millimetres. Lettering grows on smaller
    // surfaces and skips alternate labels. Reuse the same texture.
    const size = Math.max(3.5, Math.min(9.5, Math.ceil(((15 * width) / w) * 2) / 2))
    if (rulerSize === size) return
    rulerSize = size
    const ctx = (map.image as HTMLCanvasElement).getContext('2d')!
    plate(ctx, size)
    map.needsUpdate = true
  }
  const deck = new T.MeshStandardMaterial({ map, color: 0xb8bfca, roughness: 0.59, metalness: 0.36 })
  const plane = put(table, new T.PlaneGeometry(width, width), deck)
  plane.rotation.x = -Math.PI / 2
  const steel = finish(0x778798, 0.72, 0.34),
    shadow = finish(0x0a151e, 0.17, 0.73)
  for (const x of [-73, 73])
    for (const y of [-41, 41]) {
      cyl(table, shadow, 3.05, 0.12, x, 0.08, y)
      cyl(table, steel, 2.56, 0.4, x, 0.22, y)
      cyl(table, shadow, 1.24, 0.11, x, 0.45, y, 1.24, 6)
    }
  const cube = group(table)
  const contact = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 64)
    g.addColorStop(0, '#000b')
    g.addColorStop(0.55, '#0006')
    g.addColorStop(1, '#0000')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const foot = put(
    cube,
    new T.PlaneGeometry(48, 48),
    new T.MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false }),
    0,
    0.07,
    0,
  )
  foot.rotation.x = -Math.PI / 2
  const orange = finish(0xf83b02, 0.26, 0.36)
  box(cube, orange, 2 * half, 2 * half, 2 * half, 0, half, 0, 1.3)
  const enamel = finish(0xffebb3, 0.16, 0.34)
  for (let i = 0; i < 4; i++) {
    const side = group(cube)
    side.rotation.y = (i * Math.PI) / 2
    for (let j = -1; j <= 1; j++)
      box(side, enamel, 1.08, 6.42, 0.084, 3 * j, half, half, 0.026).rotation.z = -0.33
  }
  const top = paint(512, 512, (c) => {
    c.translate(256, 256)
    c.beginPath()
    c.arc(0, 0, 48, 0, Math.PI * 2)
    c.strokeStyle = '#fffdf7'
    c.lineWidth = 7
    c.stroke()
    c.fillStyle = '#40261c'
    c.beginPath()
    c.arc(0, 0, 21, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#fff2cf'
    for (let j = 0; j < 4; j++) {
      c.rotate(Math.PI / 2)
      c.fillRect(-3, 34, 6, 47)
      c.fillRect(-162, -180, 80, 7)
      c.fillRect(-180, -162, 7, 80)
    }
  })
  const mark = put(
    cube,
    new T.PlaneGeometry(25, 25),
    new T.MeshBasicMaterial({ map: top, transparent: true, depthWrite: false }),
    0,
    28.03,
    0,
  )
  mark.rotation.x = -Math.PI / 2
  function render({ x, y, angle }: Placement, tilt: number) {
    cube.position.set(x, 0, y)
    cube.rotation.y = (-angle * Math.PI) / 180
    camera.position.set(0, 9 * Math.cos(tilt), 9 * Math.sin(tilt))
    camera.up.set(0, Math.sin(tilt), -Math.cos(tilt))
    camera.lookAt(0, 0, 0)
    view.render()
  }
  return { render, resize }
}
