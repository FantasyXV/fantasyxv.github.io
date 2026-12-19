// Orthographic fisheye looking down onto a flat road. The focal length and
// camera height are equal, so scale at the optical axis is one drawing unit.
const focal = 515
export const roadY = 61
export const busLimit = 655

// Both lenses cover the full bus route. The overhead view keeps the road at one scale.
export const scale = 0.57
export function onFilm(x: number, y: number, flat = 0) {
  const k = ((1 - flat) * focal) / Math.hypot(focal, x, y) + flat * scale
  return [x * k, y * k]
}

export function onRoad(screenX: number, flat = false) {
  if (flat) return Math.round(screenX / scale)
  const x = Math.max(-440, Math.min(440, screenX))
  return Math.round((x * Math.hypot(focal, roadY)) / Math.sqrt(focal * focal - x * x))
}

export type Point = [number, number]
// Subdivide the straight edges before projecting so the lanes and the roof
// follow the same curve. Reuse exactly this projection in the built SVG.
export function subdivide(points: Point[], emit: (x: number, y: number) => void) {
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length]
    const n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 27))
    for (let j = 0; j < n; j++) emit(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n)
  }
}
export function filmPath(points: Point[], flat = 0) {
  let d = ''
  subdivide(points, (x, y) => {
    const pos = onFilm(x, y, flat)
    d += (d ? ' ' : 'M') + pos[0].toFixed(1) + ',' + pos[1].toFixed(1)
  })
  return d + 'Z'
}
export function rectangle(x: number, y: number, w: number, h: number, bevel = 0) {
  const r = Math.min(bevel, w / 2, h / 2)
  const corners: Point[] = r
    ? [
        [x + r, y],
        [x + w - r, y],
        [x + w, y + r],
        [x + w, y + h - r],
        [x + w - r, y + h],
        [x + r, y + h],
        [x, y + h - r],
        [x, y + r],
      ]
    : [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ]
  return corners
}

export function busWidth(x: number, flat = 0) {
  const span = (pos: number) => onFilm(pos + 96, roadY, flat)[0] - onFilm(pos - 96, roadY, flat)[0]
  return Math.round((100 * span(x)) / span(0))
}

export function bus(x: number, flat = 0) {
  const r = (u: number, v: number, w: number, h: number, color: string, bevel = 0) =>
    `<path fill="${color}" d="${filmPath(rectangle(x + u, roadY + v, w, h, bevel), flat)}"/>`
  const glass = '#162e38',
    gold = '#ffc24f'
  let shapes = r(-104, -22, 196, 65, '#091525ad', 10) + r(-96, -29, 192, 58, '#923526', 6)
  shapes +=
    r(-96, -31, 192, 57, gold, 6) + r(-93, -28, 186, 52, glass, 5) + r(-89, -24, 166, 44, '#ec7029', 3)
  shapes += r(-87, -23, 162, 40, '#ffad24', 3) + r(-88, -25, 163, 5, '#ffed96', 2)
  for (let i = 0; i < 8; i++) {
    shapes += r(-87 + 20 * i, -31, 2, 5, gold) + r(-87 + 20 * i, 20, 2, 7, gold)
    shapes += r(-85 + 20 * i, -28, 15, 2, '#6496a1')
  }
  shapes += r(81, -24, 11, 44, '#38667a', 2) + r(82, -23, 4, 20, '#8dd4df', 1)
  shapes += r(-69, -18, 60, 34, '#cd6a2a', 3) + r(-65, -18, 58, 29, '#fff2be', 3)
  for (const u of [-60, -42]) {
    shapes += r(u, -12, 15, 16, '#826451', 4) + r(u + 2, -10, 11, 12, '#a8987c', 3)
  }
  for (let i = 0; i < 5; i++) shapes += r(-23 + i * 3, -13, 1.7, 20, '#a68052')
  shapes += r(26, -13, 23, 20, '#ce772a', 2) + r(28, -14, 23, 18, '#ffe47c', 2)
  for (const v of [-24, 15]) shapes += r(92, v, 4, 6, '#ffffed') + r(80, v < 0 ? -35 : 25, 5, 9, glass)
  return shapes
}
