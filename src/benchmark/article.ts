import type { Edition } from '../studies/page'
import { icon, studyLink, switchLang } from '../html'
import { example, score } from './score'
import { scoreBoard } from './board'

export const benchmark: Edition = (l) => {
  const t = switchLang(l)
  const slips = [
    [t('Atlas', '世界地圖集'), t('Due Wednesday', '週三歸還')],
    [t('Telescope', '望遠鏡'), t('Due Friday', '週五歸還')],
    [t('Atlas', '世界地圖集'), t('Renewed to Friday', '續借至週五')],
  ]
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
      'Try citing R3 for Friday. Then remove the renewal and watch both scores change. This library example uses invented replies.',
      '試著為「週五」引用 R3，再取消續借，觀察兩項分數的變化。這個借書範例使用虛構回答。',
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
     ${studyLink(l, t('Copy reply link', '複製回答連結'))}
    </section>
   </div>`,
    method: scoreBoard(l),
  }
}
