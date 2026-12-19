import type { Lang } from '../../content/profile'
import { phrases, type Phrase } from '../../content/mandarin'
import { runs } from '../../content/recognition-runs'
import { switchLang, icon } from '../html'
import { readings, winner, shortlist } from './search'

function ranking(l: Lang, p: Phrase) {
  const t = switchLang(l)
  const rows = shortlist(p)
  const { first, second } = readings(p)
  const note =
    p.key === 'ticket'
      ? t(
          'Piao beats biao, but diao scores highest here. Wǒ yào mài diào means “I want to sell it.” A plausible phrase can be the wrong one. The tutor also has the original sounds and a separate tone estimate to work with.',
          'piao 的分數高於 biao，但只靠語境，diao 反而排第一。「我要賣掉」很通順，卻不是這次想說的話。原本的家教還能參考最初聽到的音和另外估計的聲調。',
        )
      : t(
          'The reference reading ranks first here. Each score uses the two syllables before a sound to estimate how likely it is to come next.',
          '這次參考讀音的分數最高。模型會依據前兩個音，估計接下來出現各種讀音的機率。',
        )
  return `<table class="asr-rank">
   <caption>${t('Context alone', '只看語境的排名')}</caption>
   <thead><tr><th scope="col">${t('Pinyin', '拼音')}</th><th scope="col">${t('Letters', '字母')}</th><th scope="col">${t('Syllables', '音節')}</th><th scope="col">${t('Score', '分數')}</th></tr></thead>
   <tbody>${rows
     .map(
       ({
         seq,
         letters,
         syllables,
         score,
       }) => `<tr class="${seq === second ? 'matched' : seq === first ? 'primary-guess' : ''}">
    <th scope="row"><span lang="zh-Latn">${seq}</span>${seq === second ? `<span class="rank-intent">${t('Intended', '原意')}</span>` : ''}</th>
    <td>${letters || '–'}</td><td>${syllables || '–'}</td><td>${score.toFixed(3)}</td></tr>`,
     )
     .join('')}</tbody>
 </table>
 <p class="rank-key">${t('The middle columns give each model’s original rank. A dash means the reading was absent. Only distinct sequences of valid syllables are scored.', '中間兩欄是原始排名，橫線表示未入選。只為音節有效的候選打分，重複的讀法只算一次。')}</p><p>${note}</p>`
}
export function result(l: Lang, p: Phrase, keep: number) {
  const t = switchLang(l)
  if (keep === 3) return ranking(l, p)
  const { scores, first, second, factor } = readings(p)
  const words = first.split(' ')
  const success = winner(p, keep) === second
  const ratio = factor >= 10 ? Math.round(factor) : factor.toFixed(1)
  const note = success
    ? t(
        'Of these two readings, the pinyin sequence with “' +
          p.target +
          '” is about ' +
          ratio +
          ' times as likely under my trigram model.',
        '只比較這兩條路徑，三元模型給含 ' + p.target + ' 這句的機率約為另一句的 ' + ratio + ' 倍。',
      )
    : t(
        'The question mark shows a lost option. Once “' +
          p.target +
          '” drops out, the language model cannot choose it.',
        '只留下第一名，後續的語言模型就沒有機會選到 ' + p.target + '。',
      )
  const character = [...p.han].map((c, i) => (i === p.at ? `<em>${success ? c : '？'}</em>` : c)).join('')
  return `<div class="search-drawing" aria-hidden="true">
  <span>${words.slice(0, p.at).join(' ')}</span>
  <svg viewBox="0 0 320 172" preserveAspectRatio="none" fill="none">
   <path d="M0 86C54 86 35 37 93 37H232C285 37 262 86 320 86" class="${success ? '' : 'lit'}"/>
   <path d="M0 86C54 86 35 135 93 135H232C285 135 262 86 320 86" class="${success ? 'lit' : 'dropped'}"/>
  </svg>
  <span class="suffix">${words.slice(p.at + 1).join(' ') || '·'}</span>
  ${[p.heard, p.target]
    .map(
      (
        token,
        i,
      ) => `<span class="route-word route-${i} ${i === Number(success) ? 'chosen' : i === 1 ? 'dropped' : ''}"><b>${token}</b>
  <small>${!success && i === 1 ? t('Dropped', '已淘汰') : scores[i].toFixed(2)}</small></span>`,
    )
    .join('')}
 </div>
 <small class="asr-legend">${success ? t('Intended reading', '原本想說的話') : t('Lost syllable', '遺失的音節')}</small><div class="phrase"><span lang="zh-Hant">${character}</span></div>
 <p>${note}</p>${success && p.key === 'ticket' ? `<p class="rank-key">${t('Other readings score higher. See the full list.', '仍有其他讀法分數更高，請看完整排名。')}</p>` : ''}`
}
export function acousticLog(l: Lang, p: Phrase) {
  const t = switchLang(l)
  const data = runs[p.key]
  const { first, second } = readings(p)
  return `<div class="asr-candidates">
 ${[data.letters, data.syllables]
   .map(
     (items, i) => `<div><h3>${i ? t('Whole syllables', '音節模型') : t('Letter by letter', '字母模型')}</h3>
 <ol>${items.map((guess) => `<li class="${guess === second ? 'matched' : guess === first ? 'primary-guess' : ''}"><span lang="zh-Latn">${guess}</span>${guess === second ? icon('check') : ''}</li>`).join('')}</ol></div>`,
   )
   .join('')}
 </div>
 <p>${t('Each recognizer returned up to five pinyin sequences for the first clip. The check marks show where the reference reading survived.', '每套模型各自為第一段語音輸出最多五個候選。打勾表示該路徑與參考讀音一致。')}</p>
 <p>${t('I trained both speech models with CTC, which lets the model learn the alignment between audio frames and symbols. I fine-tuned Wav2Vec2 to recognize whole syllables. A bidirectional LSTM finds the breaks between the letters from the other recognizer.', '我用 CTC 訓練兩套模型，讓它們學習聲音與符號的對齊關係。微調後的 Wav2Vec2 可以直接辨識音節，另一套輸出的字母則透過雙向 LSTM 分出音節。')}</p>
 <p>${t('I first tried BERT’s next-sentence prediction, but it missed small pronunciation differences. My decoder repairs invalid spellings by counting letter edits. The design in our report considers up to seven candidates per syllable, ranks three-syllable windows and keeps five paths.', '試過 BERT 的下一句預測，但它很難分辨細微的讀音差異。我改用編輯距離修正無效拼音。專題報告中的設計會為每個音節找最多七個候選，以連續三個音節評分，保留五條路徑。')}</p>
 <p>${t('The diagram compares two of these sequences. I added up the base-2 log probabilities from the trained trigram model, using the two preceding syllables at each step. A less negative score means a more likely sequence. This ratio describes the language model alone.', '圖中只取兩條路徑。使用訓練好的三元模型，依據前兩音估計下一音的機率，再將以 2 為底的對數逐項相加。負值越接近零，整句越可能出現。倍數僅反映語言模型的評分。')}</p>
 <p>${t('Our tutor used a language model to recover Chinese text. Here I replay two recorded model outputs and recompute the rankings from saved scores. The characters under the diagram come from our local hidden Markov model for the reference pinyin.', '原本的家教用語言模型將拼音還原成中文。這裡回放兩套模型在本機辨識的結果，再以保存的分數重算排名。分支圖下的中文是專題的本機隱藏馬可夫模型依參考拼音輸出的首選。')}</p>`
}
export function decoder(l: Lang) {
  const t = switchLang(l)
  const initial = phrases[0]
  return `<section id="decoder" class="spread decoder" aria-labelledby="beam-title">
    <div class="reading">
      <h2 id="beam-title">${t('Why I keep a second guess', '多留一個可能')}</h2>
      <p data-why>${initial.detail[l]}</p>
      <p>${t('My decoder repairs broken spellings, then uses beam search to keep several paths open. Each pair of syllables helps predict the next. Try keeping only the first guess, or compare all the valid readings.', '我先修正無效的拼音，再用束搜尋保留多條候選路徑。每次用前兩個音預測下一個音。試試只留第一名，或把有效的候選全部拿來比。')}</p>
      <div class="path-controls" role="group" aria-label="${t('Pinyin candidates to retain', '保留拼音候選數')}">
        <button data-keep="1" disabled aria-pressed="false">${t('First guess', '第一名')}</button>
        <button data-keep="2" disabled aria-pressed="true">${t('Two paths', '兩條路徑')}</button>
        <button data-keep="3" disabled aria-pressed="false">${t('Full list', '完整排名')}</button>
      </div>
      <a class="asr-repeat" href="#demo">${t('Try another sentence', '換一句試試')} ${icon('up')}</a>
    </div>
    <div class="inspect-guess">
     <div class="branches" aria-live="polite" aria-atomic="true">${result(l, initial, 2)}</div>
     <details class="asr-log"><summary>${t('See both model outputs and scores', '兩套模型的原始輸出與分數')} ${icon('chevron')}</summary>
       <div data-acoustic>${acousticLog(l, initial)}</div>
     </details>
    </div>
  </section>`
}
