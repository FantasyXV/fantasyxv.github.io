import type { Lang } from '../../content/profile'
import { readme } from '../../content/repositories'
import { localRun } from '../code/command'
import { esc, icon, outside, studyLink, switchLang } from '../html'
import { archive, verdicts } from './archive'
import { all, breakdown, models, results, rowName, trialMarks, types } from './results'

export function scoreBoard(l: Lang) {
  const t = switchLang(l)
  const totals = results(archive, all)
  const missing = results(archive, { ...all, question: 'E' })
  const detail = breakdown(l, totals)
  const label = rowName(l, '')
  const rows = [...types, '']
    .map((question) => {
      const counts = results(archive, { ...all, question })
      const name = rowName(l, question)
      return `<button type="button" class="result-row" data-question="${question}" aria-pressed="${!question}" aria-describedby="row-volume" disabled>
      <span>${name}</span>
      <span class="trial-marks">${question ? trialMarks(counts) : ''}</span>
      <span><span class="sr">${t('Content passes', '內容正確')}</span> <span data-content>${counts.content}</span></span>
      <span><span class="sr">${t('Strict passes', '嚴格通過')}</span> <span data-strict>${counts.strict}</span></span>
    </button>`
    })
    .join('')
  return `<section class="spread evidence-story" aria-labelledby="evidence-title">
    <div class="reading">
      <div class="field">${t('Main run · 24 November 2026', '正式評測 · 2026 年 11 月 24 日')}</div>
      <h2 id="evidence-title">${t(totals.gap + ' right answers still failed', '答對卻沒過關的 ' + totals.gap + ' 次回答')}</h2>
      <p>${t('I gave five models a fictional town resident’s records and asked one question. Across 30 histories, I asked twice in English and twice in Simplified Chinese. That gave me ' + totals.n + ' replies.', '我讓五個模型讀一位虛構居民的紀錄，再問一個問題。30 個情境，英文和簡體中文各問兩次，共得到 ' + totals.n + ' 次回答。')}</p>
      <p>${t('I compared two ways to score the same reply. The facts alone earned credit ' + totals.content + ' times. Requiring the right status and supporting records brought that down to ' + totals.strict + '.', '同一批回答，我用了兩種評分方式。只看內容，有 ' + totals.content + ' 次答對。加上回答狀態與引用紀錄的要求，通過的就只剩下 ' + totals.strict + ' 次。')}</p>
      <p>${t('The biggest gap came when the records didn’t contain the answer.', '落差最大的是紀錄裡找不到答案的情境。')} <a href="?question=E#scores" data-missing-facts>${t('See why ' + missing.gap + ' replies lost credit.', '看看這 ' + missing.gap + ' 次回答為什麼失分。')}</a></p>
      <div class="text-links">
       <a href="${verdicts}" download>${icon('download')}${t('Download 600 rows', '下載 600 筆資料')} <span>CSV</span></a>
       ${outside(readme(l, 'benchmark'), t('Python scorer on GitHub', '到 GitHub 查看評分程式'))}
      </div>
      <p class="study-limit">${t('Claude models helped write, translate and judge the questions. One of the models I tested also settled a disagreement. That overlap can bias the results.', 'Claude 系列模型參與出題、翻譯與評分，其中一個受測模型也負責裁決歧見。這些角色重疊，可能影響結果。')}</p>
      <details class="review-notes">
        <summary>${t('How the replies were judged', '回答如何判定')}${icon('plus')}</summary>
        <p>${t('I froze the questions and answer keys before the run. After the rule check, two model judges reviewed 309 attempts grouped into 244 matching answers. They shared a working folder. I spot-checked the decisions. I counted 291 unreviewed script passes as correct.', '我在測試前固定了題目與答案。規則檢查後，把 309 次回答依相同內容合併成 244 組，交給兩個模型複核。兩個評審共用過工作資料夾，我另外抽查。其餘 291 次由規則直接通過，計為正確。')}</p>
        <p>${t('Each failed reply has one primary reason. Wrong content takes priority, followed by an excluded citation, an unacceptable status, then a missing or invented record ID. M1 to M5 are anonymous labels.', '未通過時只列出一個主要原因，依序是內容錯誤、引用被排除的紀錄、回答狀態不符，以及引用編號遺漏或杜撰。M1 到 M5 是匿名代號。')}</p>
      </details>
    </div>
    <div id="scores" class="test-matrix" data-results="${esc(JSON.stringify(archive))}" aria-labelledby="results-name" role="group">
     <h3 id="results-name">${t('Where did the scores differ?', '差距出現在哪裡？')}</h3>
     <p data-score-guide hidden>${t('Pick a row to see why replies lost credit.', '點選一列，看哪些原因讓回答失分。')}</p>
     <div class="score-filters">
       <label>${t('Question language', '題目語言')}
        <select data-ask-language disabled>
          <option value="">${t('Both languages', '兩種語言')}</option>
          <option value="en">${t('English', '英文')}</option>
          <option value="zh">${t('Chinese', '簡體中文')}</option>
        </select>
       </label>
       <label>${t('Model', '模型')}
        <select data-ask-model disabled>
          <option value="">${t('All five', '全部')}</option>
          ${models.map((code) => '<option>' + code + '</option>').join('')}
        </select>
       </label>
       <button type="button" data-reset-results aria-label="${t('Reset results', '重設評測結果')}" disabled>${icon('reset')}</button>
     </div>
     <div class="result-labels" aria-hidden="true">
       <span id="row-volume" data-per-row>${t('100 replies per type', '每種題型 100 次')}</span>
       <span>${t('Facts', '內容')}</span>
       <span>${t('Strict', '嚴格')}</span>
     </div>
     ${rows}
     <div class="result-detail" role="status" aria-atomic="true">
       <div class="result-caption"><b data-slice>${label}</b><span data-n>${t(totals.n + ' replies', '共 ' + totals.n + ' 次')}</span></div>
       <ul class="attempt-key">
        <li class="both">${t('Passed both', '兩項通過')}<b data-total="strict">${totals.strict}</b></li>
        <li class="gap">${t('Facts only', '僅內容正確')}<b data-total="gap">${totals.gap}</b></li>
        <li class="incorrect">${t('Wrong facts', '內容有誤')}<b data-total="incorrect">${totals.incorrect}</b></li>
       </ul>
       <p data-primary-issues>${detail.reason}</p>
       <p data-reviewed>${detail.review}</p>
     </div>
     ${studyLink(l, t('Copy result link', '複製結果連結'), 'scores')}
     ${localRun(l, 'benchmark', t('Recount these replies in Python', '用 Python 重算這組結果'), t('Run this in the scorer folder to count the saved verdicts with the same filters. It uses no API calls.', '在評分工具資料夾內執行，依同樣的篩選條件統計已保存的評分紀錄。全程不會呼叫 API。'))}
    </div>
   </section>`
}
