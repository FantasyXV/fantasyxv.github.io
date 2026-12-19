import { filmPath, rectangle, type Point } from './lens'
// The printed illustration and both views of the interactive lens use
// the same traffic, roofs and trees in road coordinates.
export function scenery(draw: (color: string, points: Point[]) => void) {
  let seed = 78
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32
  const rect = (x: number, y: number, w: number, h: number, color: string, bevel = 0) => {
    draw(color, rectangle(x, y, w, h, bevel))
  }
  const shape = (color: string, ...pts: Point[]) => draw(color, pts)
  const stripe = '#ccdbd6',
    road = '#254456',
    curb = '#b8c9bf',
    shadow = '#0b1d2d7f',
    median = '#eed88f'
  const tree = (x: number, y: number, r: number) => {
    const clump = (ox: number, oy: number, k: number, color: string) => {
      const points: [number, number][] = Array.from({ length: 10 }, (_, i) => {
        const a = (Math.PI * i) / 5,
          size = r * k * (0.75 + random() * 0.34)
        return [x + ox + Math.cos(a) * size, y + oy + Math.sin(a) * size]
      })
      shape(color, ...points)
    }
    clump(-r * 0.65, r * 0.4, 1.2, shadow)
    clump(0, 0, 1.05, '#133e42')
    clump(1, -2, 0.87, '#1b635f')
    clump(-r * 0.32, -r * 0.32, 0.48, '#378777')
    clump(r * 0.34, -r * 0.18, 0.56, '#5b9d79')
    clump(r * 0.39, -r * 0.4, 0.29, '#9bb47a')
  }
  const car = (x: number, y: number, color: string, dx = 1) => {
    const part = (u: number, v: number, w: number, h: number, c: string, b = 0) =>
      rect(x + dx * u - (dx < 0 ? w : 0), y + v, w, h, c, b)
    part(-45 + dx * -6, -14, 84, 43, shadow, 7)
    part(-41, -20, 82, 40, color, 7)
    part(-29, -18, 51, 36, '#112c40', 6)
    part(9, -15, 11, 30, '#427489', 3)
    part(-23, -14, 32, 28, color, 4)
    part(-17, -14, 24, 3, '#ffffff68')
    part(36, -15, 4, 8, '#fff5c2', 2)
    part(36, 8, 4, 8, '#fff5c2', 2)
    part(-40, -14, 3, 6, '#ff6847')
    part(-40, 8, 3, 6, '#ff6847')
  }
  // Two lanes each way with a center island, a side street and zebra crossings.
  rect(-1670, -185, 3340, 370, road)
  rect(226, -1240, 248, 2480, road)
  for (const y of [-157, -76, 36, 119]) {
    rect(-1340, y, 2680, 29, '#142f3f40')
  }
  for (const [a, b] of [
    [-1500, 161],
    [534, 1500],
  ]) {
    for (const y of [-170, 167]) rect(a, y, b - a, 3, stripe)
    for (let x = b - 49; x > a; x -= 82) for (const y of [-100, 99]) rect(x, y, 44, 3, stripe)
    for (const y of [-10, 7]) rect(a, y, b - a, 3, median)
    rect(a, -6, b - a, 12, '#132d39', 5)
    for (let x = b - 19; x > a; x -= 27) rect(x, -5, 4, 10, median)
    for (let x = b - 118; x > a; x -= 316) {
      for (const [y, d] of [
        [138, 1],
        [-61, -1],
      ]) {
        shape(
          stripe,
          [x - 35 * d, y - 3],
          [x + 7 * d, y - 3],
          [x + 7 * d, y - 10],
          [x + 34 * d, y],
          [x + 7 * d, y + 10],
          [x + 7 * d, y + 3],
          [x - 35 * d, y + 3],
        )
      }
    }
  }
  for (let i = 0; i < 19; i++) {
    rect(180, -165 + i * 18, 38, 9, stripe)
    rect(481, -165 + i * 18, 38, 9, stripe)
  }
  for (let i = 0; i < 13; i++) {
    rect(239 + i * 18, 180, 9, 35, stripe)
    rect(239 + i * 18, -215, 9, 35, stripe)
  }
  rect(161, 6, 6, 163, stripe)
  rect(533, -169, 6, 163, stripe)
  for (const y of [232, -970]) {
    rect(347, y, 3, 738, median)
    rect(354, y, 3, 738, median)
    for (let i = 0; i < 10; i++) {
      for (const x of [290, 410]) rect(x, y + i * 80, 3, 39, stripe)
    }
  }
  rect(233, 226, 114, 6, stripe)
  rect(354, -232, 113, 6, stripe)
  // Sidewalks, roofs, ventilation units, window lights and a bus shelter.
  for (const side of [-1, 1]) {
    for (const [x, w] of [
      [-1660, 1888],
      [472, 1260],
    ]) {
      rect(x, side > 0 ? 176 : -1176, w, 1000, curb, 26)
      rect(x + 9, side > 0 ? 181 : -1104, w - 18, 923, '#79999a', 22)
      rect(x + 19, side > 0 ? 184 : -190, w - 38, 6, '#dd654a', 2)
      for (let n = 0; n < 4; n++) {
        const left = x < 0 ? 142 - n * 291 - 276 : x + 90 + n * 291
        const roof = side > 0 ? 253 : -515
        rect(left - 61, roof - 7, 328, 396, shadow, 4)
        rect(left - 23, roof + 7, 284, 264, '#183b4a')
        rect(left - 9, roof - 4, 276, 265, '#4f777e')
        rect(left, roof, 266, 256, n % 2 ? '#759699' : '#9cb5ad')
        rect(left + 3, roof, 263, 5, '#ead09d')
        rect(left + 10, roof + 13, 240, 212, '#60838c')
        for (let k = 0; k < 5; k++) {
          rect(left + 12 + k * 50, side > 0 ? 254 : -268, 32, 10, '#243e53')
          rect(left + 14 + k * 50, side > 0 ? 255 : -267, 28, 6, random() < 0.6 ? '#f8be79' : '#7cabb9')
        }
        for (let k = 0; k < 3; k++) {
          const vent = left + 38 + 55 * k,
            vy = side > 0 ? 292 : -345
          rect(vent - 11, vy + 12, 45, 49, '#345360')
          rect(vent, vy, 45, 49, '#d2d5ba')
          rect(vent + 6, vy + 6, 33, 36, '#5a747b', 8)
        }
      }
      for (let t = 0; t < 12; t++) {
        const pos = x < 0 ? 145 - t * 94 : x + 68 + t * 94
        if (side === 1 && pos > -267 && pos < 2) continue
        tree(pos, side * (217 + random() * 8), 31 + random() * 21)
      }
    }
    rect(190, side * 218, 13, 15, '#16394a')
    rect(197, side * 218, 4, 61, '#b3c1ae')
  }
  rect(-271, 203, 243, 43, shadow)
  rect(-245, 193, 229, 39, '#e3debd')
  for (let i = 0; i < 9; i++) rect(-243 + i * 25, 196, 23, 33, '#3d92a3')
  rect(-245, 193, 229, 6, '#eeb45e')
  for (const [x, y] of [
    [-253, 150],
    [174, -129],
    [496, -32],
    [256, 200],
    [362, -360],
  ]) {
    rect(x - 5, y + 2, 11, 14, shadow, 6)
    rect(x, y, 10, 10, '#fee5bf', 4)
  }
  // Evening traffic. Keep the inner eastbound lane clear for the bus.
  car(-260, -54, '#efa185', -1)
  car(-132, -58, '#f5efdd', -1)
  car(24, -136, '#459baa', -1)
  car(628, -61, '#f3e7c4', -1)
  car(-556, -136, '#eb5d4a', -1)
  car(-481, 140, '#58b49d')
  car(-373, 140, '#e5dccc')
  car(83, 134, '#dd5a44')
  car(566, 134, '#619db3')
  car(740, 142, '#ed7a58')
  for (const [x, y] of [
    [-161, 146],
    [126, -125],
    [442, 266],
    [-359, -129],
    [660, -123],
    [368, -285],
  ]) {
    rect(x - 16, y - 7, 32, 14, shadow, 6)
    rect(x - 11, y - 8, 27, 12, '#87bbb6', 5)
    rect(x - 4, y - 8, 12, 10, '#fff8ca', 4)
  }
}
export function junction() {
  let art = ''
  scenery((color, pts) => {
    art += `<path fill="${color}" d="${filmPath(pts)}"/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="460" viewBox="-440 -230 880 460">
  <defs><radialGradient id="v"><stop offset=".5" stop-color="#253142" stop-opacity="0"/><stop offset="1" stop-color="#051c31" stop-opacity=".42"/></radialGradient></defs>
  <rect x="-440" y="-230" width="880" height="460" fill="#193443"/>${art}<rect x="-440" y="-230" width="880" height="460" fill="url(#v)"/></svg>`
}
