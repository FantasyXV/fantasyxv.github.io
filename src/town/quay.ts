import type { Day } from './memory'

// A 480 × 270 stage in integer pixels. Only the small moving details need
// repainting while a scene is open. The tiles stay fixed across visits.
export const W = 480,
  H = 270
const sky = {
  16: [
    '#4f568f',
    '#db7a79',
    '#ffbc74',
    '#ffd795',
    '#ffe396',
    '#b07179',
    '#875b73',
    '#584561',
    '#473a5e',
    '#b36e75',
    '#6b596f',
    '#ffc07f',
    '#62506d',
    '#856271',
    '#f5a76a',
  ],
  17: [
    '#4e9bc8',
    '#9edcd5',
    '#ffe3a3',
    '#ffeed6',
    '#fff9d8',
    '#8cafa9',
    '#5c8e87',
    '#3d7271',
    '#315064',
    '#75babb',
    '#41818b',
    '#f9e4ac',
    '#776670',
    '#af8d80',
    '#fdce93',
  ],
  28: [
    '#141d4d',
    '#3d4689',
    '#9e608b',
    '#a975a5',
    '#ffefc9',
    '#645493',
    '#403a73',
    '#303064',
    '#22284e',
    '#383c74',
    '#1d3358',
    '#f1b7b5',
    '#38345a',
    '#574662',
    '#b58573',
  ],
}
export function brush(c: CanvasRenderingContext2D) {
  let seed = 381462
  const rand = (max: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * max)
  }
  const r = (x: number, y: number, w: number, h: number, colour: string | CanvasGradient) => {
    c.fillStyle = colour
    c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  function oval(x: number, y: number, w: number, h: number, col: string) {
    for (let dy = -h; dy <= h; dy++) {
      const dx = Math.round(w * Math.sqrt(1 - (dy * dy) / (h * h)))
      r(x - dx, y + dy, dx * 2 + 1, 1, col)
    }
  }
  function glow(x: number, y: number, radius: number, col: string) {
    const a = c.createRadialGradient(x, y, 0, x, y, radius)
    a.addColorStop(0, col)
    a.addColorStop(1, col.slice(0, 7) + '00')
    r(x - radius, y - radius, radius * 2, radius * 2, a)
  }
  function line(x: number, y: number, a: number, b: number, col: string, size = 1) {
    const n = Math.max(1, Math.abs(x - a), Math.abs(y - b))
    for (let i = 0; i <= n; i++) r(x + ((a - x) * i) / n, y + ((b - y) * i) / n, size, size, col)
  }
  return { rand, r, oval, glow, line }
}
export type Brush = ReturnType<typeof brush>

export function quay(c: CanvasRenderingContext2D, day: Day) {
  const tools = brush(c)
  const { r, rand, oval, glow, line } = tools
  const [zenith, air, haze, cloud, sun, far, mid, near, ink, water, deep, glint, grout, brick, ray] = sky[day]
  const lit = day !== 17
  const gradient = c.createLinearGradient(0, 0, 0, 125)
  gradient.addColorStop(0, zenith)
  gradient.addColorStop(0.62, air)
  gradient.addColorStop(1, haze)
  r(0, 0, W, 128, gradient)
  const sx = day === 28 ? 306 : 282,
    sy = day === 17 ? 46 : day === 28 ? 47 : 82
  if (day === 28)
    for (let j = 0; j < 110; j++) {
      const x = rand(W),
        y = rand(67)
      r(x, y, 1, 1, '#fffcdcb8')
      if (!rand(13)) {
        r(x - 1, y, 3, 1, sun)
        r(x, y - 1, 1, 3, sun)
        glow(x, y, 6, '#fffdc144')
      }
    }
  glow(sx, sy, 90, day === 28 ? '#fa9ee122' : '#ffb1669d')
  glow(sx, sy, 31, day === 28 ? '#f8daf655' : '#ffd688cc')
  oval(sx, sy, day === 28 ? 10 : 17, day === 28 ? 10 : 17, sun)
  if (day === 28) {
    oval(sx + 6, sy - 4, 9, 9, '#4e4d8a')
    glow(sx, sy, 15, '#ffeec063')
  }
  // Thin layers of backlit cloud above the mountain silhouettes.
  for (const [a, b, size] of [
    [183, 32, 74],
    [272, 35, 25],
    [339, 26, 111],
    [228, 66, 45],
    [323, 62, 86],
    [213, 93, 158],
    [289, 98, 100],
  ]) {
    const tint = day === 28 ? '#aa7eb457' : '#fff8c280'
    for (let j = 0; j < 46; j++) {
      const x = rand(size)
      const h = Math.floor(((1 - Math.abs(x / size - 0.45)) * size * 0.16 * rand(10)) / 10)
      r(a + x, b - h, rand(12) + 2, Math.max(1, h), j % 5 ? tint : cloud + '79')
    }
    r(a - 6, b, size + 14, 1, cloud + 'b0')
    r(a + size * 0.18, b + 2, size * 0.6, 1, tint)
  }
  const ridge = (points: number[][], colour: string, steep: number) => {
    for (let j = 1; j < points.length; j++) {
      const [a, b] = points[j - 1],
        [u, v] = points[j]
      let d = 0
      for (let x = a; x <= u; x++) {
        d = Math.min(steep, Math.max(-steep, d + rand(3) - 1))
        const y = Math.floor(b + ((v - b) * (x - a)) / (u - a)) + d
        r(x, y, 1, 128 - y, colour)
        if (steep > 2 && rand(4) === 0) r(x, y - rand(6), 1, 8, colour)
        if (rand(8) === 0) r(x, y + 1, 2, 1, cloud + '33')
      }
    }
  }
  ridge(
    [
      [0, 58],
      [185, 41],
      [212, 63],
      [228, 55],
      [265, 89],
      [277, 79],
      [299, 88],
      [356, 62],
      [385, 68],
      [423, 47],
      [480, 39],
    ],
    far,
    2,
  )
  ridge(
    [
      [0, 55],
      [176, 52],
      [230, 81],
      [246, 77],
      [270, 93],
      [300, 106],
      [320, 92],
      [328, 96],
      [379, 79],
      [435, 62],
      [480, 67],
    ],
    mid,
    3,
  )
  for (let i = 0; i < 36; i++) r(202 + rand(238), 94 + rand(24), 11 + rand(42), 1, haze + '42')
  ridge(
    [
      [0, 68],
      [182, 73],
      [230, 90],
      [283, 117],
      [330, 119],
      [369, 102],
      [383, 105],
      [447, 75],
      [480, 93],
    ],
    near,
    4,
  )
  // A harbor on the opposite shore, full of different windows.
  for (let i = 0; i < 105; i++) {
    const x = 170 + rand(300)
    const y = 115 - rand(5) - Math.floor(((Math.abs(x - 296) / 5) * rand(8)) / 8)
    const w = rand(9) + 5
    r(x, y, w, 123 - y, i % 2 ? near : mid)
    r(x - 1, y, w + 2, 2, ink)
    if (i % 3) r(x + 2, y - 2, w - 3, 2, ink)
    if (!rand(6)) r(x + w - 2, y - 4, 1, 4, ink)
    for (let a = 2; a < w - 1; a += 3)
      for (let b = y + 3; b < 122; b += 4) r(x + a, b, 1 + rand(2), 2, lit && rand(3) ? sun : ink)
  }
  // Pagoda roofs and a spire above the waterfront.
  for (let f = 0; f < 3; f++) {
    const x = 362,
      y = 108 - f * 8,
      w = 11 - f * 2
    r(x - w + 4, y, 2 * w - 7, 10, ink)
    for (let k = 0; k < 4; k++) r(x - w + k * 2, y - k, 2 * w - k * 4, 1, ink)
    for (let j = 4 - w; j < w - 2; j += 3) r(x + j, y + 2, 1, 3, lit ? sun : mid)
    r(x - w - 1, y - 1, 1, 2, ink)
    r(x + w, y - 1, 1, 2, ink)
  }
  r(362, 80, 1, 9, ink)
  r(361, 83, 3, 1, ink)
  r(175, 122, 305, 3, ink)
  const lake = c.createLinearGradient(0, 124, 0, 180)
  lake.addColorStop(0, water)
  lake.addColorStop(1, deep)
  r(0, 124, W, 64, lake)
  for (let i = 0; i < 540; i++) {
    const x = rand(W),
      y = 124 + rand(60)
    r(x, y, rand(14) + 2, 1, [ink + '45', water, deep + 'ad', glint + '77'][i % 4])
  }
  for (const x of [
    202, 215, 226, 229, 246, 268, 280, 285, 296, 322, 334, 360, 364, 368, 395, 417, 422, 437, 451,
  ]) {
    const width = Math.abs(x - sx) < 16 ? 36 : 9
    for (let j = 0; j < 26; j++) {
      const d = rand(width + 5)
      r(x + rand(6) - 3, 125 + d, rand(6) + 1, 1, j % 3 ? glint + 'ae' : sun + 'c4')
    }
  }
  // Railing along the water with glints from the horizon.
  r(0, 171, W, 16, grout)
  r(0, 172, W, 2, brick)
  for (let x = 166; x < W; x += 45) {
    r(x, 146, 6, 32, ink)
    r(x - 1, 145, 8, 3, near)
    r(x - 1, 145, 8, 1, ray)
    r(x, 148, 2, 26, brick)
    for (let i = 0; i < 45; i++) {
      const h = Math.sin((i / 45) * Math.PI) * 6
      r(x + i + 3, 151 + h, 1, 2, ink)
      r(x + i + 3, 151 + h, 1, 1, ray)
    }
  }
  // Flagstones, cast shadows and coastal steps.
  r(0, 179, W, 93, grout)
  for (let row = 0; row < 10; row++) {
    const y = 179 + row * 6 + Math.floor(row * row * 0.39)
    const h = 6 + Math.floor(row * 0.77)
    for (let x = -rand(25); x < W;) {
      const w = 15 + rand(24) + row
      r(x + 1, y, w - 1, h - 1, brick)
      r(x + 1, y, w - 2, 1, ray + '90')
      r(x + 2, y + 2, rand(w - 5) + 2, 1, iTone(rand(4)))
      if (!rand(2)) r(x + rand(w - 4), y + h - 2, rand(5) + 1, 1, ink + '52')
      if (x > 255 && x < 340 && rand(2)) r(x + 4, y + 2, w / 2, 2, glint + '58')
      x += w
    }
  }
  function iTone(i: number) {
    return [ink + '3a', ray + '63', ink + '22', glint + '46'][i]
  }
  for (let x = 0; x < W; x++) {
    if (x < 190 || x > 410) r(x, 179 + rand(3), 1, Math.floor(20 + Math.sin(x / 20) * 8), ink + '77')
    if (x < 203 || x > 436) r(x, 254 + 9 * Math.sin(x / 16), 1, 36, ink + '67')
  }
  // Bench looking toward the ferry.
  for (const x of [325, 386]) {
    r(x, 161, 4, 27, ink)
    r(x + 1, 162, 1, 17, brick)
    r(x - 4, 181, 4, 9, ink)
  }
  for (let j = 0; j < 3; j++) {
    r(321, 160 + 5 * j, 73, 4, ink)
    r(321, 159 + 5 * j, 73, 3, '#964d41')
    r(321, 159 + 5 * j, 73, 1, ray)
    r(326, 160 + 5 * j, 2, 1, ink)
    r(386, 160 + 5 * j, 2, 1, ink)
  }
  for (let j = 0; j < 3; j++) {
    r(319 - j, 177 + j * 2, 75 + j * 2, 2, '#9a5142')
    r(319 - j, 177 + j * 2, 75 + j * 2, 1, ray)
  }
  r(317, 183, 79, 2, ink)
  return tools
}
