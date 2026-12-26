import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import type { Lang } from '../../content/profile'
import { repository } from '../../content/repositories'
import { localRun } from '../code/command'
import { esc, icon, outside, studyLink, switchLang } from '../html'
import { examples, numerals } from './ink'
import { accuracyTable, compareDigits, impact, type Update } from './impact'
import { digits } from './scorecard'

const file = '/documents/digit-updates.csv'
const csv = readFileSync('public' + file, 'utf8')
// Published as results/by-digit.csv in numpy-digit-reader. Build from that same
// numeric table, so the reader never has to load an image dataset.
if (
  createHash('sha256').update(csv).digest('hex') !==
  'b891fcee8d0235ef46c19f75320336ca1ca1483623806a11d7d1b04ce63c0ad8'
)
  throw Error('Check digit-updates.csv against the published digit experiment.')
export const updates = csv
  .trimEnd()
  .split('\n')
  .slice(1)
  .map((line) => line.split(',').map(Number) as Update)

export function lessons(l: Lang) {
  const t = switchLang(l)
  const evidence = impact(updates, 4, 9)
  return `<section id="impact" class="spread digit-impact" aria-labelledby="impact-title" data-updates="${esc(JSON.stringify(updates))}">
    <div class="reading">
      <h2 id="impact-title">${t('What else changed?', '還有哪些答案變了？')}</h2>
      <p>${t('Pick one of 30 recorded runs. Each time I taught the original model one drawing, then checked it on the same 10,000 MNIST test images.', '選一組實驗紀錄。這 30 次我都從原始模型開始，教它一個字，再測同一萬張 MNIST 影像。')}</p>
      <div class="impact-controls">
        <svg viewBox="0 0 100 100" width="64" height="64" aria-hidden="true" stroke="currentColor" stroke-width="7.5" stroke-linejoin="round" stroke-linecap="round" fill="none">
          ${examples.map((hand, i) => `<g data-specimen="${i}" style="display:${i === 1 ? 'inline' : 'none'}">${hand.map((stroke) => `<polyline points="${stroke.join(' ')}"/>`).join('')}</g>`).join('')}
        </svg>
        <label>${t('Drawing', '範例')}<select data-drawing disabled>${numerals.map((n) => `<option ${n === 4 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        ${icon('arrow')}
        <label>${t('Teach it', '教成')}<select data-lesson-label disabled>${digits.map((n) => `<option ${n === 9 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
      <div data-impact aria-live="polite" aria-atomic="true">${compareDigits(l, evidence)}</div>
      <div class="text-links">
        ${studyLink(l, t('Copy link', '複製連結'), 'impact')}
        <a class="out" data-load-lesson href="?digit=4&amp;label=9#demo" rel="noopener">${icon('up')}${t('Try on pad', '回手寫區')}</a>
        <a class="out" download href="${file}">${icon('download')}CSV<span class="sr"> ${t('for all 30 updates', '下載 30 組結果')}</span></a>
        ${outside(repository.digits + '/blob/main/docs/reproduce.md#read-the-audit', t('Method', '實驗方法'))}
      </div>
      ${localRun(l, 'digits', t('Try this lesson in Python', '用 Python 重做這次訓練'), t('Run one update on this drawing in the digit reader folder. Compare the new guess with the one above. The full 10,000-image check is a separate step under Method.', '在手寫辨識專案資料夾中，讓模型學一次這個數字，比對更新後的猜測。想重測一萬張影像，可參考上方的「實驗方法」。'))}
    </div>
    <div data-changes>${accuracyTable(l, evidence)}</div>
  </section>`
}
