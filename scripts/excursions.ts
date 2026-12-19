import type { Note } from '../src/piano/score'

// Two companion pieces written for these scenes. Each section takes
// exactly 8.4 seconds. A zero means let the preceding note ring.
type Measure = [bass: number[], melody: number[]]

// Salt Light. A lilting 6/8 with the lift on the fourth quaver.
const harbor: Measure[] = [
  [
    [55, 62, 66, 67, 66, 62],
    [71, 0, 0, 71, 0, 69],
  ],
  [
    [54, 57, 62, 64, 62, 57],
    [66, 0, 69, 74, 0, 0],
  ],
  [
    [52, 59, 62, 67, 62, 59],
    [76, 74, 71, 69, 0, 67],
  ],
  [
    [48, 55, 60, 64, 60, 55],
    [67, 0, 0, 0, 64, 66],
  ],

  [
    [50, 57, 60, 66, 60, 57],
    [69, 0, 0, 74, 0, 69],
  ],
  [
    [55, 59, 62, 66, 62, 59],
    [71, 0, 0, 0, 69, 67],
  ],
  [
    [57, 60, 64, 67, 64, 60],
    [72, 0, 71, 69, 67, 64],
  ],
  [
    [50, 57, 62, 60, 57, 54],
    [66, 0, 0, 0, 67, 69],
  ],

  [
    [52, 59, 62, 67, 62, 59],
    [71, 0, 74, 79, 0, 0],
  ],
  [
    [59, 62, 66, 69, 66, 62],
    [78, 0, 76, 74, 0, 71],
  ],
  [
    [48, 55, 59, 64, 59, 55],
    [67, 71, 74, 76, 0, 0],
  ],
  [
    [55, 62, 67, 66, 62, 59],
    [74, 0, 71, 69, 0, 0],
  ],

  [
    [57, 60, 64, 67, 64, 60],
    [72, 0, 0, 0, 71, 69],
  ],
  [
    [52, 59, 62, 67, 62, 59],
    [71, 0, 67, 64, 0, 67],
  ],
  [
    [48, 55, 59, 64, 59, 55],
    [69, 0, 71, 72, 0, 76],
  ],
  [
    [50, 57, 62, 66, 62, 60],
    [74, 0, 0, 69, 0, 0],
  ],

  [
    [55, 62, 66, 67, 66, 62],
    [71, 0, 0, 71, 74, 79],
  ],
  [
    [54, 57, 62, 64, 62, 57],
    [78, 0, 74, 69, 0, 66],
  ],
  [
    [48, 55, 60, 50, 57, 60],
    [67, 69, 72, 71, 0, 69],
  ],
  [
    [55, 62, 66, 0, 0, 0],
    [67, 0, 0, 0, 0, 0],
  ],
]

// The Summit at Night. Five beats in a group of three and two. The two
// hands trade an ascending pentatonic phrase through the middle section.
const mountain: Measure[] = [
  [
    [52, 59, 0, 62, 0],
    [76, 0, 0, 0, 0],
  ],
  [
    [48, 55, 0, 59, 0],
    [71, 0, 74, 76, 0],
  ],
  [
    [50, 57, 0, 64, 0],
    [69, 0, 0, 67, 69],
  ],
  [
    [52, 59, 0, 62, 0],
    [71, 0, 0, 0, 0],
  ],

  [
    [55, 62, 0, 64, 0],
    [74, 0, 76, 79, 0],
  ],
  [
    [50, 57, 0, 62, 0],
    [81, 0, 79, 76, 0],
  ],
  [
    [48, 55, 0, 64, 0],
    [74, 0, 71, 67, 0],
  ],
  [
    [52, 59, 0, 67, 0],
    [71, 0, 0, 76, 0],
  ],

  [
    [57, 64, 67, 0, 0],
    [72, 0, 0, 71, 69],
  ],
  [
    [55, 62, 67, 0, 0],
    [71, 0, 0, 74, 76],
  ],
  [
    [50, 57, 62, 0, 0],
    [69, 0, 0, 71, 74],
  ],
  [
    [52, 59, 62, 0, 0],
    [67, 0, 0, 0, 0],
  ],

  [
    [48, 55, 59, 64, 67],
    [76, 0, 0, 0, 0],
  ],
  [
    [50, 57, 62, 64, 66],
    [78, 0, 0, 0, 0],
  ],
  [
    [52, 59, 62, 67, 71],
    [79, 0, 0, 83, 0],
  ],
  [
    [55, 62, 67, 71, 0],
    [81, 0, 79, 76, 74],
  ],

  [
    [48, 55, 0, 59, 0],
    [76, 0, 0, 71, 74],
  ],
  [
    [50, 57, 0, 64, 0],
    [69, 0, 0, 67, 69],
  ],
  [
    [52, 59, 0, 62, 0],
    [71, 0, 0, 76, 74],
  ],
  [
    [48, 55, 0, 0, 0],
    [72, 0, 0, 0, 0],
  ],
]
export function movement(line: 'harbor' | 'mountain'): Note[] {
  const score = line === 'harbor' ? harbor : mountain
  const result: Note[] = []
  score.forEach((bar, index) => {
    bar.forEach((part, voice) => {
      const beat = 2.1 / part.length
      const curve = 1 - 0.145 * Math.cos(((index % 4) * Math.PI) / 2) + 0.09 * Math.sin(index / 3)
      part.forEach((midi, j) => {
        if (midi === 0) return
        const time =
          0.271 + 2.1 * index + j * beat + (voice ? 0.018 : 0) + 0.013 * Math.sin(index + j * 0.854)
        const next = part.findIndex((key, k) => k > j && key !== 0)
        const span = (next < 0 ? part.length : next) - j
        const duration = span * beat * (voice ? 1.125 : 1.312) + 0.112
        const strength = (voice ? 0.571 : j === 0 ? 0.414 : j === 3 ? 0.302 : 0.25) * curve
        result.push({ midi, time, duration: Math.min(duration, 41.905 - time), strength })
      })
    })
  })
  return result
}
