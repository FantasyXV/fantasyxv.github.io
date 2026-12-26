import { switchLang, icon, outside, studyLink } from '../html'
import type { Edition } from '../studies/page'
import { express, totals, inspection, scheduleTable } from './display'
import { original, report } from './schedule'

export const delivery: Edition = (l) => {
  const t = switchLang(l)
  const first = report(original, 1)
  return {
    question: t('One unit late', '晚一個時間單位'),
    intro: t(
      'Hold all the trucks at the depot. Check who misses a delivery, then run my optimizer to search for a new plan.',
      '把所有車留在車庫晚點出發，看看哪些站會逾時，再讓我的演算法試著重新排路線。',
    ),
    defaultOption: 1,
    instrument: `<div class="depot">
    <div class="release-time">
      <label for="late-departure">${t('Delay', '延遲')} <b data-hold>+1</b></label>
      <div class="delay-slider"><button data-set-back="-1" aria-label="${t('One unit earlier', '提前一個單位')}">${icon('minus')}</button>
      <input id="late-departure" type="range" min="0" max="45" value="1">
      <button data-set-back="1" aria-label="${t('One unit later', '延後一個單位')}">${icon('plus')}</button></div>
      <button data-solve class="btn primary">${icon('play')}<span>${t('Run optimizer', '重新規劃')}</span></button>
      <button data-recall>${icon('reset')}${t('Reset', '重設')}</button>
    </div>
    <div class="dispatch-room">
     <div class="route-view">
      <div class="route-plot">
       <svg viewBox="-6 -1 109 92" aria-hidden="true">
        <defs>
         <pattern id="board-grid" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M5 0H0V5" stroke="var(--technical)" stroke-width=".08" fill="none" opacity=".63"/>
          <path d="M.4 0H0V.4" stroke="var(--cad-lane)" stroke-width=".27" fill="none" opacity=".53"/>
         </pattern>
        </defs>
        <path d="M-6-1H103V91H-6Z" fill="url(#board-grid)"/>
        <g data-road>${express(first, 0)}</g>
       </svg>
      </div>
      <div class="truck-focus">
      <div class="truck-legend"><span>${t('Route', '路線')}</span><span>${t('Late', '逾時')}</span><span>${t('Tightest stop', '餘裕最少')}</span></div>
      <div class="pin-picker" hidden>
       <button data-prev-pin aria-label="${t('Previous stop', '上一站')}">${icon('left')}</button>
       <b data-pin-no></b>
       <button data-next-pin aria-label="${t('Next stop', '下一站')}">${icon('arrow')}</button>
      </div>
      <button data-district aria-expanded="false"><span>${t('Zoom in', '放大')}</span>${icon('zoom')}</button>
      </div>
     </div>
     <div class="dispatch-plan">
      <div class="plan-tabs" role="group" aria-label="${t('Select plan', '選擇方案')}">
       <button data-plan-at="0" aria-pressed="true">${t('Original', '原路線')}</button>
       <button data-plan-at="1" aria-pressed="false" disabled>${t('New plan', '新路線')}</button>
      </div>
      <dl class="load-stats" aria-live="polite">${totals(l, first)}</dl>
      <div class="round-log">
       <div><span data-generation role="status">${t('All 100 stops. One unit of delay.', '100 站，延遲一個時間單位。')}</span><b data-search-distance></b></div>
       <progress hidden data-run-progress max="500" value="0" aria-label="${t('Search generations', '搜尋世代')}"></progress>
      </div>
      <div class="van-select">
        <button data-shift-van="-1" aria-label="${t('Previous truck', '上一輛車')}">${icon('left')}</button>
        <select data-truck-id aria-label="${t('Truck', '車輛')}">${original.map((_, i) => `<option value="${i}">${t('Truck', '車輛')} ${i + 1} / 10</option>`).join('')}</select>
        <button data-shift-van="1" aria-label="${t('Next truck', '下一輛車')}">${icon('arrow')}</button>
      </div>
      <div data-tight>${inspection(l, first.trucks[0])}</div>
      <div class="van-actions">
       <button data-full-day aria-expanded="false" aria-controls="fleet-table">${icon('list')}${t('All stops', '各站明細')}</button>
       ${studyLink(l, t('Copy link', '複製連結'))}
       <button data-van-save>${icon('download')}${t('Save fleet CSV', '下載全車隊 CSV')}</button>
      </div>
     </div>
    </div>
    <section id="fleet-table" hidden>
      <h3 id="table-name">${t('Truck 1', '車輛 1')}</h3>
      <table aria-labelledby="table-name">
       <thead><tr>${[t('Stop', '站序'), t('ID', '編號'), t('Window', '時限'), t('Start', '開始'), t('Margin', '餘裕')].map((s) => `<th scope="col">${s}</th>`).join('')}</tr></thead>
       <tbody>${scheduleTable(l, first.trucks[0])}</tbody>
      </table>
    </section>
   </div>`,
    method: `<section class="spread">
    <div class="reading">
     <h2>${t('The last 0.22 units', '最後的 0.22')}</h2>
     <p>${t('On my original route, truck 1 reaches its final customer at 1126.78. Service must start by 1127. A single unit of delay costs that delivery, even though the truck makes it back to the depot on time.', '原本一號車在 1126.78 抵達最後一站，必須在 1127 前開始服務。晚一個單位出發，最後一站就趕不上，回到車庫卻還來得及。')}</p>
     <p>${t('I used simplified swarm optimization to decide which customer to place next. I tried the cheapest extra distance first, allowing a stop only if the truck could carry the load and still meet every time window.', '我用簡化群體最佳化演算法決定安排客戶的先後順序，優先嘗試增加最少路程的插入位置。車輛必須有足夠的載重空間，也得滿足每一站的時限。')}</p>
     <p>${t('All 30 course runs reached 828.94 distance units with ten trucks on Solomon C101. That is a result for this instance. I minimized distance with a limit of 25 trucks.', '在 Solomon C101 這組資料上，課程實驗的 30 次執行都找到總路程 828.94、使用十輛車的方案。我的目標是在最多 25 輛車的限制下縮短總路程。')}</p>
     ${outside('https://www.sintef.no/projectweb/top/vrptw/100-customers/', t('Solomon benchmark', 'Solomon 測試資料'))}
    </div>
    <div class="sso-key">
      <h3>${t('How a route changes', '怎麼產生新路線？')}</h3>
      <p>${t('Each of 40 candidates holds a priority for every customer. In each of 500 generations, a priority has four possible updates.', '每個候選解都記錄 100 個客戶的優先順序。共 40 個候選解，演化 500 代，每個優先值都有四種更新方式。')}</p>
      <div aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="roll-${i === 0 ? 0 : i < 4 ? 1 : i === 9 ? 3 : 2}"></i>`).join('')}</div>
      <ol>${[t('Keep the current value', '保留原值'), t('Copy this candidate’s best', '沿用自己的最佳紀錄'), t('Copy the swarm’s best', '沿用全體最佳紀錄'), t('Draw a new value', '隨機產生新值')].map((s, i) => `<li class="roll-${i}"><span>${s}</span><b>${[10, 30, 50, 10][i]}%</b></li>`).join('')}</ol>
      <p>${t('The browser version uses its own random sequence and checks 20,040 candidates. A delay changes the problem. It can change how many trucks are needed and how far they travel.', '網頁版使用自己的亂數序列，一次評估 20,040 個候選解。延遲出發改變了問題本身，車輛數量和行駛距離都可能改變。')}</p>
    </div>
   </section>`,
  }
}
