import type { Lang } from '../../content/profile'
import { icon, switchLang, studyLink } from '../html'
import { localRun } from '../code/command'
import { generate } from './geometry'
import { sheet } from './sheet'

function tool(name: string, command: string, glyph: Parameters<typeof icon>[0]) {
  return `<button type="button" data-tool="${command}" title="${name}" aria-label="${name}">${icon(glyph)}</button>`
}

export function planEditor(l: Lang) {
  const t = switchLang(l)
  return `<section class="plan-lab" id="demo" aria-labelledby="plan-title">
    <div class="plan-heading">
      <h2 id="plan-title">${t('Will the cart fit?', '搬運車過得去嗎？')}</h2>
      <p>${t('Run a 1.8 m cart down the center. Move a machine and test again. How much of the marked aisle can the cart use?', '讓 1.8 公尺寬的搬運車沿中線直走。移動機台再試一次，標線內實際能通行的寬度有多少？')}</p>
    </div>
    <div class="draft">
      <div class="draft-tools" inert>
        <div class="projection" role="group" aria-label="${t('Camera', '視角')}">
          <button data-plan-view="flat" aria-pressed="true">${icon('plan')}<span>${t('Plan', '平面')}</span></button>
          <button data-plan-view="solid" aria-pressed="false">${icon('cube')}<span>3D</span></button>
        </div>
        <div class="history-tools">
          ${tool(t('Undo', '復原'), 'undo', 'undo')}
          ${tool(t('Redo', '重做'), 'redo', 'redo')}
          ${tool(t('Reset drawing', '重設圖面'), 'reset', 'reset')}
        </div>
        <button data-dxf>${icon('download')} <span>${t('Export DXF', '匯出 DXF')}</span></button>
      </div>
      <div class="draft-display">
        <div class="blueprint">
          ${sheet(l, generate(300), 6)}
          <canvas class="floor-view" aria-label="${t('3D preview. Drag a machine to move it. Drag empty space to rotate.', '3D 預覽。拖曳機台可移動，拖曳空白處可旋轉視角。')}" hidden></canvas>
          <span class="locator" aria-hidden="true" hidden></span>
          <div class="camera-buttons" hidden>
            ${tool(t('Rotate view left', '視角向左轉'), 'orbit-left', 'left')}
            ${tool(t('Rotate view right', '視角向右轉'), 'orbit-right', 'arrow')}
          </div>
        </div>
        <div class="draft-test" inert>
          <button type="button" data-cart>${icon('play')} <span>${t('Run cart', '測試通行')}</span></button>
          <p data-plan role="status"></p>
        </div>
      </div>
      <div class="draft-side paper" inert>
        <div class="draft-request">
          <label for="passage">${t('“Leave a center aisle of', '「中間留出')} <output for="passage">3.0 m</output>${t('.”', ' 的通道。」')}</label>
          <input id="passage" type="range" min="1" max="6" step="0.1" value="3" dir="ltr">
          <p>${t('Moving the slider rearranges the machines. Undo restores your edits.', '拖動滑桿會重新排列機台。按復原可回到上一步。')}</p>
        </div>
        <div class="draft-selection">
          <div>
            <label for="station">${t('Machine', '機台')}</label><select id="station"></select>
            <button type="button" data-rotate-piece title="${t('Rotate 90° clockwise (R)', '順時針旋轉 90°（R）')}">${icon('turn')}<span>${t('Rotate', '旋轉')}</span></button>
          </div>
          <p data-coordinates></p>
          <div class="nudge" role="group" aria-label="${t('Move 10 cm', '移動 10 公分')}">
            ${tool(t('Left 10 cm', '向左 10 公分'), 'left', 'left')}
            ${tool(t('Up 10 cm', '向上 10 公分'), 'up', 'up')}
            ${tool(t('Down 10 cm', '向下 10 公分'), 'down', 'down')}
            ${tool(t('Right 10 cm', '向右 10 公分'), 'right', 'arrow')}
          </div>
          <div class="change-count">
            <button type="button" data-add>${icon('plus')} ${t('Add', '新增')}</button>
            <button type="button" data-remove>${icon('minus')} ${t('Remove', '移除')}</button>
          </div>
        </div>
        <div class="draft-check">
          <div><strong data-count></strong><span data-check></span></div>
          <button data-repair></button>
        </div>
      </div>
    </div>
    <div class="demo-caption">
      <p class="lab-credit">${t('This web demo uses fixed rules and a fictional room. The desktop version uses a language model to propose settings. DXF units are millimetres.', '此處使用虛構廠房，以固定規則將需求轉為圖面。我的桌面版工具會由語言模型提出設定，再交給使用者確認。DXF 圖面單位為毫米。')}</p>
      ${studyLink(l, t('Copy drawing link', '複製圖面連結'))}
    </div>
    ${localRun(l, 'layout', t('Check this drawing with Node.js', '用 Node.js 檢查這張圖'), t('Run this in the layout checker folder to measure the same path. The command includes every machine’s position and angle.', '在配置檢查器的資料夾內執行，重算這條通道的淨寬。指令會保留每台機台的位置與角度。'))}
  </section>`
}
