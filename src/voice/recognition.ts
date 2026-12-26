import { sentenceFilm } from './story'
import { booth } from './booth-sheet'
import { phrases, speechSource, type Phrase } from '../../content/mandarin'
import { type Lang } from '../../content/profile'
import { runs, air } from '../../content/recognition-runs'
import { icon, outside, switchLang, studyLink } from '../html'

const inkRing = `<svg class="ink-ring" viewBox="0 0 125 122" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">
  <path stroke-width="2.7" d="M96 11C50-4 4 20 7 65c3 41 49 57 81 45 33-12 42-53 18-84C88 3 53 1 32 17"/>
  <path stroke-width="1.35" d="M84 9C42-2 6 27 4 60s30 60 66 55c27-3 42-18 49-40M102 24C90 12 82 7 62 6"/>
  <path stroke-width="1" d="M25 24C7 40 3 66 17 87M52 116C66 121 87 114 102 103"/>
</svg>`
const arrow = `<svg aria-hidden="true" width="60" height="24" viewBox="0 0 66 25" stroke="currentColor" stroke-linecap="round" fill="none" stroke-width="2">
<path d="M2 14Q28 11 61 12M46 3Q58 11 63 12Q56 13 47 22"/></svg>`

// Equal-width columns show syllables at different lengths. Each waveform
// preserves the amplitude envelope of *that* segment within its column.
export function envelope(wave: string) {
  const chart = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
  const bars = Array.from(wave, (key, i) => {
    const h = Math.max(1, chart.indexOf(key))
    return 'M' + (2 + 4 * i) + ' ' + -h + 'v' + 2 * h
  }).join('')
  return `<svg viewBox="0 -66 ${wave.length * 4} 132" preserveAspectRatio="none" class="asr-wave" aria-hidden="true"><path d="${bars}" stroke="currentColor" stroke-width="2.6" fill="none"/></svg>`
}
export function script(l: Lang, p: Phrase) {
  const t = switchLang(l)
  const rec = runs[p.key]
  const target = p.pinyin.split(' ')
  const first = rec.syllables[0].split(' ')
  return `<div class="transcript" style="--syllables:${target.length}">
    <div class="asr-takes">
      <button data-take="0" disabled>${icon('audio')}<span>${t('Edited take', '改音版')}</span></button>
      <button data-take="1" disabled>${icon('audio')}<span>${t('Reference', '參考讀音')}</span></button>
    </div>
    <div class="asr-tiles" role="group" aria-label="${t('Compare one syllable', '逐字比對')}">
     ${Array.from(
       rec.han,
       (
         han,
         i,
       ) => `<button type="button" class="asr-tile${i === p.at ? ' flagged' : ''}" data-isolate="${i}" disabled aria-label="${t('Compare ', '比對 ') + first[i] + ' ' + han + ' ' + target[i]}">
       <span class="heard-as">${envelope(rec.waves[0][i])}<span lang="zh-Latn">${first[i]}</span></span>
       <span class="target-reading">
        <span class="asr-glyph" lang="zh-Hant">${han}${i === p.at ? inkRing : ''}</span>
        <span lang="zh-Latn">${target[i]}</span>
       </span>
     </button>`,
     ).join('')}
    </div>
    <p class="translation">${t('“' + p.gloss.en + '”', '點一個字，比對兩段讀音。')}</p>
  </div>
  <div class="teacher">
   <h3><span>${p.heard}</span>${arrow}<strong>${p.target}</strong></h3>
   <p>${p.tip[l]}</p>
   <button class="listen-single" data-difference disabled>${icon('audio')}<span>${t('Compare', '只聽這個音')}</span></button>
  </div>`
}

export function recognition(l: Lang) {
  const t = switchLang(l)
  return `<section id="demo" class="recognition" aria-labelledby="asr-heading">
   <div class="asr-intro">
     <h2 id="asr-heading">${t('Can you hear it?', '聽出差別了嗎？')}</h2>
     <p>${t('In each synthetic pair I changed one sound. Both recognizers caught it. Tap a character to compare the two takes.', '每組合成語音，我只改一個音，兩套模型都聽出來了。點一個字，單獨比較兩段讀音。')}</p>
   </div>
   <div class="notebook">
    <div class="phrase-switch" role="group" aria-label="${t('Mandarin example', '中文例句')}">
      ${phrases.map((p, i) => `<button disabled type="button" data-phrase="${p.key}" aria-pressed="${!i}">${p.name[l]}</button>`).join('')}
    </div>
    <div class="paper exercise-sheet">
     <div data-script>${script(l, phrases[0])}</div>
     <div class="asr-controls">
       <button type="button" class="btn primary" data-compare disabled>${icon('play')} <span>${t('Play both', '播放兩段語音')}</span></button>
       <a class="speak-now" href="#practice" hidden aria-haspopup="dialog">${icon('mic')}${t('Try speaking', '開口練習')}</a>
       <a href="#making">${t('How the decoder works', '解碼過程')} ${icon('down')}</a>
       <span class="asr-status sr" role="status"></span>
       ${studyLink(l, t('Copy example', '複製範例連結'))}
     </div>
    </div>
   </div>
   <div class="asr-origin">
    <p>${t('A replay of my two trained speech models on synthetic Mandarin from ', '以 ')}${outside(speechSource, 'Kokoro')}${t('. The Chinese line is one possible interpretation.', ' 合成中文語音，回放我訓練的兩套模型的辨識結果。漢字是一種可能的解讀。')}</p>
    <a href="#pitch">${t('Try pitch with your mic', '用麥克風練聲調')} ${icon('mic')}</a>
   </div>
 </section>${booth(l)}${sentenceFilm(l)}`
}

export function airGraph(l: Lang, i: number) {
  const t = switchLang(l)
  const [syllables, letters, trace] = air[i]
  return `<div class="air-wave">${envelope(trace)}</div>
 <div class="air-marks"><div><span>${t('Letter model', '字母模型')}</span><b>${letters}</b></div>
 <div><span>${t('Syllable model', '音節模型')}</span><b>${syllables}</b></div></div>`
}
export function aspiration(l: Lang) {
  const t = switchLang(l)
  return `<section id="aspiration" class="spread aspiration" aria-labelledby="air-title">
  <div class="reading">
    <h2 id="air-title">${t('A puff of air', '一口氣的差別')}</h2>
    <p>${t('I trimmed the puff of air at the start of piào (票, “ticket”). After each cut, I ran both recognizers on the whole sentence.', '我把「票」的 piào 開頭那口氣逐漸剪短，每剪一次就讓兩套模型重新聽整句話。')}</p>
    <p>${t('Listen to the three edits. At 64 ms both models hear piao. At 72 ms both hear biao. At 80 ms they disagree.', '聽聽這三段。剪掉 64 毫秒，兩套模型都聽成 piao。剪到 72 毫秒，兩者都改判為 biao。到 80 毫秒，兩者的答案就不同了。')}</p>
    <div class="air-examples" role="group" aria-label="${t('Listen by time removed', '依剪去的時間試聽')}" hidden>
      ${[64, 72, 80].map((ms) => `<button type="button" data-air-clip="${ms}" aria-pressed="${ms === 72}" aria-label="${t('Hear the ' + ms + ' ms edit', '試聽剪去 ' + ms + ' ms 的版本')}">${icon('play')}${ms} ms</button>`).join('')}
    </div>
  </div>
  <div class="breath">
    <div class="air-meter">
      <label for="air-control">${t('Air removed', '剪去的送氣時間')}</label><output for="air-control">72 ms</output>
    </div>
    <div class="air-display">${airGraph(l, 9)}</div>
    <input id="air-control" type="range" min="0" max="88" step="8" value="72" aria-valuetext="72 ms" disabled>
    <div class="air-ends" aria-hidden="true"><span>0 ms</span><span>88 ms</span></div>
    <div class="air-buttons">
       <button type="button" class="btn" data-air-listen disabled>${icon('audio')}<span>${t('Hear the edit', '聽這個音')}</span></button>
       <button type="button" data-air-raw disabled>${icon('play')}<span>${t('Original', '原音')}</span></button>
       ${studyLink(l, t('Copy link', '複製連結'), 'aspiration')}
    </div>
    <span data-air-status class="sr" role="status"></span>
    <p>${t('One synthetic speaker saying 我要買票. The plot shows the first 142 ms of the edited onset.', '同一個合成聲音說「我要買票」。圖中為剪輯後聲音起始段的 142 毫秒。')}</p>
  </div>
 </section>`
}
