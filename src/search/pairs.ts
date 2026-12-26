import type { Lang } from '../../content/profile'
import { functions, repo, revision } from '../../content/ranks'
import { icon, outside, studyLink, switchLang } from '../html'
import { runFile, runs } from './archive'
import { defaultProblem, defaultRun, trialCharts, runValues, trialStory } from './trials'

export function pairs(l: Lang) {
  const t = switchLang(l)
  const initial = runs[0][defaultProblem]
  const copy = trialStory(l, initial, 0, defaultProblem)
  return `<section class="spread run-pairs" id="trials" aria-labelledby="trial-name">
   <div class="reading">
    <h2 id="trial-name" data-story-line="0">${copy[0]}</h2>
    <p data-story-line="1">${copy[1]}</p>
   </div>
   <div class="trial-chart" data-trials='${JSON.stringify(runs)}'>
     <fieldset disabled>
     <legend class="sr">${t('Paired runs by problem', '依題目比對兩版紀錄')}</legend>
     <div class="rank-picker">
       <div role="group" aria-label="${t('Dimensions', '維度')}">
         <button data-size="0" aria-pressed="true">10 D</button><button data-size="1" aria-pressed="false">30 D</button>
       </div>
       <select data-problem aria-label="${t('Compare the two designs on', '比較兩版的題目')}">
        ${functions.map((f, i) => `<option value="${i}"${i === defaultProblem ? ' selected' : ''}>F${f}</option>`).join('')}
       </select>
       <button data-restore-pair>${icon('reset')}${t('Reset', '重設')}</button>
     </div>
     <div data-trial-charts style="--pick:${defaultRun - 1}">${trialCharts(l, initial)}</div>
     <label class="trial-pick">${t('Run', '第')} <b data-which>${defaultRun}</b>${t(' of 25', ' 次，共 25 次')}
      <input type="range" min="1" max="25" value="${defaultRun}" step="1" data-seed-pair>
     </label>
     <output data-results>${runValues(l, initial, defaultRun)}</output>
     <label class="trial-log"><input type="checkbox" data-log-view>${t('Log scale', '對數刻度')}</label>
     </fieldset>
     <p class="trial-note"><span>${t('Pick a bar or move the slider to compare one seed. ', '點選柱子或拖動滑桿，比較同一個亂數種子的結果。')}</span>${t('Both charts count errors below 0.00000001 as zero.', '兩張圖都把小於 0.00000001 的誤差記為零。')}</p>
   </div>
   <div class="reading trial-story">
    <p data-story-line="2">${copy[2]}</p>
    <p data-story-line="3">${copy[3]}</p>
    <div class="text-links">
     ${studyLink(l, t('Copy link', '複製連結'), 'trials')}
     <a href="${runFile}" download>${icon('download')}<span>1,450<span class="sr">${t(' pairs', ' 組紀錄')}</span> · CSV</span></a>
     ${outside(repo + '/blob/' + revision + '/rdpasa/analysis.py#L51-L57', t('Scoring', '計分方式'))}
    </div>
   </div>
 </section>
 <section class="evaluation-budget" id="budget">
   <h3>${t('How much work did each run get?', '每次搜尋能試幾次？')}</h3>
   <div>
    <p>${t('One evaluation means scoring one candidate. In these paired runs, both designs used 100,000 evaluations per run with 10 variables and 300,000 with 30 variables.', '評估一次，就是替一組候選解打一次分數。在這份對照表裡，兩個版本每次跑 10 維題都評估 10 萬次，30 維題都評估 30 萬次。')}</p>
    <p>${t('A separate test gives our optimizer just 3,000 evaluations on a six-dimensional sphere. All ten configurations have to stop at exactly 3,000, including the work spent refining a candidate.', '另有一項測試在六維球面函數上只給 3,000 次評估。十種設定都必須剛好在第 3,000 次停下來，連微調候選解的次數也算進去。')}</p>
    ${outside(repo + '/blob/' + revision + '/tests/test_relative_dpasa.py#L32-L36', t('Read the budget test', '查看次數上限測試'))}
   </div>
 </section>`
}
