import { switchLang, icon, studyLink } from '../html'
import type { Lang } from '../../content/profile'
import { sample, width, height, zone, half } from './geometry'

export function testBench(l: Lang) {
  const t = switchLang(l)
  const views = [t('Overhead', '俯視'), t('Tilt view', '斜視')]
  const axes = [
    ['x', t('Horizontal', '左右'), 76, sample.x],
    ['y', t('Vertical', '上下'), 38, sample.y],
    ['angle', t('Rotation', '旋轉'), 45, sample.angle],
  ] as const
  const rules = [t('Center inside', '中心在區內'), t('All corners inside', '四個角都在區內')]
  const run = [t('Run center rule', '看中心'), t('Run corner rule', '看四個角')]
  const reset = t('Reset placement', '重設位置')
  return `<section id="demo" class="inspection">
  <div class="inspection-head">
    <h2>${t('Is the block in?', '積木放進去了嗎？')}</h2>
    <p>${t('Drag the 28 mm block onto the 56 mm target. Turn it and watch the two rules disagree.', '把邊長 28 mm 的積木移進邊長 56 mm 的目標區。轉動積木，比較兩種規則的判斷。')}</p>
  </div>
  <div class="inspection-body">
    <div class="bench">
      <div class="bench-scene">
       <canvas hidden aria-hidden="true"></canvas>
       <svg class="target" role="img" aria-label="${t('Square target and a movable block. You can also use the sliders below.', '方形目標和可拖曳的積木，亦可使用下方滑桿調整。')}" viewBox="${-width / 2} ${-height / 2} ${width} ${height}" width="1000" height="660">
        <defs>
         <pattern id="beyond" width="3" height="3" patternUnits="userSpaceOnUse">
          <rect width="3" height="3" fill="#8b2309" fill-opacity=".48"/>
          <path d="M-1 1L1-1M0 3L3 0M2 4L4 2" stroke="#fff4c9" stroke-width=".53"/>
         </pattern>
         <clipPath id="outer"><path clip-rule="evenodd" data-bounds d=""/></clipPath>
         <pattern width="10" height="10" x="0" y="0" patternUnits="userSpaceOnUse" id="calibration"><path stroke-width=".24" class="ruler-line" d="M0 10V0H10M4 5H6M5 4V6"/></pattern>
         <linearGradient x1="0" y1="0" x2="1" y2="1" id="plastic"><stop offset="0" stop-color="#ffb04e"/><stop offset="1" stop-color="#ed4409"/></linearGradient>
        </defs>
        <g data-drawing>
        <rect x="-100" y="-66" width="200" height="132" fill="url(#calibration)"/>
        <g class="site-target">
          <rect x="${-zone}" y="${-zone}" width="${2 * zone}" height="${2 * zone}" stroke-width=".62"/>
          <path d="M-28-20v-8h8M28-20v-8h-8M28 20v8h-8M-28 20v8h8M-5 0H5M0-5V5" stroke-width="1.1" fill="none"/>
        </g>
        <g data-block transform="translate(${sample.x} ${sample.y})">
          <rect x="${-half + 1}" y="${-half + 2}" width="28" height="28" rx="1.3" class="block-shadow"/>
          <rect x="${-half}" y="${-half}" width="28" height="28" rx="1.3" fill="url(#plastic)" stroke="#ffc277" stroke-width=".4"/>
          <path d="M-9-5v-4h4m10 0h4v4M9 5v4H5m-10 0h-4V5M-4 0H4M0-4V4" stroke="white" stroke-width=".55" fill="none"/>
          <circle r="1.4" fill="#27313d"/>
        </g>
        </g>
        <g data-footprint>
          <path data-overhang clip-path="url(#outer)" fill="url(#beyond)" d=""/>
          <path data-hint class="guide-line" d=""/>
          <path data-print d=""/>
          <g data-corners></g>
        </g>
       </svg>
      </div>
      <div class="bench-toolbar" inert>
       <div class="camera-selector" role="group" aria-label="${t('Camera view', '觀看角度')}" hidden>${views.map((v, i) => `<button data-view-angle="${i}" aria-pressed="${i === 0}">${icon(i ? 'cube' : 'plan')}${v}</button>`).join('')}</div>
       <button data-recenter title="${reset}" aria-label="${reset}">${icon('reset')}</button>
      </div>
    </div>
    <div class="inspect-console">
      <div class="verdict" role="status" aria-atomic="true">
       <p data-measure>${t('4 mm over the line', '超出邊界 4 mm')}</p>
       ${rules.map((rule, i) => `<div><span>${rule}</span><b class="${i ? '' : 'yes'}">${i ? t('No', '否') : t('Yes', '是')}</b></div>`).join('')}
      </div>
      <div class="position" inert>${axes.map(([key, label, limit, value]) => `<label for="move-${key}">${label} <output for="move-${key}"></output><input id="move-${key}" data-axis="${key}" type="range" min="${-limit}" max="${limit}" value="${value}"></label>`).join('')}</div>
    </div>
    <div class="trial-band" inert>
     <div>
      <strong>${t('Where would each rule stop?', '兩種規則會在哪裡停下？')}</strong>
      <p data-trial-note role="status"></p>
     </div>
     <div class="trial-actions">${run.map((s, i) => `<button data-trial="${i}">${icon('play')}${s}</button>`).join('')}</div>
    </div>
  </div>
   <div class="demo-caption">
     <p class="lab-credit" data-render-status>${t('Stripes mark the overhang. This illustration uses geometry alone. All measurements come from the drawing.', '斜線標出積木底面超過目標的部分。本例只使用幾何規則，所有數字都來自圖面。')}</p>
     ${studyLink(l, t('Copy placement link', '複製積木位置連結'))}
   </div>
 </section>`
}
