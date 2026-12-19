import { tones } from '../../content/demos'
import type { Lang } from '../../content/profile'
import { icon, outside, switchLang } from '../html'
import { tonePath } from '../models'
import { cassette } from './cassette'

export function listeningRoom(l: Lang) {
  const t = switchLang(l)
  return `<dialog id="listen" class="ear-room" aria-labelledby="ear-question" aria-describedby="ear-feedback">
   <button class="dismiss" aria-label="${t('Close', '關閉')}">${icon('close')}</button>
   <div class="language-lab">
     <div class="deck">
       <div class="track-head">
         <strong>${t('Track', '音軌')}</strong>
         <div class="listen-tracks" role="group" aria-label="${t('Review a recording', '複習音檔')}">
          ${tones.map((_, i) => `<button data-track="${i}" disabled>0${i + 1}</button>`).join('')}
         </div>
       </div>
       <div class="tape-slot">${cassette}</div>
       <div class="listen-controls">
         <button data-hear-clip>${icon('play')}<span>${t('Play sound', '播放錄音')}</span></button>
         <svg class="meter-bars" viewBox="0 0 173 29" aria-hidden="true">
          ${Array.from({ length: 19 }, (_, i) => `<rect data-meter="${i}" x="${9 * i}" width="6" y="2" height="25" rx="1"/>`).join('')}
         </svg>
       </div>
       <div class="voice-by">${outside('https://commons.wikimedia.org/wiki/File:FourMandarinTones.ogg', t('Voice by Wolfdog', 'Wolfdog 錄製'))}</div>
     </div>
     <div class="answer-paper paper">
       <h2 id="ear-question" aria-live="polite">${t('What did you hear?', '你聽到哪個字？')}</h2>
       <div class="tone-answers" role="group" aria-label="${t('Choose one word', '選一個字')}">
        ${tones
          .map(
            (tone, i) => `<button data-answer="${i}" disabled aria-keyshortcuts="${i + 1}">
          <kbd>${i + 1}</kbd><span lang="zh-Hant">${tone.han}</span>
          <span lang="zh-Latn">${tone.pinyin}</span>
          <svg class="answer-line" viewBox="0 16 384 160" aria-hidden="true"><path d="${tonePath(tone.hz)}"/></svg>
          <span>${tone.gloss[l]}</span>
          <span class="choice-mark" aria-hidden="true">${icon('audio')}</span>
        </button>`,
          )
          .join('')}
       </div>
       <div class="answer-foot">
        <p role="status" id="ear-feedback"></p>
        <button data-next-clip hidden></button>
       </div>
     </div>
   </div>
  </dialog>`
}
