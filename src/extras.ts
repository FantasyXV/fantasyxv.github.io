import type { Lang } from '../content/profile'
import { trips } from '../content/route-map'
import { icon, switchLang, esc } from './html'

export function routeMap(l: Lang) {
  const t = switchLang(l)
  return `<div class="route-map" hidden>
    <svg viewBox="-5 -1 105 92" role="img" aria-label="${t('Ten routes from the same depot. The selected vehicle is highlighted.', '十條路線從同一個配送中心出發。選取的車輛路線會加亮。')}">
    <defs><pattern id="route-grid" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse"><circle r=".2" cx="1" cy="1" fill="var(--edge)"/></pattern></defs>
    <rect x="-5" y="-1" width="105" height="92" fill="url(#route-grid)"/>
    ${trips
      .map(
        (trip) =>
          `<g data-route><polyline points="${trip.points}" fill="none" stroke="currentColor" stroke-width=".48"/>${trip.points
            .split(' ')
            .slice(1, -1)
            .map((pair) => {
              const [x, y] = pair.split(',')
              return `<circle cx="${x}" cy="${y}" r=".88" fill="currentColor"/>`
            })
            .join('')}</g>`,
      )
      .join('')}
    <rect x="38.5" y="38.5" width="3" height="3" fill="var(--ink)"/>
    </svg>
    <div><div class="choose-route"><button data-step="-1" aria-label="${t('Previous vehicle', '上一輛車')}">${icon('left')}</button>
     <strong></strong><button data-step="1" aria-label="${t('Next vehicle', '下一輛車')}">${icon('arrow')}</button></div>
     <dl aria-live="polite">${[t('Stops', '停靠點'), t('Load', '載重'), t('Distance', '距離')].map((s) => `<div><dt>${s}</dt><dd></dd></div>`).join('')}</dl>
    </div>
  </div>`
}
const sizes: Record<string, [number, number]> = {
  'geneva-gold.jpg': [1279, 1706],
  'geneva.jpg': [872, 655],
  'pi-guardian.jpg': [515, 341],
  'tone-study.jpg': [556, 263],
}
export function photo(file: string, alt: string, kind: string, l: Lang) {
  const t = switchLang(l)
  const [width, height] = sizes[file]
  return `<div class="photo ${kind}"><img width="${width}" height="${height}" loading="lazy" src="/images/${file}" alt="${esc(alt)}">
 <a href="/images/${file}" class="expand" data-photo aria-label="${t('Enlarge photo', '放大圖片')} · ${esc(alt)}" title="${t('Enlarge', '放大')}"><span>${icon('expand')}</span></a></div>`
}
export function medal(l: Lang) {
  const t = switchLang(l)
  return `<figure class="gold-photo">${photo('geneva-gold.jpg', t('Our Geneva gold medal beside the diploma for the Mandarin pronunciation system.', '中文發音矯正系統的日內瓦發明展金牌與獎狀。'), 'gold', l)}
    <figcaption>${t('Geneva gold medal', '日內瓦發明展金牌')}</figcaption></figure>`
}
