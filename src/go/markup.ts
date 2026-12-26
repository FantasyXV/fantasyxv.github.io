import type { Lang } from '../../content/profile'
import { problems } from '../../content/problems'
import { icon, switchLang } from '../html'
import { coord } from './rules'
export function puzzle(l: Lang) {
  const t = switchLang(l)
  const board = problems[0].rows.join('')
  return `<div class="puzzle" id="go">
    <div class="go-table"><div class="go-surface">
      <img src="/images/go-table.webp" alt="" loading="lazy" width="1448" height="1086">
      <div class="go-wood">
        <div class="letters" aria-hidden="true">${[...'ABCDE'].map((c) => `<span>${c}</span>`).join('')}</div>
        <div class="numbers" aria-hidden="true">${[...'54321'].map((n) => `<span>${n}</span>`).join('')}</div>
        <div class="goban" role="group" aria-label="${t('Five by five Go board', '五路圍棋盤')}" aria-describedby="go-help">
          <svg class="liberties" viewBox="0 0 500 500" aria-hidden="true" focusable="false"></svg>
          ${[...board].map((c, i) => `<button disabled tabindex="-1" data-move="${coord(i)}" class="${c === 'B' ? 'stone black' : c === 'W' ? 'stone white' : 'empty'}" aria-label="${coord(i) + ' ' + (c === 'B' ? t('Black', '黑棋') : c === 'W' ? t('White', '白棋') : t('empty', '空點'))}"></button>`).join('')}
        </div>
      </div>
    </div></div>
    <span class="sr" id="go-help">${t('Choose an empty point. Use the arrow keys to explore the board and Enter to play.', '選一個空點下棋。可用方向鍵移動，按 Enter 落子。')}</span>
    <div class="go-tools">
      <h3 data-go-turn>${t('Black to play', '黑先')}</h3>
      <div class="go-pages" hidden>
        <button data-position="-1" aria-label="${t('Previous puzzle', '上一題')}">${icon('left')}</button>
        <span data-go-index>1 / ${problems.length}</span>
        <button data-position="1" aria-label="${t('Next puzzle', '下一題')}">${icon('arrow')}</button>
      </div>
    </div>
    <div class="go-actions" hidden>
      <button data-go-learn aria-pressed="false">${icon('info')} ${t('How to play', '玩法')}</button>
      <button data-go-hint aria-pressed="false">${icon('hint')} <span>${t('Hint', '提示')}</span></button>
      <div class="moves" hidden role="group" aria-label="${t('Review each move', '逐手複盤')}"></div>
      <button data-go-reset>${icon('reset')} ${t('Reset', '重來')}</button>
    </div>
    <p data-go-status role="status">${problems[0].prompt[l]}</p>
    <noscript><p>${t('The solution is D3, the last liberty of the two stones.', '答案是 D3，兩顆白棋的最後一口氣。')}</p></noscript>
  </div>`
}
