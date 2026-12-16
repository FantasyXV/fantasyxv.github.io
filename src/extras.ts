import type { Lang } from '../content/profile'
import { icon, switchLang, esc } from './html'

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
