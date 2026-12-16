import { medal, photo } from './extras'
import { profile, type Lang } from '../content/profile'
import { projects, work, type Project } from '../content/projects'
import { references } from '../content/recognition'
import { publications, research } from '../content/research'
import { comparison } from '../content/demos'
import { icon, outside, pdf, root, switchLang, url } from './html'
import { credentials, arm } from './home'
import { timeline } from './demos'
import { testBench } from './reach/markup'
import { decoder } from './voice/decoder'
import { voiceLab } from './voice/markup'
import { willowTown } from './town/markup'
import { planEditor } from './plan/markup'
import { lineEditor } from './line/markup'

function back(l: Lang) {
  return `<a class="back-projects" href="${root(l)}#projects">${icon('left')} ${switchLang(l)('All projects', '所有作品')}</a>`
}
function next(l: Lang, slug: string) {
  const p = work[(work.findIndex((p) => p.slug === slug) + 1) % work.length]
  return `<a class="next" href="${url(l, p.slug)}"><span class="mono">${switchLang(l)('Next project', '下一個作品')}</span>
   <h2>${p.title[l]} ${icon('arrow')}</h2></a>`
}
function evidence(l: Lang, project: Project) {
  const t = switchLang(l)
  if (project.demo === 'tones')
    return `<div class="story">
 <figure class="report-image">${photo('tone-study.jpg', t('Mel spectrograms for wǒ ài tái wān showing different pitch contours.', '我、愛、臺、灣四字的梅爾頻譜與聲調走向。'), 'tone-photo', l)}
 <figcaption>${t('Our team’s tone study for 我愛臺灣, “I love Taiwan.”', '專題報告中的「我愛臺灣」聲調分析。')}</figcaption></figure>
 <div class="scores"><table><caption>${t('Read-aloud scores by group', '各組朗讀辨識分數')}</caption>
 <thead><tr><th>${t('Group', '組別')}</th><th>${t('Ours', '本系統')}</th><th>${t('Google Translate', 'Google 翻譯')}</th><th>DeepL</th></tr></thead>
 <tbody>${comparison.map((r) => `<tr><th scope="row">${r.region[l]}</th>${r.values.map((v) => `<td>${v.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p>${t('Higher scores mean closer matches. These are the groups reported in our 2025 project study. The table does not specify the recording count for each group.', '分數越高，表示辨識結果越接近原句。分組和數值取自 2025 年專題報告，表中未列各組錄音筆數。')}</p>
 <div class="text-links">${outside(references.report, t('Project report (PDF)', '專題報告（PDF）'))}${outside(references.patent, t('Patent I928950', '專利 I928950'))}</div></div>
 </div>
 <div class="story proof">${medal(l)}<div><h2>${t('Taking it to Geneva', '帶著作品到日內瓦')}</h2>
 <div><p>${t('I presented the system in English to international judges. Our team received a gold medal and the Award for Outstanding Innovation. New Taipei City later recognized me individually for the team’s gold medal.', '我在日內瓦以英文向國際評審介紹系統，團隊獲得金牌與香港特別獎。回臺後，我也因這面金牌獲新北市政府頒發個人獎狀。')}</p>
 <div class="text-links"><a href="${root(l)}#recognition">${t('Exhibition photos and honors', '展覽照片與獲獎紀錄')} ${icon('arrow')}</a></div></div></div></div>`
  if (project.demo === 'line')
    return `<figure class="recording"><video controls playsinline poster="/images/shift.jpg" preload="metadata" width="1440" height="900" aria-label="${t('Digital Twin Factory shift recording', '數位分身工廠班次操作影片')}" src="/media/shift.mp4">
   <track kind="captions" src="/media/shift-en.vtt" srclang="en" label="English" ${t('default', '')}>
   <track kind="captions" src="/media/shift-zh.vtt" srclang="zh-Hant" label="繁體中文" ${t('', 'default')}>
   </video><figcaption>${t('Screen recording of Digital Twin Factory · Fictional order book · Silent, with captions', '數位分身工廠實機錄影 · 模擬工單 · 無聲，附雙語字幕')}</figcaption></figure>`
  return ''
}
export function article(l: Lang, p: Project) {
  const t = switchLang(l)
  return `<article class="article wrap">
 ${back(l)}<div class="case-intro"><header class="paper-head"><span class="mono">${p.area[l]}</span><h1>${p.title[l]}</h1>
 <p class="lead">${p.intro[l]}</p><div class="byline"><span>${p.role[l]}</span><span>${p.tools}</span>${p.demo ? `<a class="jump" href="#demo">${t('Try the demo', '互動示範')} ${icon('down')}</a>` : ''}</div></header>
 <div class="banner" style="view-transition-name:art-${p.slug}"><img src="/images/${p.art}.webp" alt="" width="1774" height="887" fetchpriority="high"></div></div>
 ${p.demo === 'line' ? lineEditor(l) : p.demo === 'tones' ? voiceLab(l) : p.demo === 'plan' ? planEditor(l) : p.demo === 'memory' ? willowTown(l) : ''}
 ${p.story
   .map(
     (s, i) => `${i === 1 && p.demo === 'line' ? timeline(l) : ''}
 <section class="story"><h2>${s.heading[l]}</h2><p>${s.text[l]}</p></section>${i === 1 && p.demo === 'tones' ? decoder(l) : ''}`,
   )
   .join('')}
 ${evidence(l, p)}${next(l, p.slug)}</article>`
}
export function researchPage(l: Lang) {
  const t = switchLang(l)
  return `<article class="wrap article">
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
 ${next(l, 'research')}</article>`
}
