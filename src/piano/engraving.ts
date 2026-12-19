import { bars, measures } from './score'

// Typesetting units: ten per staff space. Each bar is a separate tappable
// system fragment. The print edition uses the same ink at a wider spacing.
export const barWidth = 263
export const clefWidth = 92
export const height = 218
const upper = 53,
  lower = 149
const line = (d: string, w = 1) => `<path d="${d}" stroke="currentColor" stroke-width="${w}" fill="none"/>`
const solid = (d: string) => `<path d="${d}" fill="currentColor"/>`
const dot = (x: number, y: number, r = 2.12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`
const move = (x: number, y: number, ink: string) => `<g transform="translate(${x} ${y})">${ink}</g>`
function staff(w: number, from = 0) {
  return [upper, lower]
    .map((y) => line([0, 1, 2, 3, 4].map((i) => `M${from} ${y + i * 10}H${w}`).join(''), 0.94))
    .join('')
}

function treble() {
  // The curl surrounds the G line. One diagonal stroke carries it through the tail.
  return (
    solid(
      'M1 -48C-7 -41 -5 -30 -3 -22C-8 -17 -19 -8 -18 1C-17 12 -8 17 1 15C12 13 16 5 11 -3C6 -11 -9 -9 -9 1C-9 5 -6 7 -3 8C-7 5 -6 1 -4 -1C0 -6 9 -5 10 2C11 8 7 13 1 14C-7 15 -15 11 -15 4C-15 -5 -4 -11 2 -20C9 -29 10 -39 1 -48ZM-2 -24C-4 -32 -3 -38 3 -42C7 -36 2 -29 -2 -24Z',
    ) +
    line('M-2.7 -24C0 -9 4 10 5 19C6 32 -7 33 -10 26', 1.8) +
    dot(-7.1, 25.1, 4.7)
  )
}
function bass() {
  return (
    solid('M-14 24C-1 18 3 9 3 1C3 -12 -12 -10 -12 1L-14 1C-14 -14 9 -15 9 -1C9 11 0 19 -14 25Z') +
    dot(-9.9, 0.2, 4.33) +
    dot(14, -5, 1.89) +
    dot(14, 5, 1.89)
  )
}
function meter(x: number, y: number) {
  // Draw the numerals so the beat stays aligned to the staff on a device
  // without a music font. Counters are cut out of the filled shapes.
  return move(
    x,
    y,
    `<path fill="currentColor" fill-rule="evenodd" d="
    M5 3C5 -1 -6 -2 -7 9C-8 23 8 22 8 13C8 7 1 5 -2 10C-2 4 0 0 3 1.6C-.5 5 5.8 7 5 3Z
    M-2.2 13.5C-2 6.7 3.2 7.4 3.2 14C3.2 20.5 -2.1 20.5 -2.2 13.5Z
    M4 29C11 25 6 20.6 0 20.6C-7 20.6 -9 26 -4 30C-12 34 -6 39.7 0 39.7C8 39.7 11 33.5 4 29Z
    M3 28.4C-9 22 4 19 4 24.9C4 26.4 3.7 27.4 3 28.4Z
    M-3 30.8C10 37 -4 42.4 -4 35C-4 33.4 -3.8 32 -3 30.8Z"/>`,
  )
}
export function clefs(time = true) {
  const brace = solid('M12 52C0 72 18 113 2 121C18 129 0 170 12 190C-7 168 17 134 0 121C17 108 -7 74 12 52Z')
  const marking = (y: number) => (time ? meter(71, y) : '')
  return (
    staff(time ? clefWidth : 64, 14) +
    brace +
    line(`M14 ${upper}V${lower + 40}`, 1.4) +
    move(38, upper + 30, treble()) +
    move(37, lower + 10, bass()) +
    marking(upper) +
    marking(lower)
  )
}
const pitch = (midi: number) =>
  (Math.floor(midi / 12) - 5) * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][midi % 12]
const sharp = line('M-3 -10V13M3 -13V10', 1.39) + solid('M-6 -5L6 -8V-4L-6 -1ZM-6 4L6 1V5L-6 8Z')
type Head = { pitch: number; y: number; index: number }
type Stem = { x: number; beat: number; length: number; heads: Head[] }
function positions(index: number, key: 'bass' | 'tune', width: number) {
  const m = measures[index]
  const chords: Stem[] = []
  for (const [i, [timing, midi]] of bars[index][key].entries()) {
    // Remove expressive delays but keep dotted eighths. The last left-hand
    // chords are rolled, so three different attacks share a written stem.
    const beat = index === 7 ? (key === 'tune' ? i * 1.5 : i < 3 ? 0 : 3) : Math.round(timing * 2) * 0.5
    const prev = chords.at(-1)
    if (!prev || prev.beat !== beat) {
      const margin = index === 7 ? 39 : 23
      chords.push({ beat, x: margin + (beat * (width - margin)) / 6, length: 0, heads: [] })
    }
    const y = (key === 'tune' ? upper + 50 : lower - 10) - 5 * pitch(midi)
    const source = m.notes.findIndex((note) => note.midi === midi && note.time === m.start + timing * m.unit)
    if (source === -1) throw new Error('Missing attack in bar ' + (index + 1))
    chords[chords.length - 1].heads.push({ pitch: midi, y, index: source })
  }
  chords.forEach((s, i) => (s.length = (chords[i + 1]?.beat ?? 6) - s.beat))
  return chords
}
function head({ pitch, y, index }: Head, x: number, stave: number, point: boolean) {
  let ink = ''
  if (y <= stave - 10) for (let j = stave - 10; j >= y; j -= 10) ink += line(`M${x - 9} ${j}h18`, 1.45)
  if (y >= stave + 50) for (let j = stave + 50; j <= y; j += 10) ink += line(`M${x - 9} ${j}h18`, 1.45)
  if (pitch % 12 === 1) ink += move(x - 15, y, sharp)
  if (point) ink += dot(x + 12, (y - stave) % 10 === 0 ? y - 5 : y, 1.93)
  return (
    ink +
    `<g data-head="${index}" data-pitch="${pitch}" transform="translate(${x} ${y})">
    <ellipse rx="6.6" ry="4.55" transform="rotate(-23)" fill="currentColor"/>
 </g>`
  )
}
function notation(seq: Stem[], stave: number, index: number) {
  let ink = ''
  for (let i = 0; i < seq.length;) {
    const start = i++
    // Three eighths form a compound beat. Split beams at its midpoint.
    while (
      i < seq.length &&
      seq[start].length < 2 &&
      seq[i].length < 2 &&
      Math.floor(seq[i].beat / 3) === Math.floor(seq[start].beat / 3)
    )
      i++
    const run = seq.slice(start, i)
    const ys = run.flatMap((n) => n.heads.map((k) => k.y))
    const up = (Math.max(...ys) + Math.min(...ys)) / 2 > stave + 20
    const offset = up ? 5.93 : -5.93,
      sign = up ? -1 : 1
    const a = run[0].x + offset,
      b = run[run.length - 1].x + offset
    const slope = Math.max(-0.148, Math.min(0.148, ((ys[ys.length - 1] - ys[0]) * 0.35) / (b - a || 1)))
    const floor = up ? Math.min(...ys) : Math.max(...ys)
    const base = floor + sign * (run.length === 1 ? 34 : 33)
    const ridge = (x: number) => base + (x - (a + b) / 2) * slope
    if (run.length > 1) ink += line(`M${a - 0.65} ${ridge(a)}L${b + 0.65} ${ridge(b)}`, 4.75)
    for (const n of run) {
      const x = n.x + offset
      const stems = n.heads.map((h) => h.y)
      const bottom = (up ? Math.max(...stems) : Math.min(...stems)) + sign
      ink += line(`M${x} ${bottom}V${ridge(x)}`, 1.44)
      if (run.length === 1 && n.length < 2) {
        ink += move(
          x,
          ridge(x),
          `<g transform="scale(1 ${-sign})">${solid('M-.65 0H.8C2 10 17 11 9 28C13 14 4 15 -.65 8Z')}</g>`,
        )
      }
      if (n.heads.length > 1) {
        for (let y = Math.max(...stems) + 5; y > Math.min(...stems) - 4; y -= 6)
          ink += move(n.x - 13, y, solid('M0 0Q-7 -2 0 -6Q-3 -2 2 -2Z'))
      }
      for (const h of n.heads) ink += head(h, n.x, stave, n.length === 3 || n.length === 1.5)
      if (index === 7 && n === seq[seq.length - 1] && stave === upper)
        ink += move(n.x, upper - 9, dot(0, 0) + solid('M-11 3C-10 -13 10 -13 11 3C8 -8 -8 -8 -11 3Z'))
    }
  }
  return ink
}
export function measureInk(i: number, width = barWidth) {
  let ink =
    staff(width) +
    notation(positions(i, 'tune', width), upper, i) +
    notation(positions(i, 'bass', width), lower, i)
  const last = i === 7
  if (last) ink += line(`M${width - 8} ${upper}V${lower + 40}`, 1.34)
  ink += line(`M${width - (last ? 2.64 : 0.61)} ${upper}V${lower + 40}`, last ? 5.25 : 1.2)
  return ink
}

// A four-bar incipit on the About page, printed by the static build.
export function openingLine() {
  const width = 170,
    margin = 88
  const edge = margin + width * 4
  const ink = [0, 1, 2, 3]
    .map((i) =>
      move(
        margin + i * width,
        0,
        notation(positions(i, 'tune', width), upper, i) + line(`M${width - 0.7} ${upper}v40`, 1.3),
      ),
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 27 ${edge} 89" aria-hidden="true">
    <path d="${[0, 1, 2, 3, 4].map((i) => 'M0 ' + (upper + i * 10) + 'H' + edge).join('')}" fill="none" stroke="currentColor"/>
    ${line('M.7 53V93', 1.3)}${move(29, upper + 30, treble())}
    ${meter(64, upper)}
    ${ink}
  </svg>`
}
