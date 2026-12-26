import type { Edition } from '../studies/page'
import { icon, studyLink, switchLang } from '../html'
import { dispatch, finding, quoted, rewrite } from './edition'
import { frontispiece } from './ferry'

export const fieldnotes: Edition = (l) => {
  const t = switchLang(l),
    { claims } = dispatch(l)
  const start = finding(l, 1, true)
  return {
    question: t('Hold the front page', '這則新聞能刊嗎？'),
    defaultOption: 1,
    intro: t(
      'A fictional harbor office just issued a correction. Pick a claim from the morning paper and check the two notices.',
      '虛構的港務站在中午發布更正。選一則早報上的說法，查查兩份公告怎麼寫。',
    ),
    instrument: `<div class="broadsheet">
    <section class="newsprint" aria-label="${t('Morning paper', '早報')}">
      <div class="news-slug"><span>${t('Vol. 03', '第三期')}</span><b aria-hidden="true">✦</b>${t('Morning edition', '晨間版')}</div>
      <div class="news-mast">${t('The Harbor Post', '海港日報')}</div>
      ${frontispiece()}
      <h3>${t('Last ferry tonight', '今晚的末班渡輪')}</h3>
      <div class="news-headline" role="group" aria-label="${t('Claims in the article', '報導中的說法')}">${claims.map((c, i) => `<button data-claim="${i}" aria-pressed="${i === 1}">${c}</button>`).join('')}</div>
    </section>
    <section class="wire" aria-labelledby="wire-title">
     <h3 id="wire-title">${t('Harbor office', '港務站公告')}</h3>
     <div class="bulletin-time" role="group" aria-label="${t('Source edition', '公告時間')}"><button data-wire="0" aria-pressed="false">08:00 <span>${t('Timetable', '時刻表')}</span></button><button data-wire="1" aria-pressed="true">12:00 <span>${t('Correction', '更正公告')}</span></button></div>
     <blockquote data-quote>${quoted(l, 1, true)}</blockquote>
     <div class="wire-desk" aria-live="polite" aria-atomic="true">
       <div><span data-proof="1">${start.label}</span><b data-subject>${claims[1]}</b></div>
       <p data-why>${start.reason}</p>
     </div>
     <div class="wire-actions">
      <button data-redline aria-expanded="false" aria-controls="revised-news">${icon('edit')} <span>${t('Read the revision', '看修訂後的稿件')}</span> ${icon('down')}</button>
      ${studyLink(l, t('Copy link', '複製連結'))}
     </div>
     <div class="wire-copy" id="revised-news" hidden>
       <b data-issue>12:00</b><p data-rewrite>${rewrite(l, true)}</p>
     </div>
    </section>
   </div>`,
    method: `<section class="spread">
     <div class="reading">
      <h2>${t('One story, three checks', '一則報導，三個問題')}</h2>
      <p>${t('I wanted to open a morning briefing and see exactly where each line came from. I built a dashboard around n8n that follows a live crawl, shows what a source changed and reopens the saved evidence for a run.', '我希望讀早報時，隨時能查到每句話的出處。我為 n8n 做了操作介面，可以看爬蟲的即時進度、比較來源的改動，也能重開某次執行所保存的證據。')}</p>
      <p>${t('I limited follow-up research to three claims from the lead story. A second search needs a specific gap. Here it would be the price of bringing a bike.', '我讓系統從頭條最多挑出三個具體說法查證。只有遇到明確的證據缺口，才會再查一輪。例如這則渡輪消息，缺的就是自行車票價。')}</p>
     </div>
     <div class="news-trail">
      ${[
        [
          t('Find the source', '追到原文'),
          t(
            'A search snippet is a lead. I save the passage, its original wording and the English translation together.',
            '搜尋摘要只提供線索。我把擷取的原文、引句和英文翻譯一起保存。',
          ),
        ],
        [
          t('Check the quote', '核對引文'),
          t(
            'Code checks for an exact match. A second site copying that excerpt adds no new evidence.',
            '程式逐字比對引句。另一個網站轉貼同一段話，不能算第二份證據。',
          ),
        ],
        [
          t('Read for meaning', '判讀語意'),
          t(
            'A model weighs the claim against the sources. I keep the quotes visible so I can question its interpretation. This ferry example uses fixed rulings.',
            '模型判斷證據是否支持原本的說法。我保留引句，方便回頭檢查模型的判讀。這裡的渡輪範例採用預先寫好的判斷。',
          ),
        ],
      ]
        .map(
          ([head, line], i) => `<div><span>0${i + 1}</span><div><h3>${head}</h3><p>${line}</p></div></div>`,
        )
        .join('')}
     </div>
    </section>`,
  }
}
