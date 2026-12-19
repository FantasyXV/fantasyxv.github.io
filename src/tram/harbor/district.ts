import { studio } from './cinema'
import { hikari } from './post'
import { fieldnotes } from './press'
import { ledger } from './ledger'
import { instructions } from './lamp'
import { port } from './port'
import type { District } from '../district'
export const harbor: District = {
  line: 'harbor',
  landscape: port,
  stations: [
    { make: instructions, initial: [0, 0], eye: 1.95, slope: 0 },
    { make: ledger, initial: [0, 0], eye: 1.955, slope: 0.011 },
    { make: fieldnotes, initial: [2, 1], eye: 1.831, slope: 0.019 },
    { make: hikari, initial: [1, 0], eye: 1.881, slope: 0.021 },
    { make: studio, initial: [0, 0.91], eye: 1.705, slope: 0.075 },
  ],
}
