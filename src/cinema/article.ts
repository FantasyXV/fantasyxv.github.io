import { icon, studyLink, switchLang } from '../html'
import type { Edition } from '../studies/page'
import { opening, end, minimum, receipt, seconds, source } from './edit'

export const studio: Edition = (l) => {
  const t = switchLang(l)
  const shots = opening(0),
    names = source(l)
  const replay = t('Back to the start', '回到開頭')
  const duration = seconds(end * 3)
  return {
    question: t('Cut a film at dusk', '剪一段暮色'),
    intro: t(
      'Choose a shot to trim it or change the framing. Use the arrows to reorder the three animations from the miniature cinema.',
      '點選鏡頭，改變取景或調整長度。用箭頭重新排列來自模型戲院的三幕原創動畫。',
    ),
    instrument: `<div class="cut-room">
   <div class="viewer">
     <div class="picture">
       <img data-negative src="/images/cinema/0a.webp" width="960" height="540" alt="${names[0][1]}">
       <canvas width="1280" height="720" data-preview-reel role="img" aria-label="${names[0][1]}" hidden></canvas>
       <button class="press-play" data-view aria-label="${t('Play film', '播放影片')}">${icon('play')}</button>
     </div>
     <div class="view-control">
       <button data-preview-start aria-label="${t('Play film', '播放影片')}">${icon('play')}</button>
       <button data-rewind title="${replay}" aria-label="${replay}">${icon('restart')}</button>
       <input type="range" min="0" max="126" value="0" step="1" data-needle aria-label="${t('Playhead', '播放位置')}">
       <span><output data-clock>0.0</output> / <span data-total>${duration}</span></span>
       <button data-audible aria-pressed="true" aria-label="${t('Piano', '鋼琴')}">${icon('audio')}</button>
     </div>
   </div>
   <div class="trim-room">
    <div class="editing-now">
      <h3><span data-position>01</span> <span data-current>${names[0][0]}</span></h3>
      <div>
       ${[t('Move shot earlier', '鏡頭往前移'), t('Move shot later', '鏡頭往後移')].map((label, i) => `<button data-order="${i ? 1 : -1}" title="${label}" aria-label="${label}">${icon(i ? 'arrow' : 'left')}</button>`).join('')}
      </div>
    </div>
    <div class="take-choice" role="group" aria-label="${t('Select a take', '選擇版本')}">
     ${[t('A · Wide', 'A · 全景'), t('B · Close', 'B · 近景')].map((s, i) => `<button data-lens="${i}" aria-pressed="${i === 0}"><img src="/images/cinema/0${i ? 'b' : 'a'}.webp" width="480" height="270" alt=""><span>${s}</span></button>`).join('')}
    </div>
    <div class="trim-tracks">
     ${[t('In', '入點'), t('Out', '出點')].map((s, k) => `<label>${s}<input type="range" min="${k ? minimum : 0}" max="${k ? end : end - minimum}" step="1" value="${k ? end : 0}" data-trim="${k}"><output>${seconds(k ? end : 0)}</output></label>`).join('')}
    </div>
    <div class="trim-bottom">
      <output data-length>${seconds(end)}</output>
      <button data-restore>${icon('reset')}${t('Reset cut', '重設剪輯')}</button>
    </div>
   </div>
   <div class="shot-strip" role="group" aria-label="${t('Choose a shot to edit', '選取要剪輯的鏡頭')}">
    ${shots
      .map(
        ({ id }) => `<button data-film-shot="${id}" aria-pressed="${id === 0}" draggable="true">
      <img width="480" height="270" src="/images/cinema/${id}a.webp" alt="" draggable="false">
      <span><b>0${id + 1} &nbsp; ${names[id][0]}</b><span>${seconds(end)}</span></span>
    </button>`,
      )
      .join('')}
   </div>
  </div>
  <div class="cut-bar">
    <button data-export class="btn primary">${icon('download')}${t('Export film', '輸出影片')}</button>
    <button data-png>${icon('camera')}${t('Save frame', '儲存畫面')}</button>
    ${studyLink(l, t('Copy edit link', '複製剪輯連結'))}
    <span class="cut-status" role="status" data-edit-status></span>
    <a data-cut-file hidden download>${icon('download')} <span></span></a>
  </div>
  <span class="sr" data-edit-live role="status"></span>`,
    method: `<section class="spread">
    <div class="reading">
     <h2>${t('Which take made the cut?', '最後用了哪一版？')}</h2>
     <p>${t('A single shot can have several generated takes. I wanted to be able to reopen a project and see exactly which frames made it into the film.', '同一個鏡頭可能生成好幾個版本。我希望重新打開專案時，可以立即查出成片用了哪個版本的哪一段。')}</p>
     <p>${t('I built a local studio that starts with a brief and shot list. It pairs each take with its source, asks for approval before a paid generation and keeps earlier exports when I change the cut. FFmpeg handles captions, transitions and the audio mix.', '我做的本機工作室從企劃和分鏡表開始，替每個版本保留素材來源。付費生成前要先確認，重剪後也保留舊成片。字幕、轉場和混音交給 FFmpeg。')}</p>
     <p>${t('This smaller editor draws each frame locally. Your edit list updates as you work. Copy its link to reopen the exact timing and framing.', '這個縮小版剪輯室在瀏覽器逐格繪製動畫。剪輯清單隨操作更新，複製連結就能再開啟同樣的時間點和取景。')}</p>
    </div>
    <div class="cut-log">
     <table>
      <caption>${t('Your edit list', '你的剪輯清單')}</caption>
      <thead><tr><th scope="col">№</th><th scope="col">${t('Take', '版本')}</th><th scope="col">${t('In', '入點')}</th><th scope="col">${t('Out', '出點')}</th><th scope="col">${t('Frames', '影格')}</th></tr></thead>
      <tbody data-receipt>${receipt(l, shots)}</tbody>
     </table>
     <div><span data-sound-label>${icon('music')} <span>${t('Salt Light', '鹽光')}</span></span> <span>30 fps &nbsp;·&nbsp; <b data-log-time>${duration}</b></span></div>
     <p>${t('Video export uses your browser’s encoder. Save a still or share the cut if video encoding is unavailable.', '影片輸出使用瀏覽器的編碼器。若裝置無法編碼，也可以儲存單格或分享剪輯連結。')}</p>
     <a class="roll-license" href="/mediabunny-LICENSE.txt">Mediabunny · MPL 2.0</a>
    </div>
   </section>`,
  }
}
