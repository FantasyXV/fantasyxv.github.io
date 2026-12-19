import { repair } from '../../content/ctc'
import type { Lang } from '../../content/profile'
import { icon, switchLang } from '../html'

type Choice = 'yaog' | keyof typeof repair.scores
export function lineScore(line: keyof typeof repair.scores) {
  return repair.scores[line].reduce((sum, n) => sum + n, 0)
}
const number = (n: number) => n.toFixed(2).replace('-', '−')

function proof(l: Lang, choice: Choice) {
  const t = switchLang(l)
  const kept = choice !== 'yaog'
  const tokens = repair.letters.split(' ')
  tokens[1] = choice
  const values = kept ? repair.scores[choice] : null
  const mark = choice === 'yaog' ? 'yao<em>g</em>' : choice === 'yao' ? 'yao<del>g</del>' : 'ya<ins>n</ins>g'
  const caption =
    choice === 'yaog'
      ? t(
          'The letter model added a g. You can fix it two ways. Which one makes more sense in this sentence?',
          '字母模型多寫了一個 g。改一個字母就能修好，有兩種改法。哪個放進句子比較合理？',
        )
      : choice === 'yao'
        ? t(
            'Yao matches the syllable model. It scores higher than yang here. Our decoder’s first reading is 我要買票.',
            'yao 和音節模型一致，整句分數也比用 yang 高。中文解碼器的首選是「我要買票」。',
          )
        : t(
            'Yang is valid too. But wo yang is rare in the training text. This line scores lower than the one with yao.',
            'yang 也是有效的音節，但模型很少看到 wo yang，整句分數比用 yao 低。',
          )
  return `<div class="repair-seq" lang="zh-Latn">
    ${tokens.map((word, i) => `<span><b>${i === 1 ? mark : word}</b>${values ? `<small>${number(values[i])}</small>` : ''}</span>`).join('')}
    ${kept ? `<span class="total" lang="${l === 'en' ? 'en' : 'zh-Hant'}"><b>${t('Sum', '合計')}</b><small>${number(lineScore(choice))}</small></span>` : `<small class="absent" lang="${l === 'en' ? 'en' : 'zh-Hant'}">${t('No entry for “yaog” in the pinyin dictionary', '拼音詞典裡沒有 yaog')}</small>`}
 </div><p class="repair-note">${caption}</p>`
}

export function edits(l: Lang) {
  const t = switchLang(l)
  return `<div class="reading proof-page" data-repair hidden>
  <div class="proof-start"><h2>${t('One extra letter', '多出來的字母')}</h2>
  <p>${t('I ran a second synthetic voice through both models. For “I want to buy a ticket,” the letter model heard yaog and the syllable model heard yao.', '我換一個合成聲音念「我要買票」。字母模型寫出 yaog，音節模型卻聽到 yao。')}</p>
  </div>
  <div class="proof-score">
  <div class="repair-result" aria-live="polite" aria-atomic="true">${proof(l, 'yaog')}</div>
  <div class="repair-edits" role="group" aria-label="${t('Edit the second syllable', '修改第二個音節')}">
    <button type="button" data-fix="yao" aria-pressed="false">${t('Delete g', '刪除 g')}</button>
    <button type="button" data-fix="yang" aria-pressed="false">${t('Change o to n', '把 o 換成 n')}</button>
    <button type="button" data-fix="yaog" aria-label="${t('Undo the correction', '還原為 yaog')}" disabled>${icon('undo')}</button>
  </div>
  <p class="score-guide">${t('I score each syllable using up to two before it. The higher sum wins. I add the log₂ scores before rounding.', '參考前面最多兩個音節打分。以 2 為底的對數先加總再四捨五入，越高代表整句越常見。')}</p>
  <button type="button" class="change-take" data-return>${icon('arrow')} ${t('Back to the first clip', '回到原本的語音')}</button>
  </div>
 </div>`
}

export function editControls(l: Lang) {
  const output = document.querySelector<HTMLElement>('.repair-result')!
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-fix]')]
  function update(choice: Choice) {
    for (const b of buttons) {
      if (b.dataset.fix === 'yaog') b.disabled = choice === 'yaog'
      else b.setAttribute('aria-pressed', String(b.dataset.fix === choice))
    }
    output.innerHTML = proof(l, choice)
  }
  for (const b of buttons) b.onclick = () => update(b.dataset.fix as Choice)
}
