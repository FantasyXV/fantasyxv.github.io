import type { Lang } from '../../content/profile'
import { phrases, queryFor } from '../../content/mandarin'
import { icon, switchLang, url } from '../html'
import { cinema } from '../reel'

export function sentenceFilm(l: Lang) {
  const t = switchLang(l)
  const title = t('A first sentence', '開口說的第一句中文')
  const beats = [
    [
      0,
      t(
        'Can a tutor understand someone reading pinyin for the first time?',
        '第一次照著拼音念，語音家教能聽懂嗎？',
      ),
    ],
    [
      4,
      t(
        'The line is wǒ xiǎng xué zhōng wén, “I want to learn Chinese.” In a synthetic recording, I changed zhōng to zōng.',
        '例句是「我想學中文」。我把合成語音裡「中」的 zhōng 換成 zōng。',
      ),
    ],
    [
      8,
      t(
        'I trained two models. Listen again as one spells out letters over the spectrogram and the other marks whole syllables underneath.',
        '我訓練了兩套模型。再聽一次，頻譜上方是第一套逐個辨認的字母，下方是另一套聽出的完整音節。',
      ),
    ],
    [
      14,
      t(
        'Both chose zong first. The letter model also heard zon. The syllable model kept zhong in second place and song in third.',
        '兩套都先聽成 zong。字母模型還聽出 zon，音節模型則把 zhong 排在第二，song 排在第三。',
      ),
    ],
    [
      19,
      t(
        'Beam search keeps several paths open. My decoder scores each syllable using the previous two. When wen arrives, the path through zhong wins.',
        '我用束搜尋保留幾條可能的路徑。解碼器根據前兩個音節替下一個評分。接上 wen 後，經過 zhong 的那條路分數最高。',
      ),
    ],
    [
      25,
      t(
        'A hidden Markov model turns the winning pinyin sequence into the characters 我想學中文.',
        '隱藏馬可夫模型把分數最高的拼音組合轉成「我想學中文」。',
      ),
    ],
    [
      30,
      t(
        'The tutor keeps the sound it heard. Listen to both sentences, then just zōng and zhōng. For zhōng, curl the tip of your tongue a little farther back.',
        '系統也會保留原先辨認的讀音。先聽兩句，再單獨聽 zōng 和 zhōng。念 zhōng 時，舌尖再往後抬一點。',
      ),
    ],
    [
      36,
      t(
        'In our study I collected about 2,000 recordings from 30 non-native Mandarin speakers. Some read directly from pinyin.',
        '在專題實測裡，我邀請 30 位中文非母語者，收集約 2,000 筆錄音。有些人完全靠拼音朗讀。',
      ),
    ],
    [
      40.5,
      t(
        'Our team won gold at the 2026 International Exhibition of Inventions of Geneva. I led the project and am a co-inventor on Taiwan patent I928950.',
        '團隊在 2026 年日內瓦國際發明展獲得金牌。我是專題組長，也是臺灣發明專利 I928950 的共同發明人。',
      ),
    ],
  ] as const
  return `<dialog class="reel sentence-film" id="story" aria-label="${title}">
   ${cinema(l, 'sentence', title)}
   <div class="story-actions">
     <a href="${url(l, 'chinese-pronunciation-master') + queryFor(phrases[1])}#demo" data-sentence-link>${t('Try this sentence', '試試這句話')} ${icon('arrow')}</a>
     <details>
       <summary>${t('Transcript', '逐段說明')} ${icon('chevron')}</summary>
       <div class="story-beats">
         ${beats.map(([at, label]) => `<button type="button" data-at="${at}"><span><span class="sr">${t('Play from ', '從這裡播放 ')}</span>0:${String(Math.floor(at)).padStart(2, '0')}${icon('play')}</span>${label}</button>`).join('')}
       </div>
     </details>
     <a class="save-sentence" download="Kuan-Ting-Lu-A-first-sentence.mp4" href="/media/sentence.mp4" aria-label="${t('Download film (MP4)', '下載短片（MP4）')}" title="${t('Download film (MP4)', '下載短片（MP4）')}">${icon('download')}</a>
   </div>
 </dialog>`
}
