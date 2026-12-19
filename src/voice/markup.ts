import { tones } from '../../content/demos'
import { type Lang } from '../../content/profile'
import { icon, outside, switchLang } from '../html'
import { brush, curve, guide, ceiling, floor } from './plot'
import { tonePath } from '../models'
import { tapeMark } from './cassette'
import { listeningRoom } from './answer-sheet'

export function voiceLab(l: Lang) {
  const t = switchLang(l)
  const initial = tones[2]
  const path = guide(initial.hz)
  return `<section id="demo" class="voice-lab" aria-labelledby="voice-heading">
    <div class="voice-heading">
      <h2 id="voice-heading">${t('One syllable, four meanings', '一個音節，四種意思')}</h2>
      <div><p>${t('Listen to the same syllable in four tones. Draw the shape you hear, then play it back as a note.', '同一個「ㄇㄚ」，換個聲調就換了意思。聽完範例，畫出你聽見的音高，再把線條播放成旋律。')}</p>
      <a class="ear-link" href="#listen" hidden aria-haspopup="dialog">${tapeMark}<span>${t('Test your ear', '聽力小測驗')}</span>${icon('arrow')}</a></div>
    </div>
    <div class="voice-stage paper">
      <div class="syllables" role="group" aria-label="${t('Choose a tone', '選擇聲調')}">
        ${tones
          .map(
            (
              tone,
              i,
            ) => `<button disabled data-tone="${i}" aria-pressed="${i === 2}" aria-label="${tone.han} · ${tone.pinyin} · ${tone.gloss[l]}">
          <span lang="zh-Latn">${tone.pinyin}</span><svg aria-hidden="true" viewBox="0 16 384 160"><path d="${tonePath(tone.hz)}"/></svg>
        </button>`,
          )
          .join('')}
      </div>
      <div class="voice-display">
        <div class="word">
          <div class="character"><b data-han lang="zh-Hant">${initial.han}</b><span class="tone-stamp" lang="zh-Hant" aria-hidden="true">三聲</span></div>
          <div><span class="word-pinyin" lang="zh-Latn">${initial.pinyin}</span>
          <span data-meaning>${initial.gloss[l]}</span></div>
        </div>
        <div class="pitch-paper">
          <div class="pitch-key"><span data-tone-result aria-live="polite">${initial.shape[l]}</span>
            <span data-my-line hidden>${t('Your line', '你的線條')}</span>
            <span class="mic-timer" hidden></span>
          </div>
          <div class="pitch-stage">
            <span>${t('High', '高')}</span>
            <span>${t('Low', '低')}</span>
            <svg class="pitch-guide" viewBox="0 0 720 280" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="brush-ink"><stop stop-color="var(--line)" stop-opacity=".25"/><stop offset=".55" stop-color="var(--line)"/><stop offset="1" stop-color="var(--line)" stop-opacity=".2"/></linearGradient>
              </defs>
              <path class="music-rules" d="M10 10H710M10 75H710M10 140H710M10 205H710M10 270H710"/>
              <path class="music-bars" d="M10 10V270M185 10V270M360 10V270M535 10V270M710 10V270"/>
              <path class="ink-brush" stroke="url(#brush-ink)" d="${brush(path)}"/>
              <path data-tone-guide d="${curve(path)}"/>
              <path data-sketch/>
              <path data-live-wave transform="translate(10 233) scale(2 1)"/>
              <circle data-heard r="8" hidden/>
              <circle data-edit-point r="10" hidden/>
            </svg>
            <div class="pitch-input" hidden tabindex="0" role="slider" aria-orientation="vertical" aria-label="${t('Adjust pitch', '調整音高')}" aria-valuemin="${floor}" aria-valuemax="${ceiling}" aria-valuenow="175" aria-describedby="draw-help"></div>
          </div>
        </div>
      </div>
      <div class="voice-actions" hidden>
        <div>
          <button type="button" class="listen" data-listen>${icon('audio')} <span>${t('Hear <span lang="zh-Latn">mǎ</span>', '聽「<span>馬</span>」')}</span></button>
          <button type="button" data-sound>${icon('sound')} <span>${t('Play pitch', '播放音高')}</span></button>
        </div>
        <div>
          <button type="button" data-sketch-mode aria-pressed="false">${icon('edit')} <span>${t('Draw', '畫線')}</span></button>
          <button type="button" data-mic aria-pressed="false" aria-describedby="mic-privacy">${icon('mic')} <span>${t('Use mic', '麥克風')}</span></button>
          <button type="button" data-clear disabled title="${t('Clear your line', '清除線條')}" aria-label="${t('Clear your line', '清除線條')}">${icon('reset')}</button>
        </div>
      </div>
      <div class="voice-foot">
        <p id="draw-help" hidden>${t('Drag across the graph, or use ← → to move and ↑ ↓ to change pitch.', '在圖上拖曳畫線。也可以用 ← → 移動、↑ ↓ 改變音高。')}</p>
        <p class="listen-result" role="status"></p>
        <p id="mic-privacy">${t('Optional mic · 3 seconds, processed here. No audio is saved or sent.', '麥克風可自由選用，只在瀏覽器內分析 3 秒，不儲存或上傳聲音。')}</p>
      </div>
    </div>
    <div class="voice-notes"><p class="voice-note">${t('The blue line shows a single tone in isolation. I made this web exercise to explain pitch. Our research system analyzes whole sentences.', '我為網頁做了這個音高練習。藍線是單獨念一個字時的聲調示意。下方介紹的研究系統則會用訓練好的模型分析整句話。')}</p>
    <p id="audio-source">${t('Audio from', '聲音取自')} ${outside('https://commons.wikimedia.org/wiki/File:FourMandarinTones.ogg', 'FourMandarinTones')} ${t('by Wolfdog. Four excerpts, mono MP3, +1 dB. Licensed under', '（Wolfdog 錄製），分四段播放，轉成單聲道 MP3，音量增加 1 dB。授權為')} ${outside('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}</p></div>
  </section>${listeningRoom(l)}`
}
