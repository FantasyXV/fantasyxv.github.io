import type { Edition } from '../studies/page'
import { icon, studyLink, switchLang } from '../html'
import { scenarios, run } from './run'
import { mailroom } from './desk'

export const hikari: Edition = (l) => {
  const t = switchLang(l)
  const labels = [
    t('Original', '原始信件'),
    t('New recipient', '更換收件人'),
    t('Retry', '重試寄送'),
    t('New time', '修改時間'),
    t('Lost reply', '遺失回覆'),
  ]
  const first = mailroom(l, run(1))
  return {
    question: t('Should it send?', '這封信可以寄嗎？'),
    intro: t(
      'I approved one note to A, “Meet at 19:00.” Change one detail or break the connection. This post office is a simulation.',
      '我核准了一封寄給甲的信，約好晚上七點見。在這間模擬郵局，改個細節，或試著中斷連線。',
    ),
    defaultOption: 1,
    instrument: `<div class="sorting">
    <div class="post-tests" role="group" aria-label="${t('Post office scenarios', '模擬情境')}">
     ${scenarios.map((i) => `<button data-scenario="${i}" aria-pressed="${i === 1}">${labels[i]}</button>`).join('')}
    </div>
    <div class="parcel-shelf">
     <div class="post-machine" data-gate="held" aria-hidden="true">
      <div class="sorter">
       <div class="post-wall"></div>
       <div class="pigeonhole"><span>${icon('mail')}</span><i></i></div>
       <div class="letter">
        <div><i></i><b data-destination>${first.letter}</b><span></span></div>
       </div>
       <div class="boom-gate"><i></i></div>
       <div class="post-belt">${Array.from({ length: 12 }, () => '<i></i>').join('')}</div>
      </div>
     </div>
     <div class="post-audit">${first.summary}</div>
    </div>
    <div class="postal-decision">
     <div class="postal-verdict" aria-live="polite" aria-atomic="true">
      <span data-postmark>${first.stamp}</span>
      <h3 data-gate-h>${first.label}</h3>
      <p data-gate-p>${first.reason}</p>
     </div>
     <div class="post-acts">
      <button class="btn primary" data-post><span>${first.action}</span> ${icon('arrow')}</button>
      <button data-rewind-mail>${icon('reset')} ${t('Reset', '重設')}</button>
      ${studyLink(l, t('Copy link', '複製連結'))}
     </div>
    </div>
   </div>`,
    method: `<section class="spread">
     <div class="reading">
       <h2>${t('Where the agent stops', '代理人該在哪裡停下？')}</h2>
       <p>${t('I built Hikari to carry work across sessions. A saved plan tells the assistant what it meant to do. It takes a separate record to tell me what actually happened.', '我開發 Hikari，讓助理能接續上一次未完成的工作。儲存計畫可以記住接下來要做什麼，還得另外記錄每一步的結果，才知道實際上做了什麼。')}</p>
       <p>${t('I keep the tool call, approval and result together for review. When a run stops partway through, I can inspect the last confirmed step before letting it continue.', '我把工具呼叫、核准內容與執行結果放在一起，方便查閱。工作中途停下時，我可以先確認最後完成的是哪一步，再讓助理繼續。')}</p>
     </div>
     <div class="receipt-path">
      <h3>${t('The lost reply', '回覆遺失的過程')}</h3>
      <ol>${[
        [
          t('Assistant', '助理'),
          t('Checks A and 19:00, then posts one letter.', '確認收件人是甲、時間為 19:00，寄出一封信。'),
        ],
        [t('Post office', '郵局'), t('Accepts the letter and records P01.', '收信，留下 P01 紀錄。')],
        [t('Connection', '連線'), t('Drops the reply on its way back.', '回傳時中斷，回覆遺失。')],
        [
          t('Assistant', '助理'),
          t(
            'Reads P01 from the post office. Stops with one copy.',
            '向郵局查到 P01。確認已寄出一封，停止重試。',
          ),
        ],
      ]
        .map(([who, what]) => `<li><b>${who}</b><span>${what}</span></li>`)
        .join('')}</ol>
      <p>${t('The example always has a receipt to find after a send. A real service might be unable to confirm delivery. That leaves a decision for a person.', '範例中的郵局一定能查到寄送紀錄。真實服務可能無法確認結果，這時仍需由人判斷。')}</p>
     </div>
    </section>`,
  }
}
