import type { Lang } from '../../content/profile'
import { switchLang } from '../html'

// Rows are labels. Columns are predictions from the quantized browser
// model on the original 10,000 test images, in digit order.
export const confusion = [
  [971, 0, 0, 0, 0, 1, 5, 1, 2, 0],
  [0, 1132, 0, 0, 0, 0, 1, 2, 0, 0],
  [2, 0, 1016, 1, 1, 0, 0, 8, 4, 0],
  [0, 0, 1, 1000, 0, 3, 0, 3, 0, 3],
  [0, 0, 1, 0, 970, 0, 4, 0, 0, 7],
  [3, 0, 0, 12, 0, 872, 2, 1, 1, 1],
  [4, 2, 2, 1, 5, 1, 943, 0, 0, 0],
  [1, 0, 3, 1, 1, 0, 0, 1019, 1, 2],
  [4, 1, 2, 2, 0, 2, 0, 2, 958, 3],
  [0, 1, 0, 2, 8, 1, 0, 7, 0, 990],
]
export const digits = confusion.map((_, i) => i)
export function tally(l: Lang, i: number) {
  const t = switchLang(l)
  const row = confusion[i]
  const n = row.reduce((s, x) => s + x)
  const missed = n - row[i]
  const errors = digits.filter((k) => k !== i && row[k] > 0).sort((a, b) => row[b] - row[a])
  return `<div class="test-numbers">
 <div>${t('Test images', '測試影像')}<b>${n.toLocaleString('en-US')}</b></div>
 <div>${t('Correct', '答對')}<b>${row[i].toLocaleString('en-US')}</b></div>
 <div>${t('Missed', '答錯')}<b>${missed}</b></div>
 </div>
 <p>${t('What the model saw instead', '模型誤認成的數字')}</p>
 <ol class="test-list">
 ${errors.map((k) => `<li><span>${i} → ${k}</span><i style="--miss:${((100 * row[k]) / missed).toFixed(2)}%"></i><b>${row[k]}</b></li>`).join('')}
 </ol>`
}
export function pct(score: number) {
  const x = score * 100
  if (x < 0.01) return '<0.01%'
  if (x > 99.99) return '>99.99%'
  return x.toFixed(x < 1 || x > 99 ? 2 : 1) + '%'
}
