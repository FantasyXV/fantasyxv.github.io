import { icon, studyLink, switchLang } from '../html'
import type { Edition } from '../studies/page'
import { bookTerms, entry, hinge, letter } from './paper'
import { lots, sales } from './lots'

export const ledger: Edition = (l) => {
  const t = switchLang(l)
  const start = sales[0].sold
  return {
    question: t('Same sale, different gain', '同一筆賣出，不同的損益'),
    intro: t(
      'Sell five shares at $18 each. Try the three ways to match them to purchases A, B and C. Tap beads to make your own sale.',
      '以每股 18 元賣出五股。試試三種方式，對應到 A、B、C 三次買進。也可以撥動算珠，自己選擇要賣出的持股。',
    ),
    instrument: `<div class="account-desk">
   <div class="bead-set">
    <div class="lot-strategies" role="group" aria-label="${t('Match a five-share sale', '五股賣出範例')}">
     ${bookTerms(l)
       .map((term, i) => `<button data-lot="${i}" aria-pressed="${i === 0}">${term}</button>`)
       .join('')}
    </div>
    <div class="abacus">
     <div class="rail-caption"><span>${t('Lot', '批次')}</span><span>${t('Held', '持有')}</span><span>${t('Sold', '賣出')}</span></div>
     ${lots
       .map(
         ({ price }, i) => `<div class="investment">
      <span><b>${letter(i)}</b> $${price}</span>
      <div class="bead-row" role="group" aria-label="${t('Lot ', '第 ') + letter(i) + t(' at $', ' 批，每股 ') + price}">
       ${[0, 1, 2, 3].map((j) => `<button class="bead" style="--position:${j}" data-bead="${i}" aria-pressed="${j >= 4 - start[i]}" aria-label="${t('Sell share ', '賣出 ') + letter(i) + (j + 1)}"></button>`).join('')}
      </div>
     </div>`,
       )
       .join('')}
    </div>
    <div class="book-settings">
     <label><input type="checkbox" data-fee>${t('Add a $2 fee', '加計 2 元手續費')}</label>
     <button data-rewind-book>${icon('reset')} ${t('Reset', '重設')}</button>
    </div>
   </div>
   <div class="receipt-box">
    <div class="paper receipt" data-entry aria-live="polite" aria-atomic="true">${entry(l, start, 0)}</div>
    <div class="receipt-actions">
      <button data-csv>${icon('download')} ${t('Save CSV', '下載 CSV')}</button>
      ${studyLink(l, t('Copy sale', '複製交易連結'))}
    </div>
   </div>
  </div>
  <p class="ledger-note" role="status" data-balance-hint>${t('One bead per share. Beads push their neighbors along the rod. All amounts are fictional.', '每顆算珠是一股。撥動算珠會一併推動同一列的相鄰算珠。金額與交易皆為虛構。')}</p>`,
    method: `<section class="spread">
  <div class="reading">
   <h2>${t('Where the cost goes', '成本去了哪裡？')}</h2>
   <p>${t('I built my ledger around purchase lots. A sale keeps a record of which lots it closed and how many shares it took from each. That lets me trace the numbers after a partial sale or a split.', '我把每次買進當成獨立批次。每次賣出都記住對應的買進批次和股數。這樣即使只賣一部分，或中間發生股票分割，也可以往回查。')}</p>
   <p>${t('A, B and C cost $40, $24 and $56. In this example the price stays at $18. Changing lots moves gain between the sold shares and those still held. Only the fee changes the combined gain.', 'A、B、C 三批買進成本分別是 40、24、56 元。這裡把股價固定在 18 元。換一個批次賣出只會在已實現和未實現之間重新分配損益。只有手續費會改變合計金額。')}</p>
   <p>${t('My full app also records dividends, reconciles cash and restores transaction history from a backup. The browser example isolates the lot matching calculation.', '完整應用還記錄股利、核對現金，並能從備份還原交易歷史。網頁範例則獨立展示批次配對的計算。')}</p>
  </div>
  <div>
   <div class="book-balance" data-equation>${hinge(l, start, 0)}</div>
   <a class="check-ledger" href="#demo">${t('Change the sale', '改一筆交易')} ${icon('up')}</a>
  </div>
 </section>`,
  }
}
