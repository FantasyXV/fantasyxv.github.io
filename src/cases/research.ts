import { education, profile, type Lang } from '../../content/profile'
import { publications, research } from '../../content/research'
import { icon, outside, pdf, switchLang, url } from '../html'
import { zone } from '../reach/geometry'
import { ruleSketch, rotations, result, sweep } from '../reach/sweep'
import { testBench } from '../reach/markup'
import { next } from '../onward'
import { back } from './cover'

function arm(l: Lang) {
  const t = switchLang(l)
  const reset = t('Reset the arm and view', '重設手臂與視角')
  return `<figure class="machine" aria-label="${t('Interactive robot arm', '機械手臂互動模型')}">
    <div class="viewport" data-arm style="view-transition-name:art-research">
      <img src="/images/arm.webp" alt="${t('A white robotic arm reaching for an orange cube on a calibrated workbench.', '白色機械手臂在格線工作臺上，準備抓取橘色積木。')}" width="1440" height="1160" fetchpriority="high">
      <canvas hidden aria-hidden="true"></canvas>
    </div>
    <figcaption class="robot-transport" hidden>
      <div class="travel">
       <label for="pose">${t('Motion', '動作')}</label>
       <input id="pose" type="range" value="0" min="0" max="100" step="1" aria-label="${t('Scrub through arm movement', '逐步觀看手臂動作')}">
       <span data-stage>${t('Ready', '待命')}</span>
      </div>
      <div class="machine-controls">
       <button class="run" data-play>${icon('play')}<span>${t('Pick & place', '抓取並放置')}</span></button>
       <button class="orbit" data-rotate title="${t('Rotate view', '旋轉視角')}">${icon('orbit')}<span>${t('Rotate', '旋轉')}</span></button>
       <button class="reset" data-reset aria-label="${reset}" title="${reset}">${icon('reset')}</button>
      </div>
      <span class="sr" role="status" data-phase></span>
    </figcaption>
  </figure>`
}

function opening(l: Lang) {
  const t = switchLang(l)
  return `<div class="laboratory"><div class="wrap research-cover">
   ${back(l)}
   <div class="research-hero">
    <header class="question">
     <span class="field">${t('Ongoing research at NTUST', '臺科大 · 研究進行中')}</span>
     <h1>${research.question[l]}</h1>
     <p class="lead">${research.overview[l]}</p>
     <div class="opening-links">
      <a class="btn primary jump" href="#demo">${t('Try a placement', '試放積木')} ${icon('down')}</a>
      <a class="read-on" href="#outputs">${t('Research outputs', '研究成果')} ${icon('down')}</a>
     </div>
    </header>
    ${arm(l)}
   </div>
   <div class="author">
    <span>${profile.name[l]} · ${profile.degree[l]}</span>
    <div class="text-links"><a href="mailto:${profile.academic}">${icon('mail')} ${profile.academic}</a><a href="${pdf(l)}" download>${t('Download CV', '下載履歷')} ${icon('download')}</a></div>
   </div>
 </div></div>`
}

function geometryNote(l: Lang) {
  const t = switchLang(l)
  const initial = sweep(0)
  const trace =
    rotations()
      .map(({ angle, extra }, i) => (i === 0 ? 'M0 ' + extra : 'H' + (angle + 44.5) + 'V' + extra))
      .join('') + 'H90'
  return `<figure class="stop-sketch">
   <svg viewBox="0 0 200 104" aria-hidden="true">
    <defs>
     <pattern id="pencil-mark" patternUnits="userSpaceOnUse" width="2" height="2"><path d="M-1 1L1-1M0 2L2 0M1 3L3 1"/></pattern>
     <clipPath id="outer-half"><rect x="0" y="-24" width="24" height="48"/></clipPath>
     <g id="pad">
      <rect class="goal" x="-${zone}" y="-${zone}" width="${2 * zone}" height="${2 * zone}"/>
      <path d="M-38 0H54M0-38V38" class="datum"/>
      <path d="M-28-21v-7h7M21-28h7v7M28 21v7h-7M-21 28h-7v-7" class="stops"/>
     </g>
    </defs>
    <g data-pair>${ruleSketch(initial)}</g>
   </svg>
   <div><span>${t('Center inside', '以中心判斷')}</span><span>${t('All corners inside', '以四角判斷')}</span></div>
   <section class="sweep-control" hidden aria-label="${t('Stop position by angle', '角度與停止位置')}">
     <div><label for="turn-both">${t('Turn both blocks', '同時旋轉兩塊積木')} <output for="turn-both">0°</output></label>
     <a href="/documents/stop-positions.csv" download>${t('Geometry CSV', '幾何數據 CSV')} ${icon('download')}</a></div>
     <div class="stop-plot">
       <span aria-hidden="true">28 mm</span><span aria-hidden="true">8 mm</span>
       <div class="plot-lines">
        <svg viewBox="0 0 90 20" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="${trace}V0H0Z"/><path d="${trace}"/><path class="fixed" d="M0 0H90"/></svg>
        <i aria-hidden="true"></i>
        <input type="range" min="-45" max="45" value="0" id="turn-both">
       </div>
       <div class="plot-ticks" aria-hidden="true"><span>−45°</span><span>0°</span><span>+45°</span></div>
     </div>
   </section>
   <figcaption><span data-travel>${result(l, initial)}</span> ${t('The block moves left in 1 mm steps.', '積木每次向左移動 1 mm。')}</figcaption>
 </figure>`
}

function outputs(l: Lang) {
  const t = switchLang(l)
  return `<section class="bibliography" id="outputs">
    <div class="article-title"><h2>${t('Research outputs', '研究成果')}</h2>
      <a href="${url(l, 'chinese-pronunciation-master')}">${t('Explore the speech project', '走進中文語音大師')} ${icon('arrow')}</a>
    </div>
    ${publications
      .map(
        (p) => `<div class="publication">
     <div class="date-column"><span>${p.year}</span>${p.type[l]}</div>
     <div><h3 class="book">${outside(p.url, p.title[l])}</h3><p>${p.authors[l]} · ${p.venue[l]}</p></div>
     <div class="references">
      ${p.pdf ? outside(p.pdf, 'PDF') : ''}${p.code ? outside(p.code, t('Code', '程式碼')) : ''}${p.supplement ? outside(p.supplement, t('Supplement', '補充資料')) : ''}
      ${p.bibtex ? (p.bibtex.startsWith('/') ? `<a href="${p.bibtex}" download aria-label="${t('Download BibTeX', '下載 BibTeX')} · ${p.title[l]}">BibTeX ${icon('download')}</a>` : outside(p.bibtex, 'BibTeX')) : ''}
     </div></div>`,
      )
      .join('')}
 </section>`
}

function schools(l: Lang) {
  const t = switchLang(l)
  return `<section id="education" class="learning">
  <div class="article-title"><h2>${t('Education', '學歷')}</h2><a href="${pdf(l)}" download>${t('Download CV', '下載履歷')} ${icon('download')}</a></div>
  <div class="schools">${education
    .map(
      (e) => `<div class="education-record">
     <span>${e.years[l]}</span>
     <h3 class="book">${e.school[l]}</h3><p>${e.degree[l]}</p>
     <p>${e.detail[l]}</p>
  </div>`,
    )
    .join('')}</div>
 </section>`
}

export function researchPage(l: Lang) {
  const t = switchLang(l)
  return `<article class="article research">${opening(l)}
   <div class="wrap">${testBench(l)}</div>
   <div class="paper"><div class="wrap">
    <section class="spread stop-note" id="method">
     <div class="reading"><h2>${t('The next move', '下一個動作')}</h2>
      <p>${research.focus[l]}</p><p>${research.approach[l]}</p><p>${research.methods[l]}</p>
     </div>
     ${geometryNote(l)}
    </section>
    ${outputs(l)}
    ${schools(l)}
   </div></div>
   ${next(l, 'research')}
  </article>`
}
