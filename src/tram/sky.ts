import * as T from 'three'
import { seeded, tau, pi, sin, cos } from './workshop.ts'

// A continuous paper panorama behind the track. Draw it once when taking
// the window seat. Its ridge lines meet on the back seam of the cylinder.
export function horizon(night: boolean) {
  const canvas = document.createElement('canvas')
  const w = (canvas.width = 4096),
    h = (canvas.height = 1536)
  const d = canvas.getContext('2d')!
  const rand = seeded(546)
  function wash(start: number, end: number, colors: string[]) {
    const grad = d.createLinearGradient(0, start, 0, end)
    colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color))
    d.fillStyle = grad
    d.fillRect(0, start, w, end - start)
  }
  wash(
    0,
    826,
    night
      ? ['#080d24', '#090f26', '#0b1432', '#192142', '#22375c', '#3c497b', '#80628b']
      : ['#10172e', '#20335e', '#324f78', '#796488', '#d4716d', '#ffa462', '#ffd68e'],
  )
  for (let i = 0; i < 2100; i++) {
    d.fillStyle = rand() > 0.18 ? '#fff3ce' : '#85c7ee'
    d.globalAlpha = rand() * (night ? 0.934 : 0.607)
    const r = rand() > 0.965 ? 2.57 : 1.38
    d.fillRect(rand() * w, 5 + rand() * (night ? 765 : 526), r, r)
  }
  d.globalAlpha = 1
  function glow(x: number, y: number, r: number, warm: string) {
    const pool = d.createRadialGradient(x, y, 0, x, y, r)
    pool.addColorStop(0, warm + 'c6')
    pool.addColorStop(0.36, warm + '36')
    pool.addColorStop(1, warm + '00')
    d.fillStyle = pool
    d.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const xSun = 2991,
    ySun = night ? 616 : 726
  glow(xSun, ySun, night ? 276 : 412, night ? '#fffac6' : '#ffab41')
  d.beginPath()
  d.fillStyle = night ? '#fff8d9' : '#fff09e'
  d.arc(xSun, ySun, night ? 42 : 59, 0, tau)
  d.fill()
  for (let k = 0; k < 97; k++) {
    const center = rand() * w,
      cy = 375 + rand() * 342,
      spread = 59 + rand() * 304
    const shade = night ? '#54649e' : '#ffbc8a'
    for (let i = 0; i < 18; i++) {
      d.globalAlpha = rand() * 0.237
      const x = center + (rand() - 0.5) * spread,
        y = cy + rand() * 28 + 0.044 * (x - center)
      const a = spread * (0.043 + rand() * 0.233)
      d.fillStyle = i > 5 ? shade : night ? '#25293f' : '#673f69'
      for (const loop of [-w, 0, w]) {
        d.beginPath()
        d.ellipse(x + loop, y, a, rand() * 6 + 0.693, 0.037, 0, tau)
        d.fill()
      }
    }
  }
  d.globalAlpha = 1
  const ridges = night
    ? ['#494772', '#363e64', '#282d4e', '#162240']
    : ['#9a5872', '#764c68', '#523e5d', '#312f4f']
  ridges.forEach((color, k) => {
    d.fillStyle = color
    d.beginPath()
    d.moveTo(0, 861)
    for (let x = 0; x <= w; x += 2) {
      const a = (tau * x) / w
      const y =
        705 +
        32 * k +
        sin(a * 5 + k * 2) * 29 +
        cos(a * 13 + k) * 21 +
        cos(a * 43 - k) * 11 +
        cos(a * 60) * 6 +
        sin(154 * a) * 4 +
        sin(a * 478) * 3 +
        cos(815 * a)
      d.lineTo(x, y)
    }
    d.lineTo(w, 861)
    d.fill()
  })
  const water = 839
  wash(
    water,
    h,
    night
      ? ['#5d5c85', '#283b60', '#142640', '#081520', '#071123']
      : ['#e6835a', '#795570', '#363955', '#16253c', '#081223'],
  )
  for (let k = 0; k < 3; k++) {
    const base = water - 25 + 12 * k
    const solid = ['#404160', '#272e4c', '#172539'][k]
    for (let x = -2; x < w;) {
      const dx = 6 + Math.floor(rand() * 22)
      const top = base - Math.floor(12 + rand() ** 2 * (66 - k * 18) * (1 + 0.627 * sin(((x * tau) / w) * 8)))
      d.fillStyle = solid
      d.fillRect(x, top, dx, base - top + 1)
      if (rand() > 0.36) d.fillRect(x + 2, top - 4, dx * 0.46, 9)
      if (rand() > 0.91) d.fillRect(x + dx * 0.25, top - 14, 2, 19)
      for (let y = top + 5; y < base - 3; y += 5) {
        for (let z = x + 2; z < x + dx - 2; z += 5) {
          if (rand() > 0.33) continue
          d.fillStyle = rand() > 0.3 ? '#ffc37a' : '#8dc7cf'
          d.fillRect(z, y, 1.97, 1.48)
        }
      }
      x += dx - 1
    }
  }
  for (let i = 0; i < 213; i++) {
    const dx = rand() * w,
      color = rand() < 0.352 ? '#88e3ff' : rand() < 0.55 ? '#ffcd61' : '#ff844a'
    glow(dx, 836, 16, color)
    d.fillStyle = color
    for (let k = 0; k < 31; k++) {
      d.globalAlpha = rand() * 0.535
      d.fillRect(dx - 8 + rand() * 14, water + rand() ** 2 * 133, 7 + rand() * 14, 1.1 + rand() * 1.34)
    }
    d.globalAlpha = 1
  }
  for (let i = 0; i < 3421; i++) {
    d.fillStyle = i % 2 ? '#b5edff' : '#080d1d'
    d.globalAlpha = rand() * 0.27
    d.fillRect(rand() * w, water + rand() * 512, 4 + rand() * 62, 0.3 + rand() * 2)
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.repeat.y = 2.26
  texture.offset.y = (1 - texture.repeat.y) * 0.5
  const backdrop = new T.Mesh(
    new T.CylinderGeometry(34, 34, ((34 * tau * h) / w) * texture.repeat.y, 80, 1, true),
    new T.MeshBasicMaterial({ map: texture, side: T.BackSide, fog: false, depthWrite: false }),
  )
  backdrop.position.y = 1.852
  backdrop.rotation.y = -pi * 0.227
  backdrop.renderOrder = -1
  return backdrop
}
