import type { Lang } from '../../content/profile'
import { functions, ranks } from '../../content/ranks'
import { switchLang } from '../html'

// For each of the same 25 seeds, error in the proposal and in the final design.
export type Pair = [number[], number[]]
export const defaultProblem = functions.indexOf(24)
export const defaultRun = 14

export function trialSummary(pair: Pair) {
  const [first, final] = pair
  const stats = pair.map((series) => ({
    mean: series.reduce((sum, value) => sum + value, 0) / series.length,
    median: [...series].sort((a, b) => a - b)[12],
  }))
  return {
    stats,
    better: final.filter((n, i) => n < first[i]).length,
    tied: final.filter((n, i) => n === first[i]).length,
    top: Math.max(...first, ...final),
  }
}

// Preserve tiny errors that would round to zero on F1 or F6.
function value(n: number, precision = 6) {
  if (n === 0) return '0'
  if (n < 0.001 || n >= 10000) return n.toExponential(3).replace('e+', 'e')
  return String(Number(n.toPrecision(precision)))
}
export function runValues(l: Lang, pair: Pair, run: number) {
  const t = switchLang(l)
  const first = pair[0][run - 1],
    final = pair[1][run - 1]
  const precision = first !== final && value(first) === value(final) ? 9 : 6
  return `<span>${t('Seed', '種子')} ${999 + run}</span>
 <span>${t('First', '初版')} <b>${value(first, precision)}</b></span>
 <span>${t('Final', '新版')} <b>${value(final, precision)}</b></span>`
}

// With some problems the two designs differ by over a trillion times.
// Keep a shared axis and separate exact zeros from small positive scores.
export function axisFor(pair: Pair) {
  const errors = pair.flat()
  const min = Math.min(...errors.filter((n) => n > 0))
  const max = Math.max(...errors)
  const lo = Math.floor(Math.log10(min)) - 1
  const hi = Math.ceil(Math.log10(max))
  return {
    compressed: min * 100 < max,
    zeros: errors.includes(0),
    lo,
    hi,
    height(n: number, log: boolean) {
      if (!n) return 0
      return 100 * (log ? (Math.log10(n) - lo) / (hi - lo) : n / max)
    },
  }
}

export function trialCharts(l: Lang, pair: Pair, log = false) {
  const t = switchLang(l)
  const { stats, better, tied, top } = trialSummary(pair)
  const axis = axisFor(pair)
  const marks = log
    ? '10<sup>' + axis.lo + '</sup> – 10<sup>' + axis.hi + '</sup> ' + t('(log)', '（對數）')
    : '0 – ' + value(top)
  const sentence =
    better === 25
      ? t('The final design had lower error in all 25 runs.', '25 次實驗中，新版的誤差每次都比較小。')
      : t(
          'The final design had lower error in ' +
            better +
            ' of 25 runs.' +
            (tied ? ' ' + tied + (tied === 1 ? ' tie.' : ' ties.') : ''),
          '共 25 次，新版有 ' + better + ' 次誤差較小。' + (tied ? '另有 ' + tied + ' 次相同。' : ''),
        )
  return `<p data-pair-result>${sentence}</p>
  <div class="trial-axis"><span>${t('Error', '誤差')} · ${marks}</span><span>${t('Lower is better', '越低越好')}</span></div>
  ${axis.zeros || log ? `<p class="trial-key">${log ? t('Equal steps show equal ratios. ', '相同高度差表示相同的倍數。') : ''}${axis.zeros ? t('A dot marks zero.', '圓點代表零。') : ''}</p>` : ''}
  ${pair
    .map(
      (series, index) => `
  <div class="trial-row">
    <h3>${index ? t('Final design', '最後版本') : t('First design', '初版')}</h3>
    <span>${t('Mean', '平均')} <b>${value(stats[index].mean)}</b></span>
    <span>${t('Median', '中位數')} <b>${value(stats[index].median)}</b></span>
  </div>
  <div class="trial-bars" aria-hidden="true">
    ${series.map((n) => (n ? `<i style="--height:${axis.height(n, log)}%"></i>` : '<i class="at-zero"></i>')).join('')}
  </div>`,
    )
    .join('')}`
}

export function trialStory(l: Lang, pair: Pair, d: number, f: number) {
  const t = switchLang(l)
  if (f === defaultProblem && d === 0)
    return [
      t('How did we win 21 times and still lose?', '贏了 21 次，怎麼還是輸了？'),
      t(
        'Our revision lowered the average error on 27 of 29 problems in 10 dimensions. Look at F24, one of the two exceptions.',
        '在 10 維的 29 道題中，新版有 27 道降低了平均誤差。來看其中一個例外，F24。',
      ),
      t(
        'We ran both designs with the same 25 random seeds. Our final design landed on 200 every time. That beat the first design 21 times, usually by a tiny amount. Four runs near 100 brought the first design’s average down to 188.25.',
        '我們把兩個版本各跑了 25 次，用的是同一組亂數種子。新版每次誤差都是 200，其中 21 次贏過初版，多半只贏一點點。但初版有四次接近 100，把平均拉低到 188.25。',
      ),
      t(
        'Start with run 14, then switch to 30 dimensions. The final design still lands on 200, but now it wins every run on F24. At that size, our average improved on all 29 problems.',
        '先看第 14 次，再切換到 30 維。新版在 F24 上仍然每次都落在 200，這回卻 25 次都贏。這個維度的 29 道題，平均誤差全都有進步。',
      ),
    ]
  if (f === defaultProblem)
    return [
      t('Same error, different outcome', '誤差相同，結果卻不同'),
      t(
        'On F24 our final design again finished at 200 on every run. With 30 variables, even the best run of the first design finished above 206.',
        '換成 30 維的 F24，新版的誤差仍然每次都是 200。這次初版就連最好的一次，誤差都超過 206。',
      ),
      t(
        'At 10 dimensions, four unusually good runs gave the first design a better average. With 30 dimensions, the final design won all 25 comparisons and had the lower average.',
        '10 維時，初版有四次表現特別好，拉低了平均誤差。到了 30 維，新版 25 次都贏，平均誤差也更小。',
      ),
      t(
        'That pattern of lower average error held across all 29 problems at 30 dimensions. Switch back to 10 dimensions to see the exception.',
        '30 維的 29 道題，新版的平均誤差都較小。切回 10 維，可以看到例外。',
      ),
    ]
  const id = 'F' + functions[f]
  const n = d === 0 ? 10 : 30
  const order = ranks[d][f]
  const gaps = pair[0].map((x, i) => Math.abs(x - pair[1][i]))
  const widest = gaps.indexOf(Math.max(...gaps))
  const [before, after] = pair.map((row) => value(row[widest]))
  const lead = pair[1][widest] < pair[0][widest] ? t('final', '新版') : t('first', '初版')
  return [
    t('How did ' + id + ' change?', id + ' 的結果如何？'),
    t(
      'With ' +
        n +
        ' variables, our first design ranked ' +
        order[5] +
        ' and the final design ranked ' +
        order[1] +
        ' out of eight. We used the mean error over the same 25 seeds.',
      '在 ' +
        n +
        ' 維的測試中，我們用相同的 25 個亂數種子計算平均誤差。八種做法中，初版的名次是 ' +
        order[5] +
        '，新版是 ' +
        order[1] +
        '。',
    ),
    t(
      'The largest gap came on run ' +
        (widest + 1) +
        '. The first version scored ' +
        before +
        ' and the final version scored ' +
        after +
        '. The ' +
        lead +
        ' design was closer to the target on that run.',
      '差距最大的是第 ' +
        (widest + 1) +
        ' 次。初版的誤差是 ' +
        before +
        '，新版是 ' +
        after +
        '。這一次' +
        lead +
        '更接近目標。',
    ),
    t(
      'Each pair starts with the same random seed. The two designs can still take different routes. Use Reset to return to F24 in 10 dimensions.',
      '每一組都從相同的亂數種子開始，兩版仍可能走出不同的路徑。按「重設」可以回到 10 維的 F24。',
    ),
  ]
}
