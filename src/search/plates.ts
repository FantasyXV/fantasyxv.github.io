import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { byRank } from '../../content/ranks'
import { experiment, distance, maps, type MapChange, type Point, type Rule } from './moves'

export const rules: Rule[] = ['original', 'relative']
export const seeds = [513, 345, 746, 1229, 2026, 5, 6781]
export function align(map: MapChange, rule: Rule, seed: number) {
  const base = experiment(rule, maps[0], seed)
  const frames = experiment(rule, map, seed)
  // Undo the coordinate change only when comparing and plotting the paths.
  const { goal, scale } = map
  const local = frames.map((x) =>
    x.points.map(([a, b]) => [(a - goal[0]) / scale, (b - goal[1]) / scale] as Point),
  )
  const fits = frames.map((_, i) => local[i].filter((p, k) => distance(base[i].points[k], p) < 1e-6).length)
  return { base, frames, local, fits }
}
export type Run = ReturnType<typeof align>
const unit = 51
function point(p: Point) {
  return [+(p[0] * unit).toFixed(2), +(-p[1] * unit).toFixed(2)]
}
export function trail(run: Run, k: number) {
  return run.local[0]
    .map(
      (_, i) =>
        'M' +
        run.local
          .slice(0, k + 1)
          .map((row) => point(row[i]).join(' '))
          .join('L'),
    )
    .join('')
}
export function position(p: Point) {
  const [x, y] = point(p)
  return `translate(${x}px,${y}px)`
}
export function plot(l: Lang, rule: Rule, map: MapChange, k: number) {
  const t = switchLang(l)
  const run = align(map, rule, seeds[0])
  return `<div class="rule-map" data-map="${rule}">
   <h3>${rule === 'original' ? t('Original', '原始規則') : 'Relative DPASA'}</h3>
   <svg viewBox="-167 -167 334 334" aria-hidden="true">
     <defs>
       <radialGradient id="summit-${rule}">
        <stop offset="0" stop-color="var(--near)"/><stop offset=".56" stop-color="var(--far)"/><stop offset="1" stop-color="var(--well)"/>
       </radialGradient>
     </defs>
     <rect x="-167" y="-167" width="334" height="334" fill="url(#summit-${rule})"/>
     <g stroke="var(--cad-chalk)" stroke-opacity=".16" fill="none" stroke-width=".9">
       ${Array.from({ length: 11 }, (_, i) => `<circle r="${(i + 1) * 20.4}"/>`).join('')}
       <path d="M-165 0H165M0-165V165"/>
       ${Array.from({ length: 11 }, (_, i) => `<path d="M-4 ${(i - 5) * 25.5}h8M${(i - 5) * 25.5} -4v8"/>`).join('')}
     </g>
     <path d="M-140-119v-21h21M140-119v-21h-21M-140 119v21h21M140 119v21h-21" fill="none" stroke="var(--slate-line)" stroke-width="1.5"/>
     <path data-trace d="${trail(run, k)}" fill="none" stroke="var(--mark)" stroke-width="1.65" opacity=".56"/>
     ${run.base[k].points.map((p) => `<circle data-baseline style="transform:${position(p)}" r="9" fill="none" stroke="var(--lit)" stroke-width="1.7"/>`).join('')}
     ${run.local[k].map((p) => `<circle data-searcher style="transform:${position(p)}" r="5.6" fill="var(--mark)" stroke="var(--well)" stroke-width="1.35"/>`).join('')}
     <path d="M0 0V-27L19-20L0-13" fill="var(--lamp)" stroke="var(--midnight)" stroke-width="4" paint-order="stroke"/>
     <path d="M0 0V-27" stroke="var(--lit)" stroke-width="1.7"/>
   </svg>
   <div class="rule-results">
    <p>${t('Matches', '位置吻合')}<strong data-equal>${run.fits[k]} / 12</strong></p>
    <p>${t('Best distance', '最近距離')}<strong data-closest>${run.frames[k].best.loss.toFixed(5)}</strong></p>
   </div>
 </div>`
}

export function rankList(l: Lang, d: number, f: number) {
  const t = switchLang(l)
  return byRank(d, f)
    .map(({ name, value, index }) => {
      const label =
        index === 1
          ? 'Relative DPASA'
          : index === 5
            ? t('Our first design', '我們的初版')
            : index === 6
              ? t('DPASA · paper', 'DPASA · 論文設定')
              : name
      return `<li data-competitor="${index}"><span>${label}</span><i aria-hidden="true" style="--rank:${((value - 1) * 100) / 7}%"></i><b>${value.toFixed(2)}</b></li>`
    })
    .join('')
}
