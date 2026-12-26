import { frontView } from './elevations'
import { workshop } from './model'
import { seconds, runNote } from './labels'
import { comparisons, workshopComparison } from './comparison'
import { icon, switchLang } from '../html'
import type { Lang } from '../../content/profile'

export function lineEditor(l: Lang) {
  const t = switchLang(l)
  const sec = seconds(l)
  const initial = comparisons[0]
  const note = runNote(l, initial)
  const label = t('Line editor', '產線編輯器')
  const tool = (id: string, title: string, symbol: Parameters<typeof icon>[0], text = false) =>
    `<button type="button" data-line-${id} title="${title}" aria-label="${title}">${icon(symbol)}${text ? `<span>${title}</span>` : ''}</button>`
  return `<section class="line-lab" id="demo" aria-labelledby="line-title">
    <div class="line-copy">
      <h2 id="line-title">${t('Why did the belt stop?', '輸送帶為什麼停了？')}</h2>
      <p>${t('On the original line, U5 gets stuck at eight seconds. Try a one-second mill cycle or', '原始產線的 U5 在第八秒卡住了。試著把銑床調到每件一秒，或')} <a href="#compare-line">${t('compare three runs', '直接比較三次模擬')}</a>${t('.', '。')}</p>
    </div>
    <div class="line-mount">
    <div class="line-standby" aria-hidden="true">${workshop.stations.map((s) => frontView(s.kind, 0)).join('')}</div>
    <div class="line-editor" inert>
      <div class="line-bar">
        <div class="line-presets">
          <label for="line-scenario">${label}</label>
          <select id="line-scenario">
            <option value="mill">${t('CNC workshop', '加工產線')}</option>
            <option value="floor">${t('Factory floor', '量產工廠')}</option>
          </select>
        </div>
        <div class="line-history">
          ${tool('undo', t('Undo', '復原'), 'undo', true)}
          ${tool('reset', t('Reset', '重設'), 'reset', true)}
          ${tool('link', t('Copy link', '複製連結'), 'link', true)}
          ${tool('expand', t('Expand editor', '放大編輯器'), 'expand')}
        </div>
      </div>
      <div class="line-share">
         <span role="status"></span>
         <input type="text" aria-label="${t('Copy this link', '複製此連結')}" readonly hidden>
         ${tool('dismiss', t('Dismiss message', '關閉提示'), 'close')}
      </div>
      <div class="line-body">
      <div class="line-player">
        <div class="line-room">
          <div class="line-progress">
            <strong data-output></strong>
            <span>${t('finished', '已完成')}</span>
          </div>
          <div class="camera-tools">
            <button type="button" data-line-pace aria-expanded="false" aria-controls="batch-pace"></button>
            ${tool('orbit', t('Rotate view', '切換視角'), 'orbit')}
            <button type="button" data-line-mode></button>
            <span class="line-message" role="status"></span>
          </div>
          <div class="line-stage" role="group" aria-label="${t('Select a station on the model or use the station menu', '直接點選模型上的工站，或使用工站選單')}">
            <canvas aria-hidden="true" hidden></canvas><span class="part-tag" aria-hidden="true" hidden></span>
            <div class="line-diagram"></div>
          </div>
          <figure class="batch-pace" id="batch-pace" aria-label="${t('Parts finished over time', '各時間點的完工件數')}" hidden>
            <div class="pace-key">
              <span>${t('Finished', '已完工')} <b data-pace-count></b></span>
              <span class="pace-original">${t('Original', '原產線')} <b data-original-count></b></span>
            </div>
            <div class="pace-axes">
              <div class="pace-grid" aria-hidden="true"></div>
              <svg preserveAspectRatio="none" aria-hidden="true">
                <defs><linearGradient id="area-under-line" x2="0" y2="1">
                 <stop stop-color="var(--led)" stop-opacity=".22"/><stop offset="1" stop-color="var(--led)" stop-opacity=".02"/>
                </linearGradient></defs>
                <path data-fill fill="url(#area-under-line)"/>
                <path data-pace-path vector-effect="non-scaling-stroke"/>
                <path class="pace-original" data-origin-path vector-effect="non-scaling-stroke"/>
              </svg>
              <div class="pace-pointer" aria-hidden="true"><i></i><i class="pace-original"></i></div>
              <input type="range" class="pace-scrub" min="0" step=".05" aria-label="${t('Inspect timeline at time', '檢視時間軸')}" dir="ltr">
            </div>
            <div class="pace-lane" aria-hidden="true"></div>
            <figcaption>
              <select id="pace-unit" aria-label="${t('Follow a part on the timeline', '在時間軸追蹤零件')}"></select>
              <span class="flowing">${t('Active', '加工與移動')} <b data-pace-active></b></span>
              <span class="held">${t('Waiting', '等待')} <b data-pace-wait></b></span>
              <span class="pace-original" data-before-wait></span>
            </figcaption>
          </figure>
        </div>
        <div class="line-transport">
          <button type="button" data-line-play>${icon('play')}<span>${t('Run', '播放')}</span></button>
          ${tool('start', t('Back to start', '回到起點'), 'restart')}
          <label class="line-scrub"><span class="sr">${t('Elapsed batch time', '模擬時間')}</span>
            <input type="range" min="0" max="29" step=".05" value="8" data-time dir="ltr">
          </label>
          ${tool('end', t('Jump to finish', '跳至完工時刻'), 'forward')}
          <span class="line-time" dir="ltr" data-clock></span>
          <label><span class="sr">${t('Playback speed', '播放速度')}</span>
            <select data-speed><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select>
          </label>
        </div>
        <div class="line-diagnostic">
          <button type="button" data-line-block>${icon('trace')}<span>${note.label}</span></button>
          <p data-batch-action>${note.insight}</p>
          <button type="button" data-line-sheet aria-haspopup="dialog">${icon('pages')}${t('Run sheet', '模擬報表')}</button>
        </div>
      </div>
      <div class="line-adjust">
        <div class="batch-result" role="status">
          <span>${t('Batch finish', '整批完工')}</span>
          <strong data-duration>${sec(initial.duration)}</strong>
          <span data-delta>${t('Initial run', '初始批次')}</span>
        </div>
        <div class="line-station">
          <label for="station-kind">${t('Station', '工站')}</label>
          <select id="station-kind"></select>
        </div>
        <div class="cycle-value">
          <label for="cycle" data-cycle-label>${t('Cycle per part', '單件週期')}</label><output for="cycle" data-cycle-value>${sec(workshop.stations[2].value)}</output>
        </div>
        <div class="cycle-slider">
          ${tool('subtract', t('Decrease setting', '減少設定值'), 'minus')}
          <input id="cycle" type="range" dir="ltr">
          ${tool('add', t('Increase setting', '增加設定值'), 'plus')}
        </div>
        <button type="button" class="line-example" data-line-example></button>
        <details class="line-settings">
          <summary>${icon('edit')}${t('Edit the line', '編輯產線')}${icon('chevron')}</summary>
          <div class="line-settings-inner">
            <label for="part-count">${t('Parts', '零件數')}</label><select id="part-count"></select>
            <label for="feed-gap">${t('Feed interval', '進料間隔')}</label><select id="feed-gap"></select>
            <label for="machine-add">${t('Insert after', '插入下一站')}</label><select id="machine-add"></select>
            <div class="line-move">${tool('earlier', t('Move earlier', '往前移'), 'left', true)}
            ${tool('later', t('Move later', '往後移'), 'arrow', true)}</div>
            <button type="button" data-line-remove>${t('Remove station', '移除工站')}</button>
          </div>
        </details>
      </div>
      </div>
      <details class="line-report">
        <summary>${icon('list')}${t('Follow a part', '追蹤零件')}<span data-track-title></span>${icon('chevron')}</summary>
        <div class="line-log">
          <div class="line-part">
            <label for="unit">${t('Track', '追蹤')}</label><select id="unit"></select>
            <button type="button" data-line-csv>${icon('download')}${t('All visits · CSV', '所有紀錄 · CSV')}</button>
          </div>
          <table><caption class="sr">${t('Station visits in seconds', '零件各站進出時間（秒）')}</caption>
            <thead><tr><th scope="col">${t('Station', '工站')}</th><th scope="col">${t('In (s)', '進站（秒）')}</th>
            <th scope="col">${t('Wait (s)', '等待（秒）')}</th><th scope="col">${t('Out (s)', '離站（秒）')}</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </details>
    </div>
    </div>
    <dialog class="line-zoom" aria-label="${label}"></dialog>
    <p class="lab-credit">${t('Select a station to edit this simulation. Open Timing to compare how long each part waits in both runs.', '選取工站，修改模擬條件。開啟時間圖，比較兩次模擬中每個零件的等待時間。')}</p>
    <noscript><p>${t('The eight parts finish in 29 seconds. A one-second mill cycle cuts that to 13. Enable JavaScript to edit the line, or watch the recorded shift below.', '八件原本要 29 秒才做完，把銑床週期調成一秒後，整批 13 秒就能完成。開啟 JavaScript 可以操作產線，也可以直接觀看下方的班次錄影。')}</p></noscript>
  </section>
  ${workshopComparison(l)}`
}
