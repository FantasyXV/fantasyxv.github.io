import type { Lang } from '../../content/profile'
import { icon, switchLang, studyLink } from '../html'
import { days, opening, residents, journal, storyControl } from './memory'
import { face, spriteSheet, walker } from './sprites'

export function willowTown(l: Lang) {
  const t = switchLang(l)
  const first = journal(l, opening, 0)
  const control = storyControl(l, opening)
  const pause = t('Pause the street', '暫停街景')
  return `<section id="demo" class="town-lab">
  <div class="town-head">
   <h2>${t('A favor in Willow Town', '柳樹鎮的一個小忙')}</h2>
   <p>${t('Lend a basket, then visit the neighbors twelve days later. Select a person to read their journal.', '借出一個籃子，十二天後再回來。點選街上的居民，讀讀他們的日記。')}</p>
  </div>
  <div class="willow">
  ${spriteSheet()}
  <div class="quay" hidden>
    <canvas width="480" height="270" aria-hidden="true"></canvas>
    <button class="town-motion" aria-label="${pause}" title="${pause}" hidden>${icon('pause')}</button>
    ${residents.map((p, i) => `<button class="villager" data-walk="${i}" aria-label="${t('Read ' + p.en + '’s journal', '閱讀' + p.zh + '的日記')}" aria-pressed="${i === 0}"><span class="figure">${walker(i)}</span></button>`).join('')}
  </div>
  <div class="daybook paper">
    <div class="day-tabs" role="group" aria-label="${t('Go to story day', '選擇日期')}" hidden>
      ${days.map((d, i) => `<button data-town-day="${d}" aria-pressed="${i === 0}">${t('Day ' + d, '第 ' + d + ' 天')}</button>`).join('')}
    </div>
    <div class="entries" role="group" aria-label="${t('Choose a journal', '切換居民日記')}" hidden>
      ${residents.map((n, i) => `<button data-person="${i}" aria-pressed="${i === 0}">${face(i)}${n[l]}</button>`).join('')}
    </div>
    <div class="leaf" aria-live="polite" aria-atomic="true">
      <div class="mono" data-folio>${first.name} · ${first.slot}</div>
      <blockquote>${first.words}</blockquote>
      <div class="footnote"><strong data-moment>${first.label}</strong><p data-choice>${first.note}</p></div>
    </div>
  </div>
  <div class="town-actions" hidden>
    <div class="fork" role="group" aria-labelledby="plan-question">
      <strong id="plan-question">${control.question}</strong>
      <button data-epilogue hidden>${icon('lantern')}${t('Float a lantern', '放天燈')}</button>
      <div class="options">
        ${control.options.map((v, i) => `<button data-branch="${i}" aria-pressed="${i === 0}">${v}</button>`).join('')}
      </div>
    </div>
    <button data-tomorrow><span>${control.next}</span>${icon('arrow')}</button>
  </div></div>
  <div class="demo-caption">
    <p class="lab-credit">${t('I scripted this story for the web. In Unity, the residents decide where to go and what to say.', '這段網頁故事有固定劇本。在 Unity 裡，居民會自己決定去哪裡、說什麼。')}</p>
    ${studyLink(l, t('Copy journal link', '複製日記連結'))}
  </div>
</section>`
}
