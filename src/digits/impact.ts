import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { confusion } from './scorecard'

export type Update = [
  drawing: number,
  label: number,
  guess: number,
  digit: number,
  correct: number,
  fixed: number,
  broken: number,
  other: number,
]
const count = (n: number) => n.toLocaleString('en-US')
const classes = confusion.map((row, digit) => ({
  n: row.reduce((a, b) => a + b),
  before: row[digit],
}))
export const baseline = classes.reduce((sum, row) => sum + row.before, 0)

export function impact(rows: Update[], sample: number, label: number) {
  const results = rows.filter(([drawing, taught]) => drawing === sample && taught === label)
  return {
    guess: results[0][2],
    correct: results.reduce((n, row) => n + row[4], 0),
    fixed: results.reduce((n, row) => n + row[5], 0),
    broken: results.reduce((n, row) => n + row[6], 0),
    other: results.reduce((n, row) => n + row[7], 0),
    results,
  }
}

export function compareDigits(l: Lang, data: ReturnType<typeof impact>) {
  const t = switchLang(l)
  const changed = data.broken + data.fixed + data.other
  const phrase = changed
    ? t(
        'It reads this as ' + data.guess + ' and changes ' + count(changed) + ' test answers.',
        '它把範例讀成 ' + data.guess + '，另外改了 ' + count(changed) + ' 張測試影像的答案。',
      )
    : t(
        'It still reads this as ' + data.guess + '. All test answers stay the same.',
        '它仍然讀成 ' + data.guess + '，測試答案都沒有改變。',
      )
  return `<div class="impact-summary">
      <p>${phrase}</p>
      <div class="impact-score"><b>${count(data.correct)}</b> / 10,000 ${t('correct', '答對')}</div>
      <dl>
       <div><dt>${t('New errors', '從對變錯')}</dt><dd>${data.broken}</dd></div>
       <div><dt>${t('Errors fixed', '從錯變對')}</dt><dd>${data.fixed}</dd></div>
       <div><dt>${t('Changed, still wrong', '改了還是錯')}</dt><dd>${data.other}</dd></div>
      </dl>
    </div>`
}

export function accuracyTable(l: Lang, data: ReturnType<typeof impact>) {
  const t = switchLang(l)
  return `<table class="digit-changes">
     <caption>${t('Correct answers by digit', '各個數字答對的張數')}</caption>
     <thead><tr>
      <th scope="col">${t('Digit', '數字')}</th>
      <th scope="col">${t('Total', '總數')}</th>
      <th scope="col"><span class="bar-before"></span>${t('Before', '原本')}</th>
      <th scope="col"><span class="bar-after"></span>${t('After', '更新後')}</th>
      <th scope="col">${t('Change', '變化')}</th>
     </tr></thead>
     <tbody>
     ${data.results
       .map(([, , , digit, correct]) => {
         const { n, before } = classes[digit]
         const diff = correct - before
         return `<tr>
           <th scope="row">${digit}<span class="digit-bars" aria-hidden="true"><i style="width:${((100 * before) / n).toFixed(2)}%"></i><i style="width:${((100 * correct) / n).toFixed(2)}%"></i></span></th>
           <td>${count(n)}</td>
           <td>${count(before)}</td><td>${count(correct)}</td>
           <td class="${diff < 0 ? 'lost' : diff > 0 ? 'gained' : 'same'}">${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff)}</td>
         </tr>`
       })
       .join('')}
     </tbody>
     <tfoot><tr><th scope="row">${t('All', '合計')}</th><td>10,000</td><td>${count(baseline)}</td><td>${count(data.correct)}</td>
     <td>${String(data.correct - baseline).replace('-', '−')}</td></tr></tfoot>
   </table>`
}
