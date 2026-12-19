import { phrases } from '../../content/mandarin'
import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'

function meter() {
  const xy = (db: number, radius: number) => {
    const a = ((52 + (db * 104) / 36) * Math.PI) / 180
    return [(150 + radius * Math.sin(a)).toFixed(2), (198 - radius * Math.cos(a)).toFixed(2)]
  }
  const ticks = Array.from({ length: 37 }, (_, i) => {
    const v = i - 36
    const label = !(v % 6)
    const [x, y] = xy(v, 170)
    return `<path d="M${xy(v, 148)}L${xy(v, label ? 158 : 153)}" fill="none" stroke="currentColor" stroke-width="${label ? 2 : 1.45}"${v > -6 ? ' class="hot"' : ''}/>
  ${label ? `<text x="${x}" y="${y}" dy=".35em">${v}</text>` : ''}`
  }).join('')
  return `<svg class="booth-vu" aria-hidden="true" viewBox="0 0 300 130">
   <g fill="currentColor" font-size="14" font-weight="725" text-anchor="middle">
     <path d="M${xy(-36, 148)}A148 148 0 0 1 ${xy(0, 148)}" fill="none" stroke="currentColor" opacity=".6"/>
     <path d="M${xy(-6, 148)}A148 148 0 0 1 ${xy(0, 148)}" fill="none" stroke-width="4" class="hot"/>
     ${ticks}
     <text x="150" y="85" font-size="17">dBFS</text>
   </g>
    <path class="booth-needle" d="M148 200L149.4 40H150.6L152 200Z" fill="currentColor"/>
    <path d="M98 137V126Q150 113 202 126V137Z" fill="currentColor"/>
 </svg>`
}
export function booth(l: Lang) {
  const t = switchLang(l)
  return `<dialog id="practice" class="booth" aria-labelledby="practice-name">
  <div class="booth-body">
   <div class="paper booth-copy">
    <h2 id="practice-name">${t('Say it in pinyin', '看著拼音說')}</h2>
    <button type="button" class="dismiss" aria-label="${t('Close and clear audio', '關閉並清除錄音')}">${icon('close')}</button>
    <p>${t('Listen, then read any line aloud. You don’t need to know the characters.', '先聽示範，再看拼音念。任選一句，不必先告訴程式。')}</p>
    <div class="booth-script">
     ${phrases
       .map(
         (p, i) => `<button type="button" data-line-audio="${i}" disabled>
      <span class="sr">${t('Play', '播放')}</span>
      <span><b lang="zh-Latn">${p.pinyin
        .split(' ')
        .map((word) => `<span>${word}</span>`)
        .join(' ')}</b><span>${p.gloss[l]}</span></span>
      ${icon('audio')}${icon('stop')}
     </button>`,
       )
       .join('')}
    </div>
    <p class="booth-method">${t('I built this four-line demo with 96 synthetic examples. It can mishear you. It doesn’t grade your accent.', '我為這個網頁做了四句話的練習，用 96 個合成範例比對。結果可能有誤，不會替口音打分數。')}</p>
   </div>
   <div class="booth-console">
    <div class="head-unit" aria-hidden="true"><div class="booth-scene"><div class="meter-case">${meter()}</div></div></div>
    <div class="booth-panel">
     <div class="booth-signal" aria-hidden="true">
      <svg viewBox="0 0 440 52" preserveAspectRatio="none">
        <path stroke="currentColor" d="M0 26H440" opacity=".44"/>
        <path data-levels stroke="currentColor" stroke-width="2" fill="none"/>
        <path data-tape-head d="M0 0V52" stroke="var(--lamp)" stroke-width="2" opacity="0"/>
      </svg>
     </div>
     <div class="booth-answer" aria-live="polite" aria-atomic="true">
      <span data-label></span>
      <strong lang="zh-Hant" data-matched></strong>
      <span data-caption></span>
     </div>
     <div class="booth-controls">
      <button type="button" data-record disabled>${icon('mic')}<span>${t('Use mic', '開始錄音')}</span></button>
      <button type="button" data-surprise disabled>${icon('play')}<span>${t('Try a sample', '用合成語音試試')}</span></button>
     </div>
     <div class="booth-listen" hidden>
      <button type="button" data-own>${icon('audio')}<span></span></button>
      <button type="button" data-pair>${icon('arrow')}${t('Explore this line', '看這句的辨識過程')}</button>
     </div>
     <p class="booth-privacy">${t('6 seconds max. Audio stays in this tab. Closing the exercise clears it.', '一次最多 6 秒。聲音只留在本分頁，關閉練習即清除。')}</p>
    </div>
   </div>
  </div></dialog>`
}
