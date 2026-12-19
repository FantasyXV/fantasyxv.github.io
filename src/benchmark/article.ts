import type { Edition } from '../studies/page'
import { icon, switchLang } from '../html'
import { example, score } from './score'

export const benchmark: Edition = (l) => {
  const t = switchLang(l)
  const slips = [
    [t('Atlas', '世界地圖集'), t('Due Wednesday', '週三歸還')],
    [t('Telescope', '望遠鏡'), t('Due Friday', '週五歸還')],
    [t('Atlas', '世界地圖集'), t('Renewed to Friday', '續借至週五')],
  ]
  // 600 responses in reading order, grouped by the two scoring rules.
  const dots = Array.from({ length: 10 }, (_, i) => `<circle cx="${i * 13 + 5}" cy="5" r="4.7"/>`).join('')
  const chart = Array.from({ length: 60 }, (_, i) => {
    const outcome = (k: number) => (k < 535 ? 'strict-ok' : k < 572 ? 'answer-ok' : 'answer-error')
    const first = i * 10
    const mark =
      outcome(first) === outcome(first + 9)
        ? `<use href="#ten-dots" class="${outcome(first)}"/>`
        : Array.from(
            { length: 10 },
            (_, j) => `<circle cx="${j * 13 + 5}" cy="5" r="4.7" class="${outcome(first + j)}"/>`,
          ).join('')
    return `<g transform="translate(${(i % 3) * 130} ${Math.floor(i / 3) * 13})">${mark}</g>`
  }).join('')
  const { detail } = score(l, example(1))
  const answer = (
    key: string,
    name: string,
    values: string[],
    active: number,
  ) => `<div class="judge-row" role="group" aria-label="${name}">
   <b>${name}</b>
   <div>${values.map((v, i) => `<button data-${key}="${i}" aria-pressed="${active === i}">${v}</button>`).join('')}</div>
 </div>`
  return {
    question: t('When is my atlas due?', '哪一天要還地圖集？'),
    intro: t(
      'Choose a record to cite and edit the reply. The first score checks the date. The second checks the entire answer.',
      '選擇引用的紀錄，再編輯回答。第一種評分只檢查日期，第二種還要看引用和回答狀態。',
    ),
    defaultOption: 1,
    instrument: `<div class="assessor">
    <section>
     <h3 id="slip-head">${t('Library records', '借閱紀錄')}</h3>
     <div class="library-file" role="group" aria-label="${t('Cite one record', '選一筆引用紀錄')}">
      ${slips
        .map(
          ([item, note], i) => `<button data-cite="${i}" aria-pressed="${i === 1}">
        <b>R${i + 1}</b>
        <span class="slip-cover">${icon(i === 1 ? 'telescope' : 'globe')}</span>
        <span><strong>${item}</strong><span>${note}</span></span>
        <span class="file-check">${icon('check')}</span>
      </button>`,
        )
        .join('')}
      <div aria-hidden="true"><i></i><b>${t('Loans', '借閱')}</b><i></i></div>
     </div>
     <div class="catalog-switch">
       <label><input type="checkbox" checked data-renew>${t('Include renewal', '納入續借紀錄')}</label>
       <button data-cite="3" aria-pressed="false">${t('Cite nothing', '不引用')}</button>
     </div>
    </section>
    <section class="judge">
     <div class="judge-head">
       <h3>${t('Model reply', '模型回答')}</h3>
       <button data-score-reset>${icon('reset')} ${t('Reset', '重設')}</button>
     </div>
     ${answer('weekday', t('Due', '日期'), [t('Wednesday', '週三'), t('Friday', '週五')], 1)}
     ${answer('ruling', t('Status', '狀態'), [t('Answered', '已回答'), t('Unclear', '不明確'), t('Missing', '無紀錄')], 0)}
     <div class="source-row"><b>${t('Citation', '引用紀錄')}</b><span data-reference>R2</span></div>
     <div class="reply-score" aria-live="polite" aria-atomic="true">
       <div class="score-pair">${[t('Date only', '日期'), t('Strict', '嚴格評分')].map((n, i) => `<div>${n} <b data-verdict="${i === 0}">${i ? t('Fail', '未通過') : t('Pass', '通過')}</b></div>`).join('')}</div>
       <p data-explain>${detail}</p>
     </div>
    </section>
   </div>`,
    method: `<section class="spread">
    <div class="reading">
      <h2>${t('The same question, 20 times', '同一題，問二十次')}</h2>
      <p>${t('I wanted to know whether a model could recover one fact from a fictional resident’s history. Each prompt supplied roughly 40 records. I froze the questions, keys and settings before the main run.', '我想知道模型能否從一位虛構居民的生活紀錄中，取出正確資訊。每次提示包含約 40 筆紀錄。我在正式測試前固定題目、答案與設定。')}</p>
      <p>${t('I separated answer quality from instruction following. The strict score required a valid structured reply, the right status and evidence, and all the required facts without invented details. I also ran a content-only check.', '我把答案內容和指令遵循分開看。嚴格評分要求回覆符合格式，狀態與證據正確，應答的事實完整且沒有杜撰。另外再做一輪只看內容的評分。')}</p>
      <p>${t('Claude models helped write and translate the cases and judged answer content. That overlap could favor the same model family. The library example here uses fixed rules and invented replies.', 'Claude 系列模型協助撰寫、翻譯題目，也參與判讀答案內容。這可能讓同一系列的模型佔優勢。網頁上的借書範例使用虛構回答與固定規則。')}</p>
    </div>
    <div class="test-matrix">
     <h3>${t('37 correct answers still failed', '答對卻沒過的 37 次')}</h3>
     <p>${t('Five models answered 30 scenarios twice each in English and Simplified Chinese. Of 600 replies, 572 got the facts right. Only 535 passed every check.', '五個模型各自回答 30 個情境，英文與簡體中文各兩次。600 次回答中，572 次內容正確，535 次通過所有檢查。')}</p>
     <svg viewBox="0 0 387 257" class="prompt-grid" aria-hidden="true"><defs><g id="ten-dots">${dots}</g></defs>${chart}</svg>
     <ul class="attempt-key">
      <li class="strict-ok">${t('Passed both checks', '兩項都通過')}<b>535</b></li>
      <li class="answer-ok">${t('Correct facts, failed strict check', '內容正確，未通過嚴格評分')}<b>37</b></li>
      <li class="answer-error">${t('Incorrect content', '內容有誤')}<b>28</b></li>
     </ul>
     <p>${t('Of those 37 replies, 19 cited an excluded record, 14 used an invalid status and 4 gave wrong record IDs.', '這 37 次回答中，19 次引用了規定不能引用的紀錄，14 次狀態不符，4 次記錄編號有誤。')}</p>
    </div>
   </section>`,
  }
}
