import type { Lang } from '../../content/profile'
import type { Project } from '../../content/projects'
import { retention } from '../../content/projects/town'
import { icon, switchLang } from '../html'
import { postcard } from '../town/postcard'
import { opening } from '../town/memory'

export function townEssay(l: Lang, p: Project) {
  const t = switchLang(l)
  const [choice, memory, test] = p.story
  return `<section class="spread mailroom">
  <div class="reading">
    <h2>${choice.heading[l]}</h2><p>${choice.text[l]}</p>
    <h3>${memory.heading[l]}</h3><p>${memory.text[l]}</p>
    <div class="mail-switch" hidden role="group" aria-label="${t('Who could look up the line in this example?', '誰能在檔案裡找到這句話？')}">
     <button aria-pressed="true">${t('Personal journals', '個人日記')}</button>
     <button aria-pressed="false">${t('Try a shared log', '改用共用紀錄')}</button>
    </div>
  </div>
  <figure class="mail" aria-live="polite" aria-atomic="true">${postcard(l, opening.borrower)}</figure>
 </section>
 <section class="spread diary-test">
  <div class="reading">
   <h2>${test.heading[l]}</h2><p>${test.text[l]}</p>
   <div class="text-links"><a href="#demo">${t('Try another story', '試試另一段故事')} ${icon('up')}</a></div>
  </div>
  <figure>
    <dl class="logbook">${retention.map((entry) => `<div><dt>${entry.label[l]}</dt><dd>${entry.count[l]}</dd></div>`).join('')}</dl>
    <figcaption>${t('One local run with a test dialogue service. I was checking that records survived, so repeated lines still counted as separate deliveries.', '本機對話服務的一次測試。這次只檢查紀錄有沒有保留下來，即使句子重複，每次送達也分別計算。')}</figcaption>
  </figure>
 </section>`
}
