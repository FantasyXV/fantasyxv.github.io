import { freight } from './depot'
import { measure } from './survey'
import { library } from './library'
import { lookout } from './camera'
import { digits } from './digits'
import { summit } from './forest'
import type { District } from '../district'
export const mountain: District = {
  line: 'mountain',
  landscape: summit,
  stations: [
    { make: digits, initial: [2, 1], eye: 1.913, slope: 0.029 },
    { make: lookout, initial: [1, 1], eye: 1.796, slope: 0.055 },
    { make: library, initial: [1, 1], eye: 1.742, slope: 0.047 },
    { make: measure, initial: [1, 0.265], eye: 1.971, slope: 0.044 },
    { make: freight, initial: [1, 1], eye: 1.784, slope: 0.044 },
  ],
}
