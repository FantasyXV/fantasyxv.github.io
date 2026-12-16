import type { Lang } from '../content/profile'
import { switchLang } from './html'

export function timeline(l: Lang) {
  const t = switchLang(l)
  return `<div class="instrument" data-demo="line" hidden>
    <p>${t('Try a 120-second run with unlimited queue space. Cutting takes 6 seconds per part, inspection takes 8. How fast should assembly be?', '這條產線運作 120 秒，工站間的等候區不限容量。切割每件需要 6 秒，檢驗 8 秒，組裝速度由你決定。')}</p>
    <div class="chart">
      <div class="scale" aria-hidden="true"><span>${t('Seconds', '秒')}</span><div>${[0, 30, 60, 90, 120].map((i) => `<span>${i}</span>`).join('')}</div></div>
      ${[t('Cut', '切割'), t('Assemble', '組裝'), t('Inspect', '檢驗')].map((item) => `<div><span>${item}</span><svg data-timeline viewBox="0 0 600 34" preserveAspectRatio="none" aria-hidden="true"></svg><b></b></div>`).join('')}
    </div>
    <label>${t('Assembly time per part', '單件組裝時間')}<output></output><input type="range" min="3" max="15" value="11"></label>
    <label class="check"><input type="checkbox">${t('Pause assembly from 48 s to 68 s', '從第 48 秒到第 68 秒暫停組裝')}</label>
    <div class="readout" role="status" data-finished></div>
    </div>`
}
