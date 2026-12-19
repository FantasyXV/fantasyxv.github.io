import { bi } from '../../content/profile'
export const lines = ['taipei', 'harbor', 'mountain'] as const
export type Line = (typeof lines)[number]
export const routes = {
  taipei: {
    code: 'T',
    short: bi('Taipei', '臺北'),
    name: bi('Taipei Loop', '臺北小環線'),
    track: 'loop',
    examples: [0, 2, 0, 0, 1],
  },
  harbor: {
    code: 'H',
    short: bi('Harbor', '港灣'),
    name: bi('Harbor Line', '港灣線'),
    track: 'harbor',
    examples: [1, 0, 1, 0, 1],
  },
  mountain: {
    code: 'M',
    short: bi('Mountain', '山城'),
    name: bi('Mountain Line', '山城線'),
    track: 'mountain',
    examples: [2, 1, 1, 2, 1],
  },
}
export const pathFor = (line: Line) => (line === 'taipei' ? 'tram/' : 'tram/' + line + '/')
export const stillsFor = (line: Line) => '/images/rail/' + (line === 'taipei' ? '' : line + '/')
export const nextLine = (line: Line) => lines[(lines.indexOf(line) + 1) % lines.length]
export function isLine(key: unknown): key is Line {
  return lines.some((line) => line === key)
}
