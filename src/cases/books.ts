import { readFileSync } from 'node:fs'
import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'
import { bookCuts, bookAudio } from '../voice/playback'
import { pitchFrame } from '../voice/pitch'

// The page and the pitch exercise measure frequency with the same code.
// Keep gaps where the recording has no clear period, including creaky voice.
function trace(take: 0 | 1) {
  const wav = readFileSync('public' + bookAudio)
  const samples = Float32Array.from(
    new Int16Array(wav.buffer, wav.byteOffset + 44, (wav.length - 44) / 2),
    (sample) => sample / 32768,
  )
  const [, start, end] = bookCuts[take]
  let path = '',
    draw = false
  for (let ms = start; ms < end; ms += 5) {
    const hz = pitchFrame(samples.slice(ms * 16 - 368, ms * 16 + 368), 16000)
    if (hz) path += (draw ? 'L' : 'M') + (ms - start) + ' ' + (320 - hz).toFixed(1)
    draw = !!hz
  }
  return `<svg class="book-trace" aria-hidden="true" viewBox="0 0 ${end - start} 140" fill="none" stroke="currentColor" stroke-linecap="round">
   <path stroke-dasharray="4 9" opacity=".36" stroke-width="2" d="M0 30h250 M0 70h250 M0 110h250"/>
   <path stroke-width="7" d="${path}"/>
  </svg>`
}

export function bookshop(l: Lang) {
  const t = switchLang(l)
  return `<div class="reading bookstore">
  <h2 id="books-title">${t('Buy or sell?', '買書，還是賣書？')}</h2>
  <p>${t('Both recognizers returned the same pinyin for these two synthetic clips. Our text model chose “buy” twice. Listen to the third syllable.', '兩段合成語音，我的字母和音節模型都聽出相同的拼音，文字模型也都選了「買」。仔細聽第三個音。')}</p>
  <div class="book-duet">
    <div class="book-common" lang="zh-Latn">wo yao <b>mai</b> shu</div>
    ${([0, 1] as const)
      .map((take) => {
        const word = take ? '賣' : '買',
          syllable = take ? 'mài' : 'mǎi'
        const meaning = take ? 'I want to sell books.' : 'I want to buy books.'
        return `<button type="button" class="book-take" data-book="${take}" disabled>
       <span class="play-book">${icon('play')}${icon('stop')}</span>
       <span class="book-caption"><span lang="zh-Hant">我要<b>${word}</b>書</span>${l === 'en' ? `<small>${meaning}</small>` : ''}</span>
       <span class="book-pitch">${trace(take)}<span lang="zh-Latn">${syllable}</span></span>
      </button>`
      })
      .join('')}
    <div class="book-solo">
     <button type="button" data-book="pair" disabled>${icon('audio')}${icon('stop')} ${t('Just the two “mai” sounds', '只聽「買」和「賣」')}</button>
     <span>${t('Pitch on mai', '音高')} · 180–320 Hz</span>
    </div>
    <span role="status" data-book-status></span>
  </div>
  <details class="asr-log book-log">
   <summary>${t('Where my models disagree', '模型在哪裡意見不同？')} ${icon('chevron')}</summary>
   <p>${t('Context can change a word. Our hidden Markov model reads wo yao mai piao as 我要買票, “I want to buy a ticket,” and wo yao mai diao as 我要賣掉, “I want to sell it.” With books, either reading makes sense.', '上下文會改變前一個字。用我們的隱藏馬可夫模型解碼，wo yao mai piao 是「我要買票」，wo yao mai diao 是「我要賣掉」。但接上書的 shu，買和賣都說得通。')}</p>
   <p>${t('The model I used to locate each syllable distinguished 買 from 賣, yet read 書 (book) as 說 (speak) both times. My separate tone classifier, trained on TonePerfect, called both examples of mai tone 3. The second was meant to be tone 4.', '負責標示發音時間的模型分得出「買」和「賣」，卻兩次都把「書」聽成「說」。另外用 TonePerfect 訓練的聲調分類器，兩次都把 mai 判為三聲，但第二段設定的是四聲。')}</p>
   <p>${t('That’s why I kept the sound alongside the text. The curves show measured pitch, with a gap wherever the signal was unclear. These are two examples from one synthetic voice.', '所以我把原音和文字一起保留下來。曲線是量到的音高，無法穩定估計的地方就留白。這兩段範例出自同一個合成聲音。')}</p>
  </details>
  <div class="text-links">
   <a href="#demo">${t('Compare a syllable', '比較一個音節')} ${icon('up')}</a>
   <a href="#pitch">${t('Try pitch', '試試聲調')} ${icon('down')}</a>
  </div>
 </div>`
}
