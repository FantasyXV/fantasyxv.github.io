import { seeded, tau, pi, sin, cos } from '../workshop'

type Glow = (x: number, y: number, r: number, col: string) => void
// The gradients, ridgelines and pine silhouettes join at the back of
// the cylinder. Clouds have a second copy wherever they cross the seam.
export function peaks(d: CanvasRenderingContext2D, night: boolean, glow: Glow) {
  const { width: w, height: h } = d.canvas
  const rand = seeded(9743)
  function path(ps: number[][]) {
    d.beginPath()
    ps.forEach(([x, y], i) => {
      if (i) d.lineTo(x, y)
      else d.moveTo(x, y)
    })
  }
  const star = (x: number, y: number, r: number) => {
    glow(x, y, r * 5.2, '#64deff')
    d.fillStyle = '#fffcc8'
    path([
      [x - r * 2, y],
      [x - r * 0.41, y - r * 0.39],
      [x, y - r * 2.54],
      [x + r * 0.41, y - r * 0.39],
      [x + r * 2, y],
      [x + r * 0.44, y + r * 0.37],
      [x, y + r * 2.54],
      [x - r * 0.44, y + r * 0.37],
    ])
    d.fill()
  }
  if (night) {
    const charts = [
      [
        [188, 499],
        [254, 453],
        [324, 416],
        [386, 395],
        [464, 428],
        [524, 373],
        [402, 338],
        [386, 395],
      ],
      [
        [1187, 326],
        [1234, 425],
        [1293, 368],
        [1354, 433],
        [1437, 379],
      ],
      [
        [2106, 501],
        [2162, 365],
        [2231, 350],
        [2291, 463],
        [2198, 420],
        [2179, 433],
        [2155, 452],
        [2106, 501],
      ],
      [
        [2937, 394],
        [3063, 302],
        [3174, 376],
        [3029, 417],
        [2937, 394],
      ],
      [
        [3675, 321],
        [3601, 389],
        [3691, 460],
        [3803, 418],
        [3675, 321],
        [3795, 309],
      ],
    ]
    for (const ps of charts) {
      path(ps)
      d.strokeStyle = '#ade5f35c'
      d.lineWidth = 1.72
      d.stroke()
      for (const [x, y] of ps) star(x, y, 2.27 + rand() * 2)
    }
  }
  const tints = night
    ? ['#526489', '#354976', '#284068', '#1c3350', '#13293b', '#0b1d32']
    : ['#c78078', '#a76275', '#6f566d', '#3c4a63', '#233f51', '#122f37']
  function height(x: number, k: number) {
    const u = (tau * x) / w
    return (
      659 +
      72 * k +
      sin(u * 6 + 4 * k) * 59 +
      cos(u * 9 + 3 * k) * 43 +
      cos(u * 23 + 1.8 * k) * 16 +
      sin(u * 47 + k) * 8 +
      sin(u * 227 - k) * 4 +
      cos(u * 633)
    )
  }
  function hills(k: number) {
    d.beginPath()
    d.moveTo(0, h)
    for (let j = 0; j <= w; j += 2) d.lineTo(j, height(j, k))
    d.lineTo(w, h)
    d.fillStyle = tints[k]
    d.fill()
  }
  hills(0)
  for (const [x, y, extent] of [
    [358, 602, 245],
    [1578, 476, 331],
    [1958, 581, 213],
    [2781, 499, 433],
    [3115, 612, 212],
    [3750, 547, 251],
  ]) {
    const slope: number[][] = []
    for (let k = -32; k <= 32; k++) {
      const v = k / 32
      slope.push([
        x + extent * v,
        y + (846 - y) * Math.abs(v) + 15 * sin(v * 16 + x * 1.71) + 8 * sin(v * 37) + rand() * 11,
      ])
    }
    path([...slope, [x + extent, 825], [x - extent, 825]])
    d.fillStyle = night ? '#3e5678' : '#8c647e'
    d.fill()
    path([
      ...slope.slice(0, 33),
      [x + 28, y + 45],
      [x - 27, y + 87],
      [x + 13, y + 67],
      [x - 51, y + 163],
      [x - extent, 825],
    ])
    d.fillStyle = night ? '#53688b' : '#c47875'
    d.fill()
    if (y > 561) continue
    path([
      ...slope.slice(22, 41),
      [x + 37, y + 47],
      [x + 46, y + 81],
      [x + 14, y + 43],
      [x - 18, y + 89],
      [x + 3, y + 49],
      [x - 35, y + 74],
      [x - 29, y + 48],
    ])
    d.fillStyle = night ? '#8f9ab8' : '#ffd5bd'
    d.fill()
  }
  function mist(y: number, k: number) {
    const grad = d.createLinearGradient(0, y - 51, 0, y + 105)
    grad.addColorStop(0, night ? '#71bad600' : '#ffe79a00')
    grad.addColorStop(1, night ? '#6c97c7a0' : '#ffc39ad1')
    d.fillStyle = grad
    d.fillRect(0, y - 51, w, 221)
    d.fillStyle = night ? '#9fc8f152' : '#ffeab189'
    for (let j = 0; j < 442; j++) {
      const x = rand() * w,
        u = y + 34 * sin((tau * 5 * x) / w + k) + 31 * rand()
      const b = 16 + rand() * 131,
        c = 1.1 + rand() * 6.8
      d.globalAlpha = rand() * 0.431
      for (const x1 of x < b ? [x, x + w] : x > w - b ? [x, x - w] : [x]) {
        d.beginPath()
        d.ellipse(x1, u, b, c, -0.061, 0, tau)
        d.fill()
      }
    }
    d.globalAlpha = 1
  }
  hills(1)
  mist(749, 2)
  hills(2)
  // A disappearing rack railway in the valleys.
  {
    const x = 2197,
      y = 750
    const steel = night ? '#253759' : '#484459'
    d.fillStyle = steel
    d.fillRect(x - 266, y, 532, 9)
    for (let j = -5; j <= 5; j++) {
      d.fillRect(x + 46 * j - 4, y, 9, 154)
      d.fillRect(x + 46 * j - 8, y + 8, 16, 11)
      if (j === 5) continue
      d.strokeStyle = steel
      d.lineWidth = 6
      d.beginPath()
      d.arc(x + 46 * j + 23, y + 31, 22.5, pi, tau)
      d.stroke()
    }
    for (let j = 0; j < 5; j++) {
      const a = x - 133 + j * 40
      d.fillStyle = night ? '#292d43' : '#803639'
      d.fillRect(a, y - 21, 38, 19)
      d.fillStyle = steel
      d.fillRect(a - 2, y - 23, 41, 4)
      d.fillStyle = '#ffcf75'
      for (let k = 0; k < 5; k++) d.fillRect(a + 4 + k * 6.29, y - 16, 4, 7)
      glow(a + 17, y - 9, 22, '#ff902c')
    }
    glow(x + 71, y - 7, 24, '#fff6ae')
    for (const side of [-1, 1]) {
      d.fillStyle = tints[2]
      path([
        [x + side * 226, y + 17],
        [x + side * 250, y - 19],
        [x + side * 269, y - 27],
        [x + side * 288, y - 65],
        [x + side * 303, y - 33],
        [x + side * 359, y - 14],
        [x + side * 421, y + 6],
        [x + side * 507, y + 184],
        [x + side * 147, y + 184],
      ])
      d.fill()
    }
  }
  function woods(k: number, n: number, size: number) {
    hills(k)
    d.fillStyle = tints[k]
    for (let i = 0; i < n; i++) {
      const x = rand() * w,
        y = height(x, k) + 11
      const v = size * (0.33 + rand() ** 2)
      for (const z of x < v * 0.26 ? [x, x + w] : x > w - v * 0.26 ? [x, x - w] : [x]) {
        d.fillRect(z - 0.026 * v, y - 0.61 * v, 0.052 * v, 0.802 * v)
        d.beginPath()
        for (let j = 0; j < 4; j++) {
          const radius = v * (0.104 + 0.033 * j),
            cy = y - v + j * 0.153 * v
          d.moveTo(z, cy)
          d.lineTo(z - radius, cy + 0.386 * v)
          d.lineTo(z, cy + 0.317 * v)
          d.lineTo(z + radius, cy + 0.386 * v)
        }
        d.fill()
      }
    }
  }
  // At the far end of the valley the lights follow a switchback
  // from the village up to a narrow pagoda on the shoulder of the ridge.
  for (const [x, y] of [
    [482, 703],
    [3515, 761],
  ]) {
    for (let row = 0; row < 5; row++) {
      const cx = x + 54 * sin(row * 1.327)
      for (let j = 0; j < 16; j++) {
        const u = cx + (j - 8) * 17,
          v = y + row * 26 + rand() * 19
        d.fillStyle = night ? '#23334f' : '#5f485b'
        d.fillRect(u, v, 20, 103)
        d.fillStyle = night ? '#263c51' : '#794b58'
        path([
          [u - 3, v + 6],
          [u + 2, v - 5],
          [u + 14, v - 7],
          [u + 21, v + 6],
        ])
        d.fill()
        d.fillStyle = j % 3 ? '#ffcf6a' : '#ffe7b1'
        d.fillRect(u + 4, v + 8, 4, 5)
        d.fillRect(u + 11, v + 8, 4, 5)
        if (j % 2) glow(u + 7, v + 11, 14, '#ffa92e')
      }
    }
    if (x > 3000) continue
    d.fillStyle = night ? '#1b2a44' : '#493145'
    d.fillRect(x - 2, y - 136, 4, 175)
    for (let j = 0; j < 5; j++) {
      const rx = 22 + 4 * j,
        ry = y - 89 + j * 20
      d.fillStyle = night ? '#1b2a44' : '#493145'
      d.fillRect(x - rx * 0.607, ry - 6, rx * 1.214, 25)
      path([
        [x - rx * 1.25, ry - 8],
        [x - rx * 0.821, ry - 5],
        [x, ry - 21],
        [x + rx * 0.82, ry - 5],
        [x + rx * 1.25, ry - 8],
        [x + rx * 0.83, ry],
        [x - rx * 0.83, ry],
      ])
      d.fill()
      d.fillStyle = '#ffbb63'
      for (let k = -2; k <= 2; k++) d.fillRect(x - 2 + rx * 0.191 * k, ry + 2, rx * 0.153, 6)
      glow(x, ry + 8, 22, '#ff8635')
    }
    glow(x, y - 137, 10, '#ff962e')
  }
  woods(3, 763, 36)
  mist(898, 5)
  woods(4, 508, 72)
  woods(5, 354, 123)
  for (let j = 0; j < 122; j++) {
    const x = 34 + rand() * (w - 68),
      y = 428 + rand() * 334
    if (y > height(x, 3) - 24 || (y < 591 && rand() < 0.67)) continue
    const radius = 1.3 + rand() ** 2 * 8.2
    glow(x, y, radius * 5.7, '#ff852e')
    d.fillStyle = night ? '#ffa349' : '#f86936'
    path([
      [x - radius, y - radius],
      [x - 0.6 * radius, y + radius],
      [x + 0.58 * radius, y + radius],
      [x + radius, y - radius],
      [x, y - radius * 1.34],
    ])
    d.fill()
    d.fillStyle = '#ffef94'
    d.fillRect(x - 0.52 * radius, y + 0.271 * radius, 1.04 * radius, 0.624 * radius)
  }
}
