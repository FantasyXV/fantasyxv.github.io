export type Note = { midi: number; time: number; duration: number; strength: number }
export const contours = [
  ['mā', 'M2 4H38'],
  ['má', 'M2 15L38 3'],
  ['mǎ', 'M2 10Q13 23 23 14L38 2'],
  ['mà', 'M2 3L38 17'],
]
export const noteName = (midi: number) =>
  ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][midi % 12] + (Math.floor(midi / 12) - 1)

// Taipei in Four Tones. An original miniature in 6/8 for the site.
// Each bar plays one contour in the right hand above a broken chord.
// Each phrase is a pair of [eighth-note offset, MIDI key] voices.
type Part = [number, number][]
export const bars: { bass: Part; tune: Part }[] = [
  {
    bass: [
      [0, 48],
      [1, 55],
      [2, 59],
      [3.02, 62],
      [4, 59],
      [5, 55],
    ],
    tune: [
      [0, 67],
      [3, 67],
    ],
  },
  {
    bass: [
      [0, 57],
      [1, 60],
      [2, 64],
      [3, 60],
      [4, 55],
      [5, 60],
    ],
    tune: [
      [0, 64],
      [2, 67],
      [3.06, 69],
    ],
  },
  {
    bass: [
      [0, 50],
      [1, 57],
      [2, 60],
      [3, 57],
      [4, 53],
      [5, 57],
    ],
    tune: [
      [0, 65],
      [1, 64],
      [2, 62],
      [3.2, 65],
      [4, 69],
    ],
  },
  {
    bass: [
      [0, 55],
      [1, 59],
      [2, 62],
      [3, 53],
      [4, 55],
      [5, 59],
    ],
    tune: [
      [0, 72],
      [1.5, 71],
      [3, 67],
      [4.5, 62],
    ],
  },
  {
    bass: [
      [0, 53],
      [1, 60],
      [2, 64],
      [3, 57],
      [4, 60],
      [5, 64],
    ],
    tune: [
      [0, 69],
      [2, 69],
      [4.06, 69],
    ],
  },
  {
    bass: [
      [0, 52],
      [1, 59],
      [2, 62],
      [3, 57],
      [4, 61],
      [5, 64],
    ],
    tune: [
      [0, 64],
      [1.5, 67],
      [3, 69],
      [4, 71],
      [5, 73],
    ],
  },
  {
    bass: [
      [0, 50],
      [1, 57],
      [2, 60],
      [3, 55],
      [4, 59],
      [5, 62],
    ],
    tune: [
      [0, 74],
      [1, 69],
      [2, 65],
      [3.12, 67],
      [4, 71],
    ],
  },
  {
    bass: [
      [0, 48],
      [0.07, 55],
      [0.15, 60],
      [3.05, 52],
      [3.12, 55],
      [3.2, 59],
    ],
    tune: [
      [0.24, 72],
      [1.5, 67],
      [3.26, 64],
      [4.8, 60],
    ],
  },
]

function compose() {
  let time = 0
  return bars.map(({ bass, tune }, bar) => {
    const start = time
    // A little more space after the first cadence, then a ritardando.
    const unit = [0.359, 0.351, 0.352, 0.39, 0.35, 0.332, 0.372, 0.472][bar]
    time += unit * 6
    const notes: Note[] = []
    for (const [i, [beat, midi]] of bass.entries()) {
      notes.push({
        midi,
        time: start + beat * unit,
        duration: bar === 7 ? 1.85 : unit * 2.58,
        strength: (i === 0 ? 0.47 : i === 3 ? 0.36 : 0.28) * (bar === 7 ? 0.82 : 1),
      })
    }
    for (const [i, [beat, midi]] of tune.entries()) {
      const next = tune[i + 1]?.[0] ?? (bar === 7 ? 9.4 : 5.9)
      notes.push({
        midi,
        time: start + beat * unit,
        duration: unit * (next - beat + 0.15),
        strength: (0.92 - 0.053 * i) * (bar === 7 ? 0.86 - 0.065 * i : 1),
      })
    }
    return { notes: notes.sort((a, b) => a.time - b.time), start, unit, shape: bar % 4 }
  })
}
export const measures = compose()
export const nocturne = measures.flatMap((m) => m.notes)
export const durationOf = (notes: Note[]) =>
  notes.reduce((end, n) => Math.max(end, n.time + n.duration + 0.3), 0)
const big = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
function delta(n: number) {
  const values = [n & 127]
  while ((n >>>= 7) > 0) values.unshift(128 | (n & 127))
  return values
}

// Standard MIDI File, one piano track. 480 ticks per quarter at 120 BPM.
// Store only pitch, timing and velocity. No audio or microphone is involved.
export function midiFile(notes: Note[]) {
  // A piano has one hammer per pitch. When the same key is struck again,
  // the old release must not cut the new note short in a MIDI player.
  const events: { tick: number; key: number; value: number }[] = []
  const releases = new Map<number, { start: number; off: (typeof events)[number] }>()
  for (const n of notes) {
    const key = n.midi
    const tick = Math.round(n.time * 960)
    const off = Math.round((n.time + n.duration) * 960)
    const last = releases.get(key)
    if (last?.start === tick) {
      last.off.tick = Math.max(last.off.tick, off)
      continue
    }
    if (last && last.off.tick > tick) last.off.tick = tick
    const release = { tick: off, key, value: 0 }
    events.push({ tick, key, value: Math.max(1, Math.round(n.strength * 110)) }, release)
    releases.set(key, { start: tick, off: release })
  }
  events.sort((a, b) => a.tick - b.tick || a.value - b.value)
  const track = [0, 255, 81, 3, 7, 161, 32, 0, 192, 0]
  let previous = 0
  for (const event of events) {
    track.push(...delta(event.tick - previous), event.value ? 144 : 128, event.key, event.value)
    previous = event.tick
  }
  track.push(0, 255, 47, 0)
  return new Uint8Array([
    77,
    84,
    104,
    100,
    0,
    0,
    0,
    6,
    0,
    0,
    0,
    1,
    1,
    224,
    77,
    84,
    114,
    107,
    ...big(track.length),
    ...track,
  ])
}
