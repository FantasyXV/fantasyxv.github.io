import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'
import { noteName, durationOf, nocturne, contours } from './score'

const letters = 'Z1X2CV3B4N5MAWSEDFTGYHUJK'

export function piano(l: Lang) {
  const t = switchLang(l)
  const phraseNames = [
    t('Level', '第一聲，平'),
    t('Rising', '第二聲，升'),
    t('Dipping', '第三聲，先降後升'),
    t('Falling', '第四聲，降'),
  ]
  return `<dialog class="piano" id="piano" aria-labelledby="piano-title">
  <button class="dismiss" aria-label="${t('Close', '關閉')}">${icon('close')}</button>
  <div class="concert">
   <div class="xinyi" aria-hidden="true">
     <img src="/images/taipei-nocturne.webp" width="2172" height="724" alt="" loading="lazy">
     <svg viewBox="0 0 2172 724"></svg>
   </div>
   <div class="concert-title">
    <h2 id="piano-title">${t('Taipei in Four Tones', '臺北四聲')}</h2>
    <p>${t('A piano étude built on the four tones of Mandarin.', '把國語四聲的高低起伏，寫成一首鋼琴小品。')}</p>
    <div class="concert-switch">
     <button data-score aria-pressed="false">${icon('play')}<span>${t('Play étude', '播放小品')}</span><span data-elapsed>0:${Math.ceil(durationOf(nocturne))}</span></button>
     <button data-sheet aria-controls="score" aria-expanded="false">${icon('pages')} <span>${t('Sheet music', '看樂譜')}</span></button>
    </div>
   </div>
   <div class="phrases" role="group" aria-label="${t('Play a phrase', '播放樂句')}">
   ${contours.map(([word, d], i) => `<button data-phrase="${i}" aria-pressed="false" aria-label="${word} · ${phraseNames[i]}" title="${phraseNames[i]}"><span lang="zh-Latn">${word}</span><svg aria-hidden="true" viewBox="0 0 40 20"><path d="${d}"/></svg></button>`).join('')}
   </div>
  </div>
  <div class="paper manuscript" id="score" tabindex="-1" hidden>
    <div class="score-line">
      <span>${t('Tap a bar', '點選小節試聽')}</span>
      <div class="page-turn" hidden>
        <button data-earlier aria-label="${t('Previous bars', '上一頁樂譜')}">${icon('left')}</button>
        <span data-folio aria-live="polite"></span>
        <button data-later aria-label="${t('Next bars', '下一頁樂譜')}">${icon('arrow')}</button>
      </div>
      <a download href="/documents/Taipei-in-Four-Tones.pdf" aria-label="${t('Download the score as PDF', '下載樂譜 PDF')}">${icon('download')} PDF</a>
    </div>
    <div class="systems" role="group" aria-label="${t('Play one bar of the étude', '單獨播放小品中的一個小節')}"></div>
  </div>
  <div class="piano-rail">
   <div class="register">
    <button data-transpose="-1" aria-label="${t('One octave lower', '降低八度')}">${icon('minus')}</button><span data-range></span>
    <button data-transpose="1" aria-label="${t('One octave higher', '升高八度')}">${icon('plus')}</button>
   </div>
   <div class="takes">
    <button data-record><i aria-hidden="true"></i>${t('Record keys', '錄下琴鍵')}</button>
    <button data-listen hidden>${icon('play')}<span>${t('Play back', '回放')}</span></button>
    <button data-new-take hidden aria-label="${t('Clear take', '清除錄製')}">${icon('clear')}</button>
   </div>
  </div>
  <div class="keys" role="group" aria-label="${t('Piano keys', '鋼琴鍵')}" aria-describedby="key-guide">
   ${[...letters]
     .map((key, i) => {
       const note = noteName(i + 48)
       return `<button data-note="${i - 12}" aria-label="${note} · ${key}" aria-keyshortcuts="${key}" class="${note.includes('♯') ? 'sharp' : 'natural'} ${i < 12 ? 'lower' : ''}"><kbd>${key}</kbd><span>${note.split('♯')[0][0]}</span></button>`
     })
     .join('')}
  </div>
  <div class="piano-foot"><div><span id="key-guide">${t('Tap keys or play the marked letters and numbers.', '點選琴鍵，或按電腦鍵盤上的字母與數字。')}</span>
    <span role="status"></span></div>
    <a download data-midi>${icon('download')} <span>${t('Étude MIDI', '小品 MIDI')}</span></a>
  </div>
 </dialog>`
}
