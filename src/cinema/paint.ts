type Pen = CanvasRenderingContext2D
type Point = [number, number]
const { sin, cos, PI } = Math
const turn = PI * 2
const amber = '#fcb56a',
  sun = '#fff4b4',
  ink = '#0e1d31',
  paper = '#fff1c8',
  red = '#b74131'
function box(d: Pen, color: string, x: number, y: number, w: number, h: number) {
  d.fillStyle = color
  d.fillRect(x, y, w, h)
}
function disk(d: Pen, color: string, x: number, y: number, r: number) {
  d.fillStyle = color
  d.beginPath()
  d.arc(x, y, r, 0, turn)
  d.fill()
}
function shape(d: Pen, color: string, ...points: Point[]) {
  d.fillStyle = color
  d.beginPath()
  for (const [x, y] of points) d.lineTo(x, y)
  d.closePath()
  d.fill()
}
function fade(d: Pen, y: number, end: number, colors: string[]) {
  const gradient = d.createLinearGradient(0, y, 0, end)
  colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c))
  d.fillStyle = gradient
  d.fillRect(0, y, 960, end - y)
}
function halo(d: Pen, col: string, x: number, y: number, r: number) {
  const g = d.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col + 'ca')
  g.addColorStop(0.46, col + '3d')
  g.addColorStop(1, col + '00')
  d.fillStyle = g
  d.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function hills(d: Pen, index: number, y: number, h: number, col: string) {
  d.beginPath()
  d.fillStyle = col
  for (let i = 0; i <= 960; i += 3) {
    const a = i * 0.013 + index * 2.481
    const value =
      y +
      h *
        (sin(a * 0.65) +
          0.38 * cos(a * 2.35) +
          0.126 * sin(a * 5.113) +
          0.05 * cos(20.28 * a) +
          0.031 * sin(43.13 * a))
    d.lineTo(i, value)
  }
  d.lineTo(960, 540)
  d.lineTo(0, 540)
  d.fill()
}
const palettes = [
  ['#203965', '#966283', '#f08161', '#ffbf69', '#ffe0a3'],
  ['#193354', '#3777a5', '#e49089', '#ffc079', '#caf1d9'],
  ['#0c1a36', '#1b325c', '#254677', '#8b6988', '#fc9d68'],
]
function scenery(d: Pen, n: number) {
  const village = n === 2,
    coast = n === 1
  const x = [233, 624, 341][n],
    y = [184, 215, 129][n]
  let seed = 221845 + 21 * n
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  fade(d, 0, 382, palettes[n])
  for (let i = 0; i < (village ? 260 : 70); i++) {
    const r = random()
    disk(d, r > 0.53 ? '#fff5caab' : '#beecff83', 960 * random(), 171 * random(), r * r * 1.699 + 0.4)
  }
  halo(d, village ? '#70baff' : '#ffc453', x, y, 249)
  disk(d, village ? '#fff6d3' : sun, x, y, village ? 41 : 73)
  for (let i = 0; i < 112; i++) {
    const yy = 83 + random() * 235,
      xx = random() * 1109 - 83,
      color = village ? '#c9aad225' : yy < 154 ? '#ffb3674f' : '#ffe19659'
    const w = 27 + random() ** 2 * 171
    shape(
      d,
      color,
      [xx, yy],
      [xx + w * 0.72, yy - 2 - random() * 8],
      [xx + w, yy - 6],
      [xx + w * 1.1, yy - 2],
      [xx + w * 0.21, yy + 3],
    )
  }
  if (village) {
    for (let i = 0; i < 5; i++)
      hills(d, i + 1, 231 + i * 46, 48 + i * 7, ['#545d84', '#344979', '#203966', '#172e4f', '#0c2034'][i])
    for (let k = 0; k < 336; k++) {
      const u = random() * 936 + 9
      const v = 370 + 62 * sin(u * 0.031) + 22 * cos(u * 0.016) + random() * 58
      const c = random() < 0.7 ? '#ffca82' : '#9ae4ed'
      box(d, c, u, v, 2 + random() * 6, 1.6 + random() * 2)
      if (k % 5 === 0) halo(d, '#fc681c', u, v, 6 + random() * 11)
    }
    for (const [xx, yy, s] of [
      [0, 296, 1.2],
      [811, 292, 1.48],
      [203, 398, 0.81],
      [390, 437, 0.716],
      [562, 409, 0.949],
    ]) {
      d.save()
      d.translate(xx, yy)
      d.scale(s, s)
      for (let j = 0; j < 3; j++) {
        const h = 18 * j + 39
        box(d, '#341d2b', 16, h + j * 44, 148, 68)
        for (let k = 0; k < 10; k++)
          box(d, k % 4 ? '#ef8139' : '#ffb445', 27 + k * 13, h + j * 44 + 15, 8, 28)
        shape(
          d,
          ink,
          [-19, h + j * 44 + 8],
          [8, h + j * 44 - 2],
          [36, h + j * 44 - 31],
          [131, h + j * 44 - 31],
          [157, h + j * 44 - 5],
          [192, h + j * 44 + 8],
        )
        box(d, '#5f3947', 8, h + j * 44 - 2, 161, 4)
        for (let k = 0; k < 6; k++) {
          const xx = 16 + k * 29
          disk(d, '#ff582c', xx, h + j * 44 + 17, 8)
          halo(d, '#ff781b', xx, h + j * 44 + 17, 21)
          box(d, amber, xx - 2, h + j * 44 + 21, 4, 12)
        }
      }
      d.restore()
    }
    return
  }
  for (let i = 0; i < 3; i++)
    hills(
      d,
      i,
      249 + i * 42,
      coast ? 28 : 39,
      (coast ? ['#747699', '#535d86', '#2f4b6b'] : ['#a36579', '#725273', '#443653'])[i],
    )
  if (!coast) {
    // Taipei 101. Eight green sections, turning gold on the west face.
    const cx = 694
    box(d, '#264459', cx - 24, 233, 48, 126)
    box(d, '#264459', cx - 4, 38, 8, 92)
    box(d, '#264459', cx - 1.5, 14, 3, 43)
    disk(d, '#ff855d', cx, 12, 4)
    halo(d, '#ff6930', cx, 12, 24)
    for (let k = 0; k < 8; k++) {
      const yy = k * 24 + 68
      shape(d, '#1c3649', [cx - 25, yy], [cx + 26, yy], [cx + 21, yy + 24], [cx - 21, yy + 24])
      shape(d, '#bd6a4b', [cx - 25, yy], [cx - 3, yy], [cx - 3, yy + 24], [cx - 23, yy + 24])
      for (let r = 0; r < 3; r++) box(d, '#fdbc69', cx - 21, yy + r * 6 + 5, 16, 1.8)
      box(d, '#65b6a6', cx - 4, yy + 2, 30, 3)
      box(d, '#e9b983', cx - 26, yy, 23, 4)
    }
    for (let x = 0; x < 970;) {
      const w = 10 + random() * 27,
        top = 318 - Math.pow(random(), 2) * 92
      box(d, random() < 0.36 ? '#202f47' : '#2e354f', x, top, w, 347 - top)
      box(d, '#ba6854', x, top, 2, 347 - top)
      for (let row = top + 5; row < 338; row += 7)
        for (let col = 0; col < w - 7; col += 6)
          if (random() < 0.5) box(d, random() > 0.3 ? amber : '#aff5ed', x + 4 + col, row, 3, 2.4)
      x += w - 0.25
    }
  }
  const water = 343
  fade(
    d,
    water,
    540,
    coast ? ['#ead599', '#528da5', '#256281', '#0e2c53'] : ['#e68461', '#614a73', '#1f2c4c'],
  )
  for (let i = 0; i < 790; i++) {
    const a = random() * 960,
      b = random()
    const color = Math.abs(x - a) < random() * 140 ? '#ffe192ac' : random() > 0.5 ? '#a2c5d547' : '#291c4b36'
    box(d, color, a, water + 198 * b, 4 + random() * (10 + 62 * b), 0.8 + b * 2.2)
  }
  if (coast) {
    shape(d, '#1d3442', [539, 372], [721, 345], [779, 305], [862, 311], [945, 344], [960, 365], [960, 372])
    const cx = 798
    for (let i = 0; i < 5; i++) {
      const yy = 116 + i * 43,
        half = 28 + i * 3
      shape(
        d,
        i % 2 ? red : paper,
        [cx - half, yy],
        [cx + half, yy],
        [cx + half + 3, yy + 44],
        [cx - half - 3, yy + 44],
      )
      shape(d, '#26234457', [cx, yy], [cx + half, yy], [cx + half + 3, yy + 44], [cx - 3, yy + 44])
      box(d, ink, cx - 12 + (i % 2) * 17, yy + 13, 11, 21)
    }
    box(d, ink, cx - 48, 112, 96, 13)
    box(d, ink, cx - 32, 62, 64, 51)
    box(d, sun, cx - 24, 65, 48, 43)
    box(d, red, cx - 2, 67, 4, 46)
    shape(d, red, [cx - 42, 62], [cx, 24], [cx + 42, 62])
    box(d, ink, cx - 1, 9, 2, 27)
    for (let i = 0; i < 8; i++) box(d, ink, cx - 46 + i * 13, 93, 2.8, 22)
    box(d, ink, cx - 49, 91, 98, 4)
    halo(d, '#ffbf45', cx - 11, 83, 81)
    for (let i = 0; i < 40; i++) {
      const xx = random() * 352 + 630,
        v = 1 - Math.abs(xx - 799) / 193
      shape(
        d,
        random() > 0.5 ? '#183044' : '#223959',
        [xx - 25, 367],
        [xx - 17, 366 - v * (30 + random() * 43)],
        [xx, 349 - v * 12],
        [xx + 31, 372],
      )
    }
    return
  }
  // Viaduct on the near bank.
  for (let j = 0; j < 6; j++) {
    const u = j * 185 + 19
    d.strokeStyle = '#152137'
    d.lineWidth = 24
    d.beginPath()
    d.arc(u, 548, 94, PI, turn)
    d.stroke()
    box(d, '#152137', u - 100, 469, 17, 71)
  }
  box(d, '#1b2135', 0, 422, 960, 48)
  box(d, '#a55e4b', 0, 431, 960, 5)
  box(d, '#1b2135', 0, 411, 960, 4)
}

function train(d: Pen, t: number) {
  const x = -286 + t * 1517
  for (let k = 1; k >= 0; k--) {
    const a = x - k * 292
    box(d, ink, a, 334, 294, 63)
    for (const dx of [43, 223]) {
      disk(d, ink, a + dx, 407, 16)
      disk(d, '#9c5436', a + dx, 407, 7)
    }
    box(d, red, a, 308, 281, 95)
    box(d, paper, a + 2, 304, 277, 63)
    box(d, ink, a - 3, 297, 287, 12)
    box(d, '#29576c', a + 18, 290, 238, 9)
    for (let i = 0; i < 10; i++) {
      const u = a + 9 + i * 27
      box(d, '#663333', u, 317, 22, 38)
      box(d, i % 3 ? sun : amber, u + 2, 320, 18, 31)
      if (i % 3 === 1) {
        disk(d, ink, u + 11, 341, 5)
        box(d, ink, u + 5, 346, 14, 7)
      }
    }
    box(d, '#ffcd78', a, 373, 279, 4)
    box(d, '#56212d', a + 19, 310, 29, 91)
    box(d, amber, a + 24, 323, 18, 31)
    box(d, '#b34433', a + 25, 365, 16, 22)
    d.strokeStyle = ink
    d.lineWidth = 4
    d.beginPath()
    d.moveTo(a + 138, 294)
    d.lineTo(a + 108, 271)
    d.lineTo(a + 138, 246)
    d.lineTo(a + 171, 271)
    d.closePath()
    d.stroke()
    if (k === 0) {
      disk(d, sun, a + 279, 381, 8)
      halo(d, '#ffd278', a + 284, 381, 48)
    }
  }
  // A fixed bank of catenary poles in front of the moving cars.
  box(d, ink, 0, 245, 960, 3)
  for (let k = 0; k < 4; k++) {
    const u = k * 354 + 107
    box(d, ink, u, 212, 8, 213)
    box(d, ink, u - 26, 232, 77, 6)
    box(d, ink, u + 34, 233, 5, 16)
  }
}
function cutter(d: Pen, t: number) {
  const x = -88 + t * 983
  const y = 407 + 5 * sin(t * turn * 2)
  // Reflection slips at the waterline as each ripple passes.
  for (let k = 0; k < 27; k++) {
    const wobble = sin(k * 8.26 + 31 * t) + 0.6 * cos(k * 2.77 - 22 * t)
    const u = x - 115 + 16 * wobble + 1.5 * k
    const w = 233 - 6.3 * k
    const v = y + 3 + k * 2.87
    box(d, k < 6 ? '#0d274b87' : '#ffd9a334', u, v, w, 1.98)
    box(d, '#bd404139', u + 11 * wobble, v + 1, w * 0.5, 2)
  }
  for (let k = 0; k < 52; k++) {
    const w = sin(k * 114 + 38 * t)
    const u = 608 + ((k % 9) - 4) * (0.6 * k + 9) + 15 * w
    d.globalAlpha = 0.4 + w * 0.34
    box(d, '#ffea98', u, 355 + 3.5 * k, k * 0.6 + 10, 2.3)
  }
  d.globalAlpha = 1
  const turnLight = cos(t * turn) * 309
  shape(d, '#fff59557', [799, 76], [798 + turnLight, 57], [798 + turnLight, 184], [799, 89])
  d.save()
  d.translate(x, y)
  d.rotate(0.029 * sin(t * turn * 2))
  for (let k = 0; k < 17; k++) {
    const dx = (t * 212 + k * 29) % 158
    box(d, '#b1fff184', -103 - dx, -9 + sin(k * 31) * 8, 34, 3)
  }
  shape(d, '#1a2f49', [-141, -46], [163, -52], [101, -5], [-122, -5])
  shape(d, red, [-133, -25], [127, -25], [96, -5], [-119, -5])
  box(d, paper, -106, -99, 197, 52)
  box(d, ink, -116, -103, 215, 9)
  box(d, paper, -72, -135, 118, 32)
  box(d, ink, -80, -142, 134, 9)
  box(d, ink, -55, -179, 21, 38)
  box(d, red, -55, -169, 21, 12)
  box(d, ink, 13, -204, 4, 69)
  shape(d, red, [15, -202], [14, -173], [-36 + 3 * sin(t * 50), -189 + 5 * cos(t * 33)])
  for (let i = 0; i < 7; i++) box(d, i % 2 ? '#356084' : amber, -94 + i * 26, -87, 17, 24)
  box(d, ink, -65, -129, 101, 21)
  for (let i = 0; i < 3; i++) box(d, sun, -60 + 31 * i, -127, 26, 16)
  for (const u of [-72, 0, 72]) {
    disk(d, '#151c2b', u, -41, 13)
    disk(d, '#526a7c', u, -41, 6)
  }
  halo(d, '#f99e48', 86, -72, 41)
  d.restore()
  for (let k = 0; k < 3; k++) {
    const u = 291 + 64 * k - t * 287,
      v = 156 + sin(k * 5 + 6 * t) * 9 + 19 * k,
      a = 10 * cos(32 * t + 2 * k)
    shape(d, ink, [u - 19, v - a], [u, v], [u + 20, v - a], [u, v + 6])
  }
}
function festival(d: Pen, t: number) {
  for (let j = 0; j < 38; j++) {
    const close = j / 38,
      k = j * 17.327
    const r = 3 + Math.pow(close, 4) * 43
    const y = ((1089 + k * 48 - t * (241 + 228 * close)) % 799) - 115
    const x = 472 + sin(k * 2.453) * 411 + 35 * cos(k + t * 5)
    d.save()
    d.translate(x, y)
    d.rotate(0.139 * sin(t * turn + k))
    halo(d, '#ff672a', 0, 0, r * 2.957)
    shape(
      d,
      '#f87223',
      [-r, -r],
      [-r * 0.713, -1.352 * r],
      [r * 0.67, -1.352 * r],
      [r, -r],
      [r * 0.608, r],
      [-r * 0.62, r],
    )
    shape(d, '#ffd879', [-r * 0.631, -r * 1.24], [r * 0.657, -1.24 * r], [r * 0.447, r], [-r * 0.482, r])
    box(d, '#9e3328', -r * 0.638, r * 0.926, r * 1.247, r * 0.14)
    disk(d, sun, 0, r * 0.558, r * 0.379)
    d.restore()
  }
}

// The projection booth and the browser editor draw from the same set of
// negatives. Cache only scenery, then redraw the actual movement each frame.
export function filmStock(width: number) {
  const plates: HTMLCanvasElement[] = []
  return (d: Pen, shot: number, t: number, w: number, h: number) => {
    if (!plates[shot]) {
      const c = (plates[shot] = document.createElement('canvas'))
      c.width = width
      c.height = Math.round((width * 9) / 16)
      const pen = c.getContext('2d')!
      pen.scale(c.width / 960, c.height / 540)
      scenery(pen, shot)
    }
    d.save()
    d.scale(w / 960, h / 540)
    d.drawImage(plates[shot], 0, 0, 960, 540)
    ;[train, cutter, festival][shot](d, t)
    d.restore()
  }
}
