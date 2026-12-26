import type { Edition } from '../studies/page'
import { functions, repo, revision } from '../../content/ranks'
import { switchLang, icon, outside, studyLink } from '../html'
import { plot, seeds, rules, rankList } from './plates'
import { maps, rounds } from './moves'
import { pairs } from './pairs'

export const dpasa: Edition = (l) => {
  const t = switchLang(l)
  return {
    question: t('Move the mountain', '把山往旁邊移'),
    intro: t(
      'Move the whole map east or west, or multiply every coordinate by 1,024. When we undo the change, do the 12 search paths still match the rings?',
      '把整張地圖往東或往西移，或將所有座標放大 1,024 倍。換回原座標後，12 個點走的路徑還會和圓環吻合嗎？',
    ),
    defaultOption: 1,
    instrument: `<div class="surveyor">
   <div class="shift-row" role="group" aria-label="${t('Change the coordinates', '改變座標')}">
    ${[2, 0, 1, 3].map((i, j) => `<button data-shift="${i}" aria-pressed="${i === 1}">${[t('West', '西移'), t('Center', '原點'), t('East', '東移'), t('Rescale', '放大')][j]} <span>${['−3', '0', '+3', '×1,024'][j]}</span></button>`).join('')}
   </div>
   <div class="survey-maps">
    ${rules.map((rule) => plot(l, rule, maps[1], 4)).join('')}
    <div class="survey-controls">
     <div class="survey-legend"><span>${t('This run', '這一次')}</span><span>${t('Center run', '原點時')}</span></div>
     <div class="survey-step"><b>${t('Round', '回合')} <span data-round>4</span> / ${rounds}</b><button data-search-play>${icon('play')}<span>${t('Play', '播放')}</span></button></div>
     <div class="survey-range">
      <button data-step-by="-1" aria-label="${t('Previous move', '上一步')}">${icon('left')}</button>
      <input type="range" min="0" max="${rounds}" value="4" data-search-range aria-label="${t('Search round', '搜尋回合')}">
      <button data-step-by="1" aria-label="${t('Next move', '下一步')}">${icon('arrow')}</button>
     </div>
     <div class="survey-seed"><span>${t('Seed', '亂數種子')} <b data-seed>${seeds[0]}</b></span><button data-starts>${icon('reset')}${t('New starts', '換一組起點')}</button></div>
     <p data-alignment role="status"></p>
     ${studyLink(l, t('Copy comparison', '複製比較連結'))}
    </div>
   </div>
   <p class="search-disclosure">${t('This two-dimensional example tests whether a path stays the same. A point can miss its ring and still get closer to the flag. Both rules use the same random draws and accept only closer points. The full optimizer also learns which strategies to use.', '這個二維範例用來比較路徑是否相同。即使沒對上圓環，點也可能離旗子更近。兩種規則使用相同的亂數，只接受更靠近旗子的點。完整版本還會學習如何選擇策略。')}</p>
   </div>`,
    method: `<section class="spread">
    <div class="reading">
     <h2>${t('Why aim at zero?', '為什麼要往零點移動？')}</h2>
     <p>${t('When Yen-Cheng Liao and I studied Haythem Ghazouani’s DPASA for our metaheuristics course, we saw a pull toward zero. We choose where the axes cross. The best answer could be anywhere.', '我和 Yen-Cheng Liao 在啟發式演算法課程研究 Haythem Ghazouani 的 DPASA 時，發現搜尋有往零點靠攏的傾向。但零點只是座標軸的設定，不一定是好的答案。')}</p>
     <p>${t('We chose a reference among the leading candidates and scaled each step by the difference between two other candidates. Moving the whole search changes the coordinates, but those differences stay the same.', '我們從表現較好的候選解中選一個參考點，再用另外兩個候選解的差向量決定步幅。整個問題一起平移，座標會變，差向量會保留。')}</p>
     <p>${t('We also scored strategies on the moves they actually made and stopped at the evaluation budget. Our final design placed second by mean rank at both dimensions. Our first design placed sixth.', '我們也改用每次實際移動的成果替策略評分，並在用完評估次數時停止。以平均名次排序，我們的初版在兩種維度都排第六，最後的版本都排第二。')}</p>
     ${outside(repo, t('Code and experiments', '程式碼與實驗'))}
    </div>
    <section class="rankings" aria-labelledby="ranking-head">
      <h3 id="ranking-head">${t('29 test functions', '29 個測試函數')}</h3>
      <p>${t('Each rank compares mean error over 25 runs. Lower is better. Ties split the ranks.', '每個函數用 25 次執行的平均誤差排名。名次越小越好，同分取平均名次。')}</p>
      <fieldset class="rank-picker" disabled>
       <legend class="sr">${t('Rankings', '排名')}</legend>
       <div role="group" aria-label="${t('Dimensions', '維度')}"><button data-dim="0" aria-pressed="true">10 D</button><button data-dim="1" aria-pressed="false">30 D</button></div>
       <select data-function-id aria-label="${t('Problem', '選擇問題')}">
        <option value="-1">${t('Mean rank', '平均名次')}</option>
        ${functions.map((n, i) => `<option value="${i}">F${n}</option>`).join('')}
       </select>
      </fieldset>
      <ol data-ranks>${rankList(l, 0, -1)}</ol>
      <p>${t('We used our corrected opfunu 1.0.1 implementation of CEC 2017. These ranks apply to our setup. The paper setting for DPASA used a larger evaluation budget.', '我們修正了 opfunu 1.0.1 版的 CEC 2017 實作。名次只適用於這次實驗。DPASA 的論文設定使用了更多評估次數。')}</p>
      <div class="rank-sources">
       <a href="#trials">${t('Compare 25 runs', '比對 25 次結果')} · <span data-example-name>F24</span> ${icon('down')}</a>
       ${outside(repo + '/blob/' + revision + '/results/cec2017_D10_analysis/summary.csv', t('Source data', '原始資料')).replace('class="out"', 'class="out" data-datafile')}
      </div>
    </section>
   </section>
   ${pairs(l)}`,
  }
}
