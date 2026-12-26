import type { Lang } from '../../content/profile'
import { phrases, type Phrase } from '../../content/mandarin'
import { runs } from '../../content/recognition-runs'
import { readme } from '../../content/repositories'
import { localRun } from '../code/command'
import { switchLang, icon, outside, studyLink } from '../html'
import { readings, winner, shortlist, type Limits } from './search'

export function ranking(l: Lang, p: Phrase, limits: Limits) {
  const t = switchLang(l)
  const rows = shortlist(p, limits)
  const { first, second } = readings(p)
  const rank = rows.findIndex((r) => r.seq === second) + 1
  const top = rows[0].seq.split(' ')[p.at]
  const place = rank
    ? t(`${p.target} ranks ${rank} of ${rows.length}`, `${p.target} 排第 ${rank}（共 ${rows.length} 組）`)
    : t(p.target + ' is missing', '沒有 ' + p.target)
  const note = !rank
    ? t(
        'The intended reading never reaches the language model. Without that option, context cannot recover it.',
        '原本想說的讀音沒有進入候選，語言模型也就無法從語境找回它。',
      )
    : top === 'diao'
      ? t(
          'Wǒ yào mài diào means “I want to sell it.” Without the tones, a fluent sentence can have the wrong meaning.',
          '「我要賣掉」聽起來很通順。可是少了聲調，意思可能完全相反。',
        )
      : top === 'gao'
        ? t(
            'The syllable model’s second guess, gao, just edges out piao. The score measures how well the words fit together.',
            '音節模型的第二個猜測 gao 略勝 piao。分數反映的是這些音在語料裡有多常一起出現。',
          )
        : t(
            'The intended reading wins. Each score uses up to two previous syllables to predict the next one.',
            '這次原本想說的讀音勝出。模型會參考前面最多兩個音節，預測下一個音。',
          )
  return {
    announcement: t('Context picks ', '語境首選為 ') + top + t('. ', '。') + place,
    html: `
  <div class="rank-decision"><span>${t('Context picks', '語境首選')} <b>${top}</b></span><span>${place}</span></div>
  <table class="asr-rank">
   <caption class="sr">${t('Readings ranked by context', '依語境排序的讀音')}</caption>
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
 <p class="rank-key">${t('Numbers under each model show its original rank. A dash means the reading fell outside the selected list. Higher scores win.', '兩個模型下方的數字是原始排名，橫線表示未進入選定的清單。整句分數越高越好。')}</p><p>${note}</p>`,
  }
}
export function result(l: Lang, p: Phrase, keep: number) {
  const t = switchLang(l)
  const { scores, first, second, factor } = readings(p)
  const words = first.split(' ')
  const success = winner(p, keep) === second
  const ratio = Math.round(factor)
  const note = success
    ? t(
        `My language model rates the sentence with ${p.target} about ${ratio === 2 ? 'twice' : ratio + ' times'} as likely as the one with ${p.heard}.`,
        `語言模型估計，含 ${p.target} 這句出現的機率，約為含 ${p.heard} 那句的 ${ratio} 倍。`,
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
 <p>${note}</p>${success && p.key === 'ticket' ? `<p class="rank-key">${t('With both full lists, two other guesses beat piao.', '換成完整清單，就有兩個候選超過 piao。')}</p>` : ''}`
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
 <p>${t('In “Two paths” I compare the first guess with the intended pinyin. In “Rank lists” you choose how many complete guesses enter from each model. I count each distinct valid sequence once. Invalid spellings like yaog and zon have no saved score.', '「兩條路徑」只比較第一個猜測和原本想說的拼音。「看排名」則由你選擇兩邊各保留幾個完整句子。每個有效的句子只算一次，yaog 和 zon 等無效拼法沒有分數。')}</p>
 <p>${t('I add the base-2 log probabilities from the trained trigram model, using up to two preceding syllables at each step. A less negative score means a more likely sequence. This ratio describes the language model alone.', '我用訓練好的三元模型，依據前面最多兩個音節計算下一音的機率，再將以 2 為底的對數逐項相加。負值越接近零，整句越可能出現。倍數僅反映語言模型的評分。')}</p>
 <p>${t('Our tutor used a language model to recover Chinese text. Here I replay two recorded model outputs and recompute the rankings from saved scores. The characters under the diagram come from our local hidden Markov model for the reference pinyin.', '原本的家教用語言模型將拼音還原成中文。這裡回放兩套模型在本機辨識的結果，再以保存的分數重算排名。分支圖下的中文是專題的本機隱藏馬可夫模型依參考拼音輸出的首選。')}</p>`
}
export function decoder(l: Lang) {
  const t = switchLang(l)
  const initial = phrases[0]
  const repo = readme(l, 'pinyin')
  return `<section id="decoder" class="spread decoder" aria-labelledby="beam-title">
    <div class="reading">
      <div class="field"><select data-example disabled aria-label="${t('Choose a sentence to decode', '選擇要解碼的句子')}">${phrases.map((p) => `<option value="${p.key}">${p.gloss[l]}</option>`).join('')}</select></div>
      <h2 id="beam-title">${t('Why keep a second guess?', '多留一種讀法')}</h2>
      <p data-why>${initial.detail[l]}</p>
      <div class="path-controls" role="group" aria-label="${t('Compare pinyin readings', '比較拼音讀法')}">
        <button data-keep="1" disabled aria-pressed="false">${t('First guess', '第一名')}</button>
        <button data-keep="2" disabled aria-pressed="true">${t('Two paths', '兩條路徑')}</button>
        <button data-keep="3" disabled aria-pressed="false">${t('Rank lists', '看排名')}</button>
      </div>
      <p data-rank-help>${t('I compare the first guess with the intended reading. Try “Rank lists” to let other words compete.', '先比較兩個模型的第一名和原本想說的讀音。選「看排名」，讓更多讀法加入比較。')}</p>
      <div class="list-limits" role="group" aria-label="${t('Guesses to keep from each model', '兩套模型各保留幾個猜測')}" hidden>
        <label>${t('Letters', '字母模型')}<select data-use-letters></select></label>
        <label>${t('Syllables', '音節模型')}<select data-use-syllables></select></label>
      </div>
    </div>
    <div class="inspect-guess">
     <span class="sr" data-announce-rank role="status" aria-atomic="true"></span>
     <div class="branches">${result(l, initial, 2)}</div>
     <details class="asr-log"><summary>${t('See both model outputs and scores', '兩套模型的原始輸出與分數')} ${icon('chevron')}</summary>
       <div data-acoustic>${acousticLog(l, initial)}</div>
     </details>
     ${localRun(l, 'pinyin', t('Rank these guesses in Python', '用 Python 排列這組候選'), t('Run this in the decoder folder. Look for “Context winner” to see which phrase wins with these settings.', '在解碼器資料夾內執行，用同樣的兩份清單比對勝出的讀音。'))}
    </div>
    <div class="decoder-links">
      ${studyLink(l, t('Copy link', '複製連結'), 'decoder')}
      ${outside(repo, 'GitHub')}
      <a class="asr-repeat" href="#demo">${t('Listen', '聽這一句')} ${icon('up')}</a>
    </div>
  </section>`
}
