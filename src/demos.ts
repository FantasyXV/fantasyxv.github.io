import type { Lang } from '../content/profile'
import { switchLang } from './html'

export function timeline(l: Lang) {
  const t = switchLang(l)
  const heading = t('Find the bottleneck', '找出瓶頸')
  const description = t(
    'Run a fictional 120-second line. Cutting takes 6 seconds, inspection takes 8. Change the time spent on assembly. Each bar is time spent working on a part.',
    '這條示範產線跑 120 秒。切割要 6 秒，檢驗要 8 秒，組裝時間由你決定。每一段色條都代表加工一件零件的時間。',
  )
  const body = `<div class="chart">${[t('Cut', '切割'), t('Assemble', '組裝'), t('Inspect', '檢驗')].map((item) => `<div><span>${item}</span><svg data-timeline viewBox="0 0 600 34" preserveAspectRatio="none" aria-hidden="true"></svg><b></b></div>`).join('')}</div>
    <label>${t('Assembly time per part', '單件組裝時間')}<output></output><input type="range" min="3" max="15" value="11"></label>
    <label class="check"><input type="checkbox">${t('Stop assembly for 20 seconds', '讓組裝站停機 20 秒')}</label>
    <div class="readout" role="status" data-finished></div>`
  return `<section id="timeline" class="lab" data-demo="line" hidden><div class="instructions">
   <h2>${heading}</h2><p>${description}</p></div><div class="instrument">${body}</div></section>`
}
