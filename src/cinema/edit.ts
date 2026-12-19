import { switchLang } from '../html'
import type { Lang } from '../../content/profile'

// Edit points are stored as integer tenths of a second. At 30 fps every
// point lands exactly on a frame, even after reordering the three shots.
export const end = 42,
  minimum = 7
export type Shot = { id: number; close: boolean; start: number; end: number }
export const keys = ['rail', 'ferry', 'lanterns']
export const fps = 30
export function source(l: Lang) {
  const t = switchLang(l)
  return [
    [t('Tram', '電車'), t('The tram crosses the bridge below Taipei 101.', '電車經過橋面，遠方是臺北 101。')],
    [t('Ferry', '渡輪'), t('A ferry passes a lighthouse in the evening sun.', '夕陽下，渡輪駛過燈塔。')],
    [t('Lanterns', '天燈'), t('Paper lanterns rise over the tiled roofs.', '一盞盞天燈越過屋頂升起。')],
  ]
}
export function opening(i: number): Shot[] {
  return [i, ...[0, 1, 2].filter((j) => j !== i)].map((id) => ({ id, close: false, start: 0, end }))
}
export const runtime = (shots: Shot[]) => shots.reduce((sum, x) => sum + x.end - x.start, 0)
export const seconds = (ticks: number) => (ticks / 10).toFixed(1) + ' s'
export function frameAt(shots: Shot[], tick: number) {
  let at = Math.max(0, Math.min(tick, runtime(shots)))
  for (const [i, shot] of shots.entries()) {
    const duration = shot.end - shot.start
    if (at < duration || i === shots.length - 1) return { i, shot, u: (at + shot.start) / end }
    at -= duration
  }
  throw Error('Empty cut')
}
export function cutLink(shots: Shot[], music: boolean) {
  const two = (i: number) => String(i).padStart(2, '0')
  return (
    '?first=' +
    keys[shots[0].id] +
    '&cut=' +
    shots.map((s) => s.id + (s.close ? 'b' : 'a') + two(s.start) + two(s.end)).join('.') +
    (music ? '' : '&mute=1')
  )
}
export function restoreCut(data: string, first: number): Shot[] | null {
  const shots: Shot[] = []
  for (const item of data.split('.')) {
    if (!/^[012][ab][0-9]{4}$/.test(item)) return null
    const id = Number(item[0]),
      start = Number(item.slice(2, 4)),
      stop = Number(item.slice(-2))
    if (stop - start < minimum || stop > end || shots.some((s) => s.id === id)) return null
    shots.push({ id, close: item[1] === 'b', start, end: stop })
  }
  return shots.length === 3 && shots[0].id === first ? shots : null
}
export function receipt(l: Lang, shots: Shot[]) {
  const names = source(l)
  return shots
    .map(
      (s, i) =>
        `<tr><td>0${i + 1}</td><th scope="row">${names[s.id][0]} · ${s.close ? 'B' : 'A'}</th><td>${seconds(s.start)}</td><td>${seconds(s.end)}</td><td>${(s.end - s.start) * 3}</td></tr>`,
    )
    .join('')
}
