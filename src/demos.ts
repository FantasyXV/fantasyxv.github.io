import { tones, perspectives } from '../content/demos'
import type { Lang } from '../content/profile'
import { icon, switchLang } from './html'
import { tonePath } from './models'

const grid = `<defs><pattern id="dots" x="0" y="0" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".95" fill="#52565c"/></pattern></defs><rect width="100%" height="100%" fill="url(#dots)"/>`
export function lab(l: Lang, kind: string) {
  const t = switchLang(l)
  let heading = '',
    description = '',
    body = ''
  if (kind === 'tones') {
    heading = t('One syllable, four meanings', '同一個音，四種意思')
    description = t(
      'Try saying “horse.” Choose a tone to compare its pitch with mǎ. The dashed curve is the target. The sound is a synthesized pitch cue.',
      '試著念「馬」。選一個聲調，對照代表目標音的虛線。按下播放，可以聽到合成的音高走向。',
    )
    body = `<div class="tone-display"><div><strong data-han lang="zh-Hant">麻</strong><span data-meaning>${tones[1].gloss[l]}</span></div>
    <svg viewBox="0 0 384 185" role="img" aria-label="${t('Selected tone and the target dipping tone', '所選聲調與第三聲的曲線')}">
    ${grid}<path class="trace" d="${tonePath(tones[2].hz)}"/><path class="chosen" d="${tonePath(tones[1].hz)}"/><circle data-marker cx="12" cy="100" r="7"/></svg></div>
    <div class="choices">${tones.map((tone, i) => `<button data-tone="${i}" aria-pressed="${i === 1}" lang="zh-Latn">${tone.pinyin}</button>`).join('')}</div>
    <div class="readout"><span data-tone-result role="status"></span><button class="btn" data-sound>${icon('audio')} ${t('Play tone', '播放音高')}</button></div>`
  } else if (kind === 'robot') {
    heading = t('Is the block in?', '積木放進去了嗎？')
    description = t(
      'Slide the block. One rule checks its center. The other checks every edge. Both use the same image. This is a geometric illustration.',
      '移動積木，看看兩套規則怎麼判斷。同一個畫面，一套看中心，另一套看所有邊緣。這是幾何示意。',
    )
    body = `<svg class="target" viewBox="0 0 600 242" aria-hidden="true">${grid}
    <rect x="216" y="37" width="168" height="168" rx="5" class="zone"/>
    <path d="M40 121H560M300 15V228" stroke="#a1a3aa" stroke-dasharray="4 6"/>
    <g data-block transform="translate(354 121)"><rect x="-42" y="-42" width="84" height="84" rx="7" fill="#ff804c"/>
      <path d="M-40 34H40M-37 -39H37" stroke="#ffeace" opacity=".6" stroke-width="2"/>
      <circle r="6" fill="#101113"/><path d="M-28 0h-32m10-9-10 9 10 9M28 0h32M50 -9l10 9-10 9" stroke="#fff" stroke-width="3" fill="none"/>
    </g></svg>
    <label>${t('Offset from target center', '與目標中心的距離')}<output></output><input type="range" min="-76" max="76" value="18" dir="ltr"></label>
    <div class="verdict" role="status"><span>${t('Center inside', '中心在區內')} <b></b></span><span>${t('Entire block inside', '整塊在區內')} <b></b></span></div>`
  } else if (kind === 'line') {
    heading = t('Find the bottleneck', '找出瓶頸')
    description = t(
      'Run a fictional 120-second line. Cutting takes 6 seconds, inspection takes 8. Change the time spent on assembly. Each bar is time spent working on a part.',
      '這條示範產線跑 120 秒。切割要 6 秒，檢驗要 8 秒，組裝時間由你決定。每一段色條都代表加工一件零件的時間。',
    )
    body = `<div class="chart">${[t('Cut', '切割'), t('Assemble', '組裝'), t('Inspect', '檢驗')].map((item) => `<div><span>${item}</span><svg data-timeline viewBox="0 0 600 34" preserveAspectRatio="none" aria-hidden="true"></svg><b></b></div>`).join('')}</div>
    <label>${t('Assembly time per part', '單件組裝時間')}<output></output><input type="range" min="3" max="15" value="11"></label>
    <label class="check"><input type="checkbox">${t('Stop assembly for 20 seconds', '讓組裝站停機 20 秒')}</label>
    <div class="readout" role="status" data-finished></div>`
  } else if (kind === 'plan') {
    heading = t('Make room for an aisle', '留一條通道')
    description = t(
      'Try a 12 m wide room with 2 m machines on either side. Each column holds three machines. This example sets a minimum aisle width of 1.8 m.',
      '一間 12 公尺寬的示範廠房，通道兩側擺放 2 公尺寬的機台，每列放三台。此範例設定通道至少要留 1.8 公尺。',
    )
    body = `<svg viewBox="0 0 600 310" class="floorplan" aria-hidden="true">${grid}
    <rect x="12" y="15" width="576" height="280" fill="none" stroke="#ddd" stroke-width="2"/>
    <rect data-lane y="16" height="278" class="zone"/><path d="M300 35V275" stroke="#ddd" stroke-width="2" stroke-dasharray="9 8"/>
    <g data-machines></g></svg>
    <label>${t('Aisle width', '通道寬度')}<output></output><input type="range" min="1" max="6" step=".1" value="3"></label>
    <div class="readout" role="status" data-plan></div>`
  } else if (kind === 'memory') {
    heading = t('Who remembers the basket?', '誰還記得那只籃子？')
    description = t(
      'Switch between three residents after a visit to the bakery. This is a scripted example of who keeps a memory and how it could change a plan.',
      '切換三位居民的視角，看看麵包店前發生的事，如何改變隔天的行程。這段記憶示範使用預先撰寫的情境。',
    )
    body = `<div class="choices">${perspectives.map((p, i) => `<button data-person="${i}" aria-pressed="${i === 0}">${p.name[l]}</button>`).join('')}</div>
    <div class="memory" aria-live="polite"><p class="mono">${t('Firsthand memory', '親身經歷')}</p><blockquote></blockquote><p class="mono">${t('Next decision', '接下來的決定')}</p><p data-choice></p></div>`
  } else return ''
  return `<section id="${kind === 'line' ? 'timeline' : 'demo'}" class="lab" data-demo="${kind}" hidden><div class="instructions">
   <h2>${heading}</h2><p>${description}</p></div><div class="instrument">${body}</div></section>`
}
