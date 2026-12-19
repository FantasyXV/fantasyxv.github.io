import type { Line } from './district'
export type Frame = {
  angle: number
  tilt: number
  depth: number
  span: number
  focus: number
  train: number
  yaw: number
}
const turn = Math.PI * 2
const arc = turn / 5

// Distance along the track, lens height, vertical field and horizontal offset are
// in model units. The plan needs a much higher sightline than the bakery.
export const skyline: Frame = {
  angle: -0.642,
  depth: 0.28,
  tilt: 0.42,
  span: 16.79,
  train: -0.72,
  focus: 2.252,
  yaw: 0,
}
export const views: Frame[] = [
  { angle: 0, tilt: 0.298, span: 6.235, depth: 5.71, focus: 1.884, train: -0.234, yaw: 0.207 },
  { angle: arc, tilt: 0.302, span: 6.533, depth: 5.323, focus: 1.94, train: arc - 0.274, yaw: 0.238 },
  {
    angle: arc * 2,
    tilt: 0.557,
    span: 6.493,
    depth: 5.48,
    focus: 1.802,
    train: arc * 2 - 0.262,
    yaw: -0.275,
  },
  {
    angle: arc * 3,
    tilt: 0.793,
    span: 6.515,
    depth: 5.249,
    focus: 1.605,
    train: arc * 3 - 0.248,
    yaw: 0.132,
  },
  {
    angle: arc * 4,
    tilt: 0.257,
    span: 5.715,
    depth: 5.802,
    focus: 1.745,
    train: arc * 4 - 0.366,
    yaw: -0.032,
  },
]
const port: Frame[] = [
  { ...views[0], tilt: 0.324, yaw: 0.233, focus: 1.981, span: 6.512, train: -0.329 },
  { ...views[1], tilt: 0.266, yaw: 0.174, focus: 1.971, span: 6.484, train: arc - 0.418 },
  { ...views[2], tilt: 0.273, yaw: -0.157, focus: 1.968, span: 6.492, train: 2 * arc - 0.352 },
  { ...views[3], tilt: 0.25, yaw: -0.108, focus: 2.032, span: 6.778, train: 3 * arc - 0.405 },
  { ...views[4], tilt: 0.233, yaw: 0.122, focus: 2.101, span: 6.76, train: 4 * arc - 0.355 },
]
const ridge: Frame[] = [
  { ...views[0], tilt: 0.232, yaw: 0.202, focus: 2.011, span: 6.47, train: -0.379 },
  { ...views[1], tilt: 0.287, yaw: 0.137, focus: 1.874, span: 6.531, train: arc - 0.397 },
  { ...views[2], tilt: 0.25, yaw: -0.17, focus: 1.964, span: 6.481, train: arc * 2 - 0.315 },
  { ...views[3], tilt: 0.491, yaw: -0.247, focus: 1.763, span: 6.451, train: arc * 3 - 0.359 },
  { ...views[4], tilt: 0.386, yaw: 0.154, focus: 1.741, span: 6.348, train: arc * 4 - 0.361 },
]
export function frameAt(index: number, line: Line = 'taipei'): Frame {
  if (line === 'mountain')
    return index < 0 ? { ...skyline, focus: 2.106, angle: -0.666, tilt: 0.435, train: -0.735 } : ridge[index]
  if (line === 'harbor')
    return index < 0 ? { ...skyline, focus: 2.01, angle: -0.684, tilt: 0.429, train: -0.712 } : port[index]
  return index < 0 ? skyline : views[index]
}

export function near(angle: number, to: number) {
  return to + turn * Math.round((angle - to) / turn)
}

export function ease(t: number) {
  return t * t * (3 - 2 * t)
}
export function blend(a: number, b: number, t: number) {
  return a + (b - a) * t
}

// The route rounds the dial in either direction. Always lift the camera
// over intervening buildings, even when the visitor skips a stop.
export function flight(from: Frame, to: Frame, t: number): Frame {
  const mix = ease(t)
  const angle = near(from.angle, to.angle)
  const train = near(from.train, to.train)
  const arc = Math.sin(Math.PI * t) ** 2
  const distance = Math.abs(angle - from.angle)
  const zoom = Math.min(1, distance / 2)
  const lift = Math.min(1, distance * 2) * arc
  const out = from.depth < 1 || to.depth < 1
  return {
    angle: blend(from.angle, angle, mix),
    train: blend(from.train, train, mix),
    tilt: blend(from.tilt, to.tilt, mix) + 0.128 * lift,
    depth: blend(from.depth, to.depth, mix) - (out ? 0.59 : 3.7 * zoom) * lift,
    span: blend(from.span, to.span, mix) + (out ? 0.67 : 8.3 * zoom) * lift,
    focus: blend(from.focus, to.focus, mix) + 0.31 * lift,
    yaw: blend(from.yaw, to.yaw, mix) * (1 - lift),
  }
}

export function fit(f: Frame, aspect: number) {
  const wide = f.depth < 1 ? 20.048 : 6.492
  return { ...f, span: Math.max(f.span, wide / aspect) }
}
