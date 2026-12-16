import { speechEssay } from './cases/speech'
import { profile, type Lang } from '../content/profile'
import { type Project } from '../content/projects'
import { publications, research } from '../content/research'
import { icon, outside, pdf, switchLang } from './html'
import { credentials, arm } from './home'
import { timeline } from './demos'
import { testBench } from './reach/markup'
import { voiceLab } from './voice/markup'
import { willowTown } from './town/markup'
import { planEditor } from './plan/markup'
import { lineEditor } from './line/markup'

import { back, next, cover } from './cases/cover'
function evidence(l: Lang, project: Project) {
  const t = switchLang(l)
  if (project.demo === 'line')
    return `<figure class="recording" id="film"><video controls playsinline poster="/images/shift.jpg" preload="metadata" width="1440" height="900" aria-label="${t('Digital Twin Factory shift recording', '數位分身工廠班次操作影片')}" src="/media/shift.mp4">
   <track kind="captions" src="/media/shift-en.vtt" srclang="en" label="English" ${t('default', '')}>
   <track kind="captions" src="/media/shift-zh.vtt" srclang="zh-Hant" label="繁體中文" ${t('', 'default')}>
   </video><figcaption>${t('Screen recording of Digital Twin Factory · Fictional order book · Silent, with captions', '數位分身工廠實機錄影 · 模擬工單 · 無聲，附雙語字幕')}</figcaption></figure>`
  return ''
}
export function article(l: Lang, p: Project) {
  return `<article class="article">${cover(l, p)}<div class="wrap">
 ${p.demo === 'line' ? lineEditor(l) : p.demo === 'tones' ? voiceLab(l) : p.demo === 'plan' ? planEditor(l) : p.demo === 'memory' ? willowTown(l) : ''}
 </div><div id="making" class="${p.demo === 'tones' ? 'paper' : ''}"><div class="wrap">${
   p.demo === 'tones'
     ? speechEssay(l, p)
     : p.story
         .map(
           (s, i) => `${i === 1 && p.demo === 'line' ? timeline(l) : ''}
 <section class="story"><h2>${s.heading[l]}</h2><p>${s.text[l]}</p></section>`,
         )
         .join('')
 }
 ${evidence(l, p)}</div></div>${next(l, p.slug)}</article>`
}
export function researchPage(l: Lang) {
  const t = switchLang(l)
  return `<article class="article"><div class="wrap">
 ${back(l)}<div class="research-hero"><header class="paper-head"><span class="mono">${profile.name[l]} · ${profile.universityShort[l]}</span>
 <h1>${research.title[l]}</h1><p class="lead">${research.overview[l]}</p>
 <div class="text-links"><a href="mailto:${profile.academic}">${icon('mail')} ${profile.academic}</a>
 <a href="${pdf(l)}" download>${t('Download CV', '下載履歷')} ${icon('download')}</a></div></header>${arm(l)}</div>
 <section class="story"><div><span class="mono">${t('Ongoing · Simulation', '進行中 · 模擬環境')}</span><h2>${research.question[l]}</h2></div><p>${research.focus[l]}</p></section>
 ${testBench(l)}
 <section class="story"><h2>${t('The experiment', '實驗設計')}</h2><div><p>${research.approach[l]}</p><p>${research.methods[l]}</p></div></section>
 <section class="story"><h2>${t('Research outputs', '研究成果')}</h2><div>
 ${publications
   .map(
     (
       p,
     ) => `<div class="publication"><span class="mono">${p.year} · ${p.type[l]}</span><h3>${outside(p.url, p.title[l])}</h3>
  <p>${p.authors[l]} · ${p.venue[l]}</p>
  <div class="text-links">${p.pdf ? outside(p.pdf, 'PDF') : ''}${p.code ? outside(p.code, t('Code', '程式碼')) : ''}${p.supplement ? outside(p.supplement, t('Supplement', '補充資料')) : ''}${p.bibtex ? outside(p.bibtex, 'BibTeX') : ''}</div></div>`,
   )
   .join('')}
 </div></section>
 <section class="story"><h2>${t('Education', '學歷')}</h2><div>${credentials(l)}</div></section>
 </div>${next(l, 'research')}</article>`
}
