import { peaks } from './mountain/backdrop'
import * as T from 'three'
import type { Line } from './district'
import { seeded, tau, pi, sin, cos } from './workshop.ts'

// A continuous paper panorama behind the track. Draw it once when taking
// the window seat. Its ridge lines meet on the back seam of the cylinder.
export function horizon(night: boolean, line: Line) {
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
  const coast = line === 'harbor',
    pine = line === 'mountain'
  wash(
    0,
    826,
    pine
      ? night
        ? ['#051021', '#080f28', '#0e2145', '#153460', '#235574', '#547498', '#967ea3']
        : ['#0d213d', '#1d3258', '#395a79', '#797693', '#c77474', '#ffa168', '#fff5bc']
      : coast
        ? night
          ? ['#071a30', '#09213a', '#133d5b', '#18596c', '#6f789a', '#d38183']
          : ['#092743', '#153966', '#1c557c', '#447fa3', '#ad9baf', '#f79371', '#ffea94']
        : night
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
  const xSun = pine ? 1016 : coast ? 2303 : 2991,
    ySun = pine ? (night ? 491 : 605) : coast ? (night ? 653 : 704) : night ? 616 : 726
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
  if (pine) peaks(d, night, glow)
  else {
    const ridges = coast
      ? night
        ? ['#3c506c', '#314863', '#18324c']
        : ['#746f8a', '#4e5579', '#344864']
      : night
        ? ['#494772', '#363e64', '#282d4e', '#162240']
        : ['#9a5872', '#764c68', '#523e5d', '#312f4f']
    ridges.forEach((color, k) => {
      d.fillStyle = color
      d.beginPath()
      d.moveTo(0, 861)
      for (let x = 0; x <= w; x += 2) {
        const a = (tau * x) / w
        const y =
          (coast ? 752 : 705) +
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
      coast
        ? night
          ? ['#548599', '#254a66', '#102c44', '#0b1e31', '#070f23']
          : ['#fdc486', '#448d9d', '#115575', '#183953', '#0d223a']
        : night
          ? ['#5d5c85', '#283b60', '#142640', '#081520', '#071123']
          : ['#e6835a', '#795570', '#363955', '#16253c', '#081223'],
    )
    if (!coast)
      for (let k = 0; k < 3; k++) {
        const base = water - 25 + 12 * k
        const solid = ['#404160', '#272e4c', '#172539'][k]
        for (let x = -2; x < w;) {
          const dx = 6 + Math.floor(rand() * 22)
          const top =
            base - Math.floor(12 + rand() ** 2 * (66 - k * 18) * (1 + 0.627 * sin(((x * tau) / w) * 8)))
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
    if (coast) {
      crossing(d, night, glow)
      ships(d, night, rand)
    }
    for (let i = 0; i < (coast ? 106 : 213); i++) {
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

function ships(d: CanvasRenderingContext2D, night: boolean, r: () => number) {
  for (const [x, y, w] of [
    [136, 905, 53],
    [564, 878, 29],
    [1077, 858, 23],
    [1526, 893, 46],
    [1598, 875, 18],
    [2079, 858, 24],
    [2202, 867, 17],
    [2916, 874, 37],
    [3546, 897, 48],
    [3794, 872, 16],
  ]) {
    const cargo = [136, 1077, 2916, 3794].includes(x)
    d.save()
    d.translate(x, y)
    d.scale(w / 68, w / 68)
    d.fillStyle = night ? '#152944' : '#243553'
    d.beginPath()
    d.moveTo(-79, -19)
    d.lineTo(89, -21)
    d.lineTo(62, 0)
    d.lineTo(-66, 0)
    d.fill()
    if (cargo) {
      for (let j = 0; j < 3; j++) {
        d.fillStyle = night ? '#2c4753' : '#c97453'
        d.fillRect(-66 + j * 34, -30, 32, 9)
        d.fillStyle = '#265054'
        d.fillRect(-66 + j * 34, -41, 32, 9)
      }
      d.fillStyle = '#fcda96'
      d.fillRect(38, -55, 6, 33)
      d.fillRect(31, -47, 38, 6)
      d.fillStyle = '#293652'
      d.fillRect(39, -42, 23, 21)
    } else {
      d.fillRect(-2, -113, 3, 94)
      d.fillStyle = night ? '#30617f' : '#ffe4a3'
      d.beginPath()
      d.moveTo(4, -113)
      d.lineTo(57, -25)
      d.lineTo(2, -25)
      d.fill()
      d.fillStyle = night ? '#3e6482' : '#ea9573'
      d.beginPath()
      d.moveTo(-7, -96)
      d.lineTo(-54, -27)
      d.lineTo(-8, -27)
      d.fill()
      d.fillStyle = '#ffd16b'
      d.fillRect(-2, -116, 5, 5)
    }
    d.fillStyle = '#ffce83'
    for (let j = 0; j < 10; j++) d.fillRect(-51 + j * 11, -13, 5, 2)
    for (let j = 0; j < 30; j++) {
      d.fillStyle = j % 3 === 0 ? '#fff1ba66' : '#192f504c'
      d.fillRect(r() * 108 - 61, r() * 67, 11 + r() * 33, 1 + r() * 3)
    }
    d.restore()
  }
}

// The ferry crossing, suspension bridge and turbine pier give each
// direction a different silhouette in the panoramic harbor view.
function crossing(
  d: CanvasRenderingContext2D,
  night: boolean,
  glow: (x: number, y: number, r: number, col: string) => void,
) {
  const steel = night ? '#20263e' : '#503e52'
  d.fillStyle = steel
  d.fillRect(671, 789, 952, 12)
  for (let i = 0; i < 11; i++) d.fillRect(716 + i * 87, 799, 8, 42)
  for (const xx of [964, 1322]) {
    d.fillRect(xx - 8, 629, 16, 212)
    d.fillRect(xx - 13, 676, 26, 7)
    d.fillRect(xx - 13, 767, 26, 7)
    d.fillRect(xx - 19, 824, 38, 18)
    glow(xx, 627, 20, '#ff693c')
    d.fillStyle = '#ffc38a'
    d.fillRect(xx - 3, 623, 6, 6)
    d.fillStyle = steel
  }
  d.beginPath()
  d.moveTo(673, 792)
  for (let i = 0; i <= 900; i += 3) {
    const x = 693 + i
    const u = Math.min(Math.abs(x - 964), Math.abs(x - 1322)) / 179
    const y = u > 1 ? 765 + (u - 1) * 39 : 648 + 117 * (1 - (1 - u) ** 2)
    d.lineTo(x, y)
    if (i % 15 === 0) d.fillRect(x, y, 2, 789 - y)
  }
  d.strokeStyle = steel
  d.lineWidth = 5
  d.stroke()
  for (let i = 0; i < 88; i++) {
    const x = 701 + i * 10.27
    d.fillStyle = i % 2 ? '#ef8e60' : '#ffc778'
    d.fillRect(x, 787, 3, 3)
    if (i % 7 === 0) glow(x, 787, 17, '#ffa657')
  }
  for (let i = 0; i < 7; i++) {
    const x = 2673 + 96 * i
    const h = 98 - 8 * i
    const radius = h * 0.438
    d.fillStyle = night ? '#9aaec9' : '#c7cfdb'
    d.fillRect(x - 2, 842 - h, 5, h)
    for (let a = 0; a < 3; a++) {
      d.save()
      d.translate(x, 842 - h)
      d.rotate((tau * a) / 3 + i * 0.781)
      d.beginPath()
      d.moveTo(0, 0)
      d.lineTo(-4, -radius * 0.484)
      d.lineTo(0, -radius)
      d.lineTo(2.6, -radius * 0.238)
      d.closePath()
      d.fill()
      d.restore()
    }
    glow(x, 842 - h, 7, '#ffe8bb')
  }
}
