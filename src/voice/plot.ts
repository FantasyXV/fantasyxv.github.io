import { pitch } from '../models'

export const floor = 65,
  ceiling = 285
export const guide = (hz: number[]) => Array.from({ length: 101 }, (_, i) => pitch(hz, i / 100))
export const ordinate = (hz: number) =>
  Math.round(2600 * (1 - Math.max(0, Math.min(1, (hz - floor) / (ceiling - floor)))) + 100) / 10
export const abscissa = (unit: number) => Math.round(700 * unit) + 10
export function curve(line: number[]) {
  return line.map((hz, i) => (i ? 'L' : 'M') + abscissa(i / (line.length - 1)) + ' ' + ordinate(hz)).join('')
}

// Fine parallel ink lines give the guide a changing width like a brush stroke.
export function brush(line: number[]) {
  let d = ''
  for (let j = 1; j <= 11; j++) {
    for (let i = 0; i <= 100; i += 2) {
      const w = Math.sin((i * Math.PI) / 100)
      const y = ordinate(line[i]) + w * j * (2.5 * Math.cos((i + j) * 0.052) + 1.25)
      d += (i ? 'L' : 'M') + abscissa(i / 100) + ' ' + Math.round(y * 10) / 10
    }
  }
  return d
}

// Two sampled pointer events can be far apart. Interpolate the missing
// values so that a fast stroke has no jumps or holes on playback.
export function stroke(line: number[], from: number, to: number, hz: number) {
  const start = line[from],
    steps = Math.abs(to - from)
  for (let n = 1; n < steps; n++) line[from + Math.sign(to - from) * n] = start + ((hz - start) * n) / steps
  line[to] = hz
}
