import { playhead } from './broadcast'
import type { District } from './district'
import { taipei } from './taipei'
import { booth } from './radio'
import { mill } from './mill'
import { robot } from './arm'
import { plan } from './layout'
import { neighbors } from './bakery'

export const city: District = {
  line: 'taipei',
  landscape(kit, scene) {
    kit.build(scene, taipei, true)
  },
  stations: [
    { make: booth, playhead, initial: [0, 1], eye: 1.863, slope: 0.015 },
    { make: mill, initial: [3, 8.2 / 29], eye: 1.935, slope: 0.018 },
    { make: robot, initial: [0, 0.505], eye: 2.161, slope: -0.155 },
    { make: plan, initial: [0, 0.63], eye: 2.837, slope: -0.324 },
    { make: neighbors, initial: [0, 0.072], eye: 1.564, slope: 0.051 },
  ],
}
