import { type Studio } from '../../content/studios'
import type { Lang } from '../../content/profile'
import { esc, icon, root, switchLang } from '../html'
import { station, next } from '../onward'
import { codeLinks } from '../code/links'

export type Chapter = {
  question: string
  intro?: string
  instrument: string
  method: string
  defaultOption?: number
}
export type Edition = (l: Lang) => Chapter

export function studyPage(l: Lang, project: Studio, chapter: Chapter) {
  const t = switchLang(l)
  const spot = station(project)
  const home = root(l)
  const { id, title, field, short, action, parameter, values } = project
  return `<article class="article study study-${id} ${spot.line}-study">
    <header class="study-cover">
     <a href="${home + spot.href}" class="study-window" aria-label="${t('Visit this stop on the ', '到站參觀 · ') + spot.route.name[l]}">
       <img src="${spot.view}" width="1296" height="944" fetchpriority="high" alt="">
       <span>${icon('tram')} ${spot.route.name[l]} ${icon('arrow')}</span>
     </a>
     <div class="wrap">
       <div class="study-intro">
        <div class="study-no"><a href="${home + spot.href}" aria-label="${spot.code + ' · ' + spot.route.name[l]}">${spot.code}</a><span data-topic-label>${esc(field[l])}</span></div>
        <h1>${esc(title[l])}</h1>
        <p>${esc(short[l])}</p>
        <div class="study-jump">
          <a class="btn primary" href="#demo">${esc(action[l])} ${icon('down')}</a>
          <a href="#making">${t('Project notes', '實作筆記')} ${icon('down')}</a>
        </div>
        ${codeLinks(l, project.slug)}
       </div>
     </div>
    </header>
    <section class="study-int" id="demo" aria-labelledby="study-q" data-study="${id}" data-key="${parameter}" data-values="${values.join(',')}" data-start="${chapter.defaultOption ?? 0}">
     <div class="wrap">
      <div class="study-q">
        <h2 id="study-q">${chapter.question}</h2>
        ${chapter.intro ? `<p>${chapter.intro}</p>` : ''}
      </div>
      <p data-boot role="status" hidden></p>
      <noscript><p>${t('Enable JavaScript to try the controls. The project notes are below.', '開啟 JavaScript 即可操作，實作筆記在下方。')}</p></noscript>
      <fieldset aria-labelledby="study-q" class="experiment" disabled>${chapter.instrument}</fieldset>
     </div>
    </section>
    <div id="making" class="paper study-notes"><div class="wrap">${chapter.method}</div></div>
    ${next(l, project.slug)}
  </article>`
}
