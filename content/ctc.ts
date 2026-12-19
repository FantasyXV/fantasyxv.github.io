// Indices of nonblank CTC emissions in the first clip. Keep the initial w
// at frame zero. An emission is a model decision, not a sound boundary.
// Letters and syllables appear in the order of runs[key].letters[0] and .syllables[0].
export const alignment = {
  repair: {
    letters: [0, 15, 24, 28, 30, 32, 39, 42, 45, 53, 56, 59, 64],
    syllables: [19, 29, 41, 58],
    samples: 32800,
    frames: 102,
  },
  ticket: {
    letters: [0, 17, 27, 31, 33, 42, 44, 47, 55, 59, 63, 67],
    syllables: [21, 31, 43, 58],
    samples: 32848,
    frames: 102,
  },
  mandarin: {
    letters: [0, 18, 26, 29, 32, 34, 37, 45, 48, 51, 58, 62, 65, 67, 76, 80, 84],
    syllables: [21, 34, 51, 61, 77],
    samples: 39600,
    frames: 123,
  },
  lunch: {
    letters: [0, 17, 26, 28, 31, 34, 36, 44, 46, 49, 57, 60, 63, 66],
    syllables: [21, 32, 47, 59],
    samples: 33600,
    frames: 104,
  },
  reading: {
    letters: [0, 17, 27, 29, 32, 34, 37, 45, 47, 50, 57, 62],
    syllables: [20, 33, 46, 62],
    samples: 33600,
    frames: 104,
  },
} as const

// A separate synthetic reading of the ticket sentence. On this recording
// the two trained recognizers disagree. The extra g is a model decision.
// Each row is the original trigram's conditional log2 score for a full line.
export const repair = {
  key: 'repair',
  han: '我要買票',
  letters: 'wo yaog mai piao',
  syllables: 'wo yao mai piao',
  scores: {
    yao: [-6.27147, -7.518335, -11.616409, -12.15875],
    yang: [-6.27147, -21.315925, -14.508032, -8.367337],
  },
} as const
