export type Dot = [x: number, y: number]
export type Hand = Dot[][]
// Original strokes on a 100×100 pad. The station CRT and drawing desk
// share the exact same 28×28 inputs, including the centering step.
export const numerals = [2, 4, 8] as const
export const examples: Hand[] = [
  [
    [
      [22, 37],
      [24, 32],
      [30, 25],
      [38, 20],
      [46, 18],
      [54, 18],
      [61, 21],
      [66, 27],
      [66, 34],
      [63, 42],
      [55, 51],
      [46, 60],
      [32, 73],
      [24, 80],
      [37, 78],
      [50, 76],
      [64, 75],
      [79, 74],
    ],
  ],
  [
    [
      [39, 14],
      [34, 24],
      [27, 37],
      [20, 53],
      [19, 57],
      [33, 57],
      [53, 56],
      [73, 53],
      [79, 52],
    ],
    [
      [63, 19],
      [60, 30],
      [57, 46],
      [55, 64],
      [54, 75],
      [53, 86],
    ],
  ],
  [
    [
      [50, 44],
      [40, 39],
      [34, 34],
      [31, 29],
      [34, 22],
      [41, 17],
      [51, 15],
      [60, 15],
      [66, 18],
      [68, 22],
      [66, 29],
      [60, 37],
      [47, 48],
      [34, 59],
      [28, 68],
      [26, 75],
      [30, 81],
      [38, 84],
      [49, 84],
      [59, 81],
      [67, 75],
      [70, 68],
      [68, 61],
      [60, 53],
      [49, 44],
    ],
  ],
]

export function raster(strokes: Hand) {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity
  for (const line of strokes)
    for (const [x, y] of line) {
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  const pixels = new Float32Array(28 * 28)
  const size = Math.max(right - left, bottom - top)
  if (size < 1.5) return pixels
  const scale = 17 / size
  const transform = ([x, y]: Dot): Dot => [(x - (left + right) / 2) * scale, (y - (top + bottom) / 2) * scale]
  const curves = strokes.map((stroke) => stroke.map(transform))
  // Coverage of the union of round-ended segments, with a one-pixel
  // antialiased boundary. A second pass moves the ink's centroid to 14,14.
  function paint(cx: number, cy: number) {
    pixels.fill(0)
    for (const stroke of curves)
      for (let i = 0; i < stroke.length; i++) {
        const [x, y] = stroke[i],
          [a, b] = stroke[i + 1] || stroke[i]
        const dx = a - x,
          dy = b - y,
          div = dx * dx + dy * dy || 1
        const x0 = Math.max(0, Math.floor(cx + Math.min(a, x) - 2))
        const y0 = Math.max(0, Math.floor(cy + Math.min(b, y) - 2))
        const x1 = Math.min(28, cx + Math.max(a, x) + 2)
        const y1 = Math.min(28, cy + Math.max(b, y) + 2)
        for (let row = y0; row < y1; row++)
          for (let col = x0; col < x1; col++) {
            const u = col + 0.5 - cx - x,
              v = row + 0.5 - cy - y
            const t = Math.max(0, Math.min(1, (u * dx + v * dy) / div))
            const value = 1.97 - Math.sqrt((u - dx * t) ** 2 + (v - dy * t) ** 2)
            const j = row * 28 + col
            if (value > pixels[j]) pixels[j] = Math.min(1, value)
          }
      }
  }
  paint(14, 14)
  let sx = 0,
    sy = 0,
    total = 0
  pixels.forEach((v, i) => {
    sx += ((i % 28) + 0.5) * v
    sy += (Math.floor(i / 28) + 0.5) * v
    total += v
  })
  if (total > 0) paint(28 - sx / total, 28 - sy / total)
  return pixels
}
