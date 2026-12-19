import { coverDrawing } from '../prints'
import { illustration, cue } from './posters'
import { work, type Project } from '../../content/projects'
import type { Lang } from '../../content/profile'
import { icon, root, switchLang, url } from '../html'

export function back(l: Lang) {
  return `<a class="back-projects" href="${root(l)}#projects">${icon('left')} ${switchLang(l)('All projects', '所有作品')}</a>`
}
export function cover(l: Lang, p: Project) {
  const t = switchLang(l)
  const actions = {
    tones: [t('Trace a tone', '試畫聲調'), t('From lab to Geneva', '從實驗室到日內瓦')],
    line: [t('Edit the line', '編輯產線'), t('Watch the shift', '觀看班次錄影')],
    memory: [t('Visit Willow Town', '走進柳樹鎮'), t('Inside the simulation', '模擬怎麼運作')],
    plan: [t('Draw a floor plan', '試排平面圖'), t('How I built it', '開發過程')],
  }
  const [go, read] = p.demo ? actions[p.demo] : ['', t('Read the story', '看設計過程')]
  const film = p.demo === 'line'
  return `<div class="cover cover-${p.demo ?? 'story'}">
  <div class="cover-art" style="view-transition-name:art-${p.slug}">${coverDrawing(p)}<img alt="" src="/images/${p.art}.webp" width="1774" height="887" fetchpriority="high">${illustration(p.demo)}</div>
  <div class="wrap cover-copy">
    ${back(l)}${cue(l, p.demo)}
    <header class="opening">
     <div class="front-title">
      ${
        p.demo === 'tones'
          ? `<a class="cover-medal" data-photo="medal" href="/images/geneva-gold.jpg" aria-haspopup="dialog">
       <span class="medal-crop"><img alt="" width="174" height="174" src="/images/medal-preview.jpg"></span>
       ${t('Geneva Gold Medal · 2026', '日內瓦發明展金牌 · 2026')} ${icon('expand')}</a>`
          : `<span class="field">${p.area[l]}</span>`
      }
      <h1>${p.title[l]}</h1>
     </div>
     <div class="premise">
      <p class="lead">${p.intro[l]}</p>
      <div class="opening-links">${go ? `<a class="btn primary jump" href="#demo">${go} ${icon('down')}</a>` : ''}
      <a href="${film ? '#film' : '#making'}" class="read-on">${film ? icon('play') : ''}${read}${film ? ' · 32 s' : icon('down')}</a></div>
     </div>
    </header>
    <div class="byline"><span>${p.role[l]}</span><span>${p.tools}</span></div>
  </div>
 </div>`
}
export function next(l: Lang, slug: string) {
  const t = switchLang(l)
  const p = work[(work.findIndex((p) => p.slug === slug) + 1) % work.length]
  return `<div class="wrap next-wrap">
  <a class="next" href="${url(l, p.slug)}">
   <span class="next-picture">${coverDrawing(p)}<img src="/images/${p.art}.webp" width="1774" height="887" loading="lazy" alt=""></span>
   <div><span class="field">${t('Next project', '下一個作品')}</span><h2>${p.title[l]}</h2></div>
   ${icon('arrow')}
  </a>
 </div>`
}
