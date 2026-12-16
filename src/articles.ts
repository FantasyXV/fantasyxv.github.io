import { layoutEssay } from './cases/layout'
import { speechEssay } from './cases/speech'
import { profile, type Lang } from '../content/profile'
import { type Project } from '../content/projects'
import { publications, research } from '../content/research'
import { icon, outside, pdf, switchLang } from './html'
import { credentials, arm } from './home'
import { factoryEssay } from './cases/factory'
import { testBench } from './reach/markup'
import { voiceLab } from './voice/markup'
import { willowTown } from './town/markup'
import { planEditor } from './plan/markup'
import { lineEditor } from './line/markup'

import { back, next, cover } from './cases/cover'

export function article(l: Lang, p: Project) {
  const demo = { line: lineEditor, tones: voiceLab, plan: planEditor, memory: willowTown }[p.demo]
  const story =
    p.demo === 'tones'
      ? speechEssay
      : p.demo === 'line'
        ? factoryEssay
        : p.demo === 'plan'
          ? layoutEssay
          : undefined
  const body = story
    ? story(l, p)
    : p.story
        .map((s) => `<section class="story"><h2>${s.heading[l]}</h2><p>${s.text[l]}</p></section>`)
        .join('')
  return `<article class="article">${cover(l, p)}
  <div class="wrap">${demo(l)}</div>
  <div id="making" class="${story ? 'paper' : ''}"><div class="wrap">${body}</div></div>
  ${next(l, p.slug)}</article>`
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
