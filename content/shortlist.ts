// Additional well-formed sequences in the two top-five lists. Each value
// uses exactly two preceding pinyin syllables (left-padded at the start).
// The two paths in the diagram already have scores in recognition-runs.
export const extraReadings = {
  ticket: [
    { seq: 'wo rao mai biao', context: [-6.27147, -23.299182, -12.538819, -9.359163] },
    { seq: 'wo yao mei biao', context: [-6.27147, -7.518335, -12.504068, -14.135052] },
    { seq: 'wo yao mai gao', context: [-6.27147, -7.518335, -11.616409, -11.818805] },
    { seq: 'wo yao mai tiao', context: [-6.27147, -7.518335, -11.616409, -18.02923] },
    { seq: 'wo yao mai diao', context: [-6.27147, -7.518335, -11.616409, -9.816389] },
  ],
  mandarin: [
    { seq: 'wo xiang xue song wen', context: [-6.27147, -5.22402, -13.857464, -18.829492, -7.767173] },
  ],
  lunch: [],
  reading: [
    { seq: 'wo xiang kan zu', context: [-6.27147, -5.22402, -12.982964, -12.487116] },
    { seq: 'wo xiang kan zhu', context: [-6.27147, -5.22402, -12.982964, -14.090749] },
    { seq: 'wo xiang kan suo', context: [-6.27147, -5.22402, -12.982964, -18.006266] },
    { seq: 'wo xiang kan shui', context: [-6.27147, -5.22402, -12.982964, -12.486617] },
  ],
} as const
