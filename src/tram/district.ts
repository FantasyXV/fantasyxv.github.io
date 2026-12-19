import type { Group, Scene } from 'three'
import type { Workshop } from './workshop'
import type { Act } from './shop'

import type { Line } from './lines'
export type { Line } from './lines'

export interface District {
  line: Line
  // A model comes to rest when the train does. Use the wheel angle as a
  // common clock so scrubbing, still captures and the ride stay in sync.
  landscape: (kit: Workshop, scene: Scene) => void | ((angle: number) => void)
  stations: {
    make: (kit: Workshop, floor: Group) => Act
    initial: [choice: number, progress: number]
    playhead?: (seconds: number) => number
    eye: number
    slope: number
  }[]
}

export async function districtFor(line: Line): Promise<District> {
  switch (line) {
    case 'harbor':
      return (await import('./harbor/district')).harbor
    case 'mountain':
      return (await import('./mountain/district')).mountain
    case 'taipei':
      return (await import('./city')).city
  }
}
