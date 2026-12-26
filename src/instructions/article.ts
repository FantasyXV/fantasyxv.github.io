import { icon, studyLink, switchLang } from '../html'
import type { Edition } from '../studies/page'
import { lampSteps } from '../../content/experiments'
import { plate } from './plate'
import { draft, statement } from './review'

export const instructions: Edition = (l) => {
  const t = switchLang(l)
  return {
    defaultOption: 1,
    question: t('Is the draft clear enough?', '這份草稿能照著做嗎？'),
    intro: t(
      'Review a fictional desk lamp. Check each draft against the two sources. Would you accept the step or ask the engineer for a detail?',
      '以一盞虛構檯燈為例。請對照兩份原始資料，判斷每一步可以通過，還是要請工程師補充細節。',
    ),
    instrument: `<div class="lamp-studio">
   <div class="drawing-board" data-print-part="1">
    <div class="lamp-folio"><span>${t('Desk lamp', '工作檯燈')}</span><b>L–03</b></div>
    <div class="plate-area">${plate}
    ${lampSteps.map((p, i) => `<button type="button" aria-label="0${i + 1} ${p.part[l]}" aria-pressed="${i === 1}" data-callout="${i}">0${i + 1}</button>`).join('')}</div>
   </div>
   <div class="proof-desk">
    <div class="lamp-tabs" role="group" aria-label="${t('Choose a part', '選擇零件')}">
     ${lampSteps.map((s, i) => `<button data-section="${i}" aria-pressed="${i === 1}"><span>0${i + 1}</span>${s.part[l]}<span data-pass hidden>${icon('check')}</span></button>`).join('')}
    </div>
    <div class="paper draft-leaf">
      <div class="bn-doc">
       <span>${t('Parts list', '物料清單')} <b data-bom-id>B-02</b></span>
       <p data-bom>${lampSteps[1].material[l]}</p>
      </div>
      <div class="bn-doc">
       <span>${t('Process sheet', '製程表')} <b data-process-id>P-02</b></span>
       <p data-process>${lampSteps[1].process[l]}</p>
      </div>
      <div class="work-line">
       <span>${t('Draft instruction', '作業指導書草稿')}</span>
       <p data-wording>${statement(l, 1, 'pending')}</p>
      </div>
      <div class="sign-off">
       <button data-accept>${icon('check')}${t('Accept step', '通過')}</button>
       <button data-ask>${icon('mail')}${t('Ask the engineer', '請工程師確認')}</button>
       <button data-note hidden>${icon('pages')}${t('See drawing D-02', '看圖面 D-02')}</button>
       <button data-apply hidden>${icon('edit')}${t('Revise the step', '修訂這一步')}</button>
       <button data-follow hidden><span></span>${icon('arrow')}</button>
      </div>
      <div class="pin-section" hidden>
       <svg viewBox="0 0 340 93" role="img" aria-label="${t('Drawing D-02. Two gold washers, one each side of the central arm.', '補充圖 D-02。燈臂中央，兩側各有一個金色墊圈。')}">
        <g stroke="#2e4c5b" stroke-width="2">
         <rect x="31" y="38" width="258" height="20" rx="3" fill="#b1c5c9"/>
         <rect x="289" y="25" width="18" height="45" rx="3" fill="#b1c5c9"/>
         <path fill="#348185" d="M72 13H98V79H72zM242 13h26v66h-26Z"/>
         <path fill="#d2542e" d="M135 7h70v80h-70Z"/>
         <path fill="#ffbc38" d="M111 22h12v53h-12ZM217 22h12v53h-12Z"/>
         <path d="M22 48h300" stroke-dasharray="5 5" stroke-width="1"/>
         <path d="M111 22l-7-14M229 22l7-14" stroke="#a93d10"/>
        </g>
       </svg>
      </div>
      <p class="verdict-line" role="status"></p>
      <div class="sign-tally"><a href="#review">${t('Review sheet', '檢查表')} <span data-count>0 / 3</span> ${icon('down')}</a>
      ${studyLink(l, t('Copy link', '複製連結'))}
      <button data-lamp-reset>${icon('reset')}${t('Restart', '重新核對')}</button></div>
    </div>
   </div>
  </div>`,
    method: `<section class="spread">
    <div class="reading">
     <h2>${t('A quantity is only half an instruction', '知道數量，只答了一半')}</h2>
     <p>${t('An engineer might know exactly where two washers go. The parts list just says “2”. When my software drafts a step, I want the reviewer to see what it had to work with.', '工程師一看就知道墊圈應該放哪裡，物料清單卻只寫了「2」。我希望使用者在檢查工具產生的指導書時，能一眼看出這段文字有什麼依據。')}</p>
     <p>${t('I built a workflow that normalizes parts and process records, then uses a language model to draft steps with links to the relevant source rows. A missing detail becomes a review question.', '我做的流程會先統一物料與製程資料的格式，再用語言模型產生步驟，附上對應的來源列。資料不齊全的地方會留下問題，等人確認。')}</p>
     <p>${t('This walkthrough uses a fixed example. The engineer’s reply and drawing are fictional. Nothing is sent or released.', '這裡使用固定範例，工程師回覆和補充圖面皆為虛構。本頁不傳送任何資料，也不會發行文件。')}</p>
    </div>
    <div class="review-copy" id="review">
      <div class="copy-top"><b>L–03</b><h3>${t('Review sheet', '作業檢查表')}</h3><span data-completion>0 / 3</span></div>
      <ol data-report>${draft(l, ['pending', 'pending', 'pending'])}</ol>
      <div class="copy-bottom"><span>${t('Illustrative draft', '虛構教學範例')}</span>
        ${studyLink(l, t('Copy review link', '複製檢查表連結'), 'review')}
        <button data-print-draft hidden>${icon('print')}${t('Print review', '列印檢查表')}</button>
      </div>
    </div>
   </section>
   <section class="source-sheet">
    <h3>L–03 · ${t('Source rows', '來源列')}</h3>
    ${lampSteps.map((s, i) => `<div><span>B-0${i + 1} &nbsp; ${s.material[l]}</span> <span>P-0${i + 1} &nbsp; ${s.process[l]}</span></div>`).join('')}
    <p data-issued></p>
    <div class="issued-figure" data-issued-plate></div>
    <div class="drawing-credit"><b>${t('Kuan-Ting Lu', '呂冠廷')}</b> <span>${t('Desk lamp · Manufacturing demonstration', '工作檯燈 · 製造流程示範')} &nbsp; / &nbsp; fantasyxv.github.io</span></div>
   </section>`,
  }
}
