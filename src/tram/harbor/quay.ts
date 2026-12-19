import { type Parts, brass, ink, shell, pi, lamp, light, seeded } from '../workshop'
export const cedar = 0x6c3521
export const gold = 0xf3aa39
export const blue = 0x183d55
export const ice = '#73f7e6'
export const plum = 0x622635
export const salt = 0xffefcd
export const deep = 0x144b56
export const jade = 0x239682
export const coral = 0xd24927

export function wharf(p: Parts, seed: number) {
  const rand = seeded(seed)
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 0.317
    p.box(
      x,
      0.047,
      -0.269,
      0.308,
      0.094,
      3.66,
      [0x945236, 0x995635, 0xa1623c, 0xab7049][Math.floor(rand() * 4)],
    )
    p.box(x, 0.096, 1.445, 0.306, 0.019, 0.118, i % 3 ? shell : gold)
    for (const z of [-0.831, 0.986]) p.box(x, 0.094, z, 0.044, 0.013, 0.046, cedar)
  }
  for (const s of [-1, 1]) {
    p.box(s * 2.628, 0.074, -0.285, 0.111, 0.085, 3.693, cedar)
    for (const z of [-1.83, 1.336]) {
      const post = p.at(s * 2.567, 0, z)
      post.drum(0, 0.213, 0, 0.111, 0.517, ink, 1, 8)
      post.drum(0, 0.44, 0, 0.123, 0.137, brass, 1, 8)
      post.drum(0, 0.479, 0, 0.125, 0.044, lamp, 1, 8)
    }
  }
}
export function bulbRow(p: Parts, width: number, n: number, tint = 0xff912b) {
  for (let j = 0; j < n; j++) {
    const x = width * (j / (n - 1) - 0.5)
    p.ball(x, 0, 0, 0.038, 0.038, 0.038, j % 2 ? lamp : light)
    if (j % 3 === 0) p.glow(x, 0.006, 0.042, 0.564, tint, 0.57)
  }
}
export function crate(p: Parts, col = 0xb87342) {
  p.box(0, 0.22, 0, 0.569, 0.436, 0.475, col)
  for (const s of [-1, 1]) {
    p.box(s * 0.255, 0.217, 0, 0.058, 0.427, 0.514, cedar)
    p.box(0, 0.237 + s * 0.176, 0, 0.576, 0.048, 0.527, cedar)
  }
  p.box(0.058, 0.224, 0.245, 0.241, 0.13, 0.018, salt)
  p.box(0.057, 0.234, 0.257, 0.182, 0.036, 0.006, blue)
}
export function floatRing(p: Parts) {
  for (let i = 0; i < 16; i++) {
    const ring = p.at(0, 0, 0, [0, 0, (i * pi) / 8])
    ring.box(0.246, 0, 0, 0.106, 0.12, 0.104, i % 4 < 2 ? coral : salt)
  }
}

// The camera can circle the island. Windows face the water behind the
// shops as well as the station, with a painted frame on each landing.
export function sash(p: Parts, columns: number, rows: number, lit = true) {
  p.box(0, 0.022, -0.012, columns * 0.317 + 0.125, rows * 0.477 + 0.164, 0.055, 0x774024)
  p.box(0, 0.016, 0.016, columns * 0.317 + 0.066, rows * 0.477 + 0.097, 0.049, ink)
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const frame = p.at((i - (columns - 1) / 2) * 0.317, (j - (rows - 1) / 2) * 0.477, 0.042)
      const warm = lit && (19 * i + j) % 5 !== 0
      frame.box(0, 0, 0, 0.269, 0.428, 0.018, warm ? ((i + j) % 2 ? lamp : '#ffa746') : 0x367389)
      frame.box(0, 0.083, 0.013, 0.28, 0.025, 0.011, blue)
      frame.box(0.001, 0.168, 0.014, 0.277, 0.021, 0.016, warm ? light : 0x65baba)
      if (warm && !j) frame.glow(0, 0, 0.038, 0.739, 0xff8537, 0.44)
    }
  p.box(0, -rows * 0.239 - 0.056, 0.041, columns * 0.317 + 0.251, 0.095, 0.213, brass)
}
