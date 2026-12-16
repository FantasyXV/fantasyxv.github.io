import { photos, type Photo } from '../content/photos'
import type { Lang } from '../content/profile'
import { icon, switchLang, esc } from './html'

export function photo(id: Photo, kind: string, l: Lang) {
  const t = switchLang(l)
  const { file, width, height } = photos[id]
  const alt = photos[id].alt[l]
  return `<div class="photo ${kind}"><img width="${width}" height="${height}" loading="lazy" src="/images/${file}" alt="${esc(alt)}">
 <a href="/images/${file}" class="expand" data-photo="${id}" aria-haspopup="dialog" aria-label="${t('Enlarge photo', '放大圖片')} · ${esc(alt)}" title="${t('Enlarge', '放大')}"><span>${icon('expand')}</span></a></div>`
}
export function medal(l: Lang) {
  const t = switchLang(l)
  return `<figure class="gold-photo">${photo('medal', 'gold', l)}
    <figcaption>${t('Geneva gold medal', '日內瓦發明展金牌')}</figcaption></figure>`
}
