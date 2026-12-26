import type { Lang } from '../../content/profile'
import { readme } from '../../content/repositories'
import { icon, outside, studyLink, switchLang } from '../html'
import { shareLink } from '../browser/demo-link'
import { schedule, workshop, type Run } from './model'
import { seconds } from './labels'
import { encodeSetup } from './setup'

const extra = structuredClone(workshop)
extra.stations[1].value = 4
const fast = structuredClone(workshop)
fast.stations[2].value = 1
export const comparisons = [workshop, extra, fast].map(schedule)

export function partTrace(run: Run, id: number) {
  const part = run.parts[id - 1]
  let held = 0,
    queued = 0
  const segments: { start: number; end: number; state: 'work' | 'held' | 'queue' }[] = []
  function add(start: number, end: number, state: 'work' | 'held' | 'queue') {
    if (end === start) return
    const previous = segments.at(-1)
    if (previous?.state === state) previous.end = end
    else segments.push({ start, end, state })
  }
  for (const v of part.visits) {
    add(v.start, v.end, 'work')
    const buffer = run.line.stations[v.station].kind === 'buffer'
    if (buffer) queued += v.leave - v.end
    else held += v.leave - v.end
    add(v.end, v.leave, buffer ? 'queue' : 'held')
  }
  return { segments, held, queued, done: part.done, enter: part.enter }
}

// Open each line at the same second. Use the first delay in the reference
// run, or the moment the first part reaches the mill if it never has to wait.
export function comparisonSetup(index: number, id: number) {
  const { visits } = comparisons[0].parts[id - 1]
  const time = visits.find((v) => v.leave > v.end)?.end ?? visits.find((v) => v.station === 2)!.start
  return {
    origin: 'mill' as const,
    line: comparisons[index].line,
    selected: index === 1 ? 1 : 2,
    part: id,
    time,
    view: 'timing' as const,
  }
}

function comparisonRows(l: Lang, id: number, interactive = true) {
  const t = switchLang(l)
  const titles = [
    t('Original line', '原始產線'),
    t('Four buffer slots', '四格暫存區'),
    t('One-second mill', '銑床每件一秒'),
  ]
  const sec = seconds(l)
  const pct = (n: number) => (100 * n) / comparisons[0].duration + '%'
  const unit = 'U' + id
  return comparisons
    .map((run, i) => {
      const { held, queued, done, segments } = partTrace(run, id)
      const code = interactive ? encodeSetup(comparisonSetup(i, id)) : ''
      return `<a ${code ? `href="?line=${code}#demo" data-try-run="${i}"` : ''} class="trace-run">
      <span class="trace-label">
        <strong>${titles[i]}</strong>
        <span>${t('Batch', '整批')} <b>${sec(run.duration)}</b></span>${interactive ? icon('up') : ''}
      </span>
      <span class="trace-strip" aria-hidden="true">
        ${segments.map((s) => `<i class="span-${s.state}" style="left:${pct(s.start)};width:${pct(s.end - s.start)}"></i>`).join('')}
        <i class="trace-finish" style="left:${pct(run.duration)}"></i>
      </span>
      <span class="trace-out">${t(unit + ' out at ' + sec(done), unit + ' 在 ' + sec(done) + ' 完工')} <span>${t(sec(held) + ' held · ' + sec(queued) + ' queued', '堵塞 ' + sec(held) + ' · 排隊 ' + sec(queued))}</span></span>
      ${interactive ? `<span class="sr">${t('Open this run in the editor', '在編輯器開啟這次模擬')}</span>` : ''}
    </a>`
    })
    .join('')
}

export function comparisonInsight(l: Lang, id: number) {
  const t = switchLang(l)
  const [original, space, quick] = comparisons.map((r) => partTrace(r, id))
  const held = original.held - space.held
  const unit = 'U' + id
  const first = held
    ? t(
        'Extra space moved ' +
          held +
          ' s of ' +
          unit +
          '’s wait off the belt and into the buffer. It still finished at ' +
          original.done +
          ' s.',
        '加大暫存區後，' +
          unit +
          ' 原本卡在輸送帶上的 ' +
          held +
          ' 秒，變成在暫存區排隊。它仍在第 ' +
          original.done +
          ' 秒完工。',
      )
    : t(
        unit + ' already had room to leave the belt. A bigger buffer made no difference.',
        unit + ' 原本就能順利離開輸送帶，加大暫存區沒有影響。',
      )
  return (
    first +
    t(
      ' The faster mill brought it out ' + (original.done - quick.done) + ' s earlier.',
      '加快銑床後，它提早了 ' + (original.done - quick.done) + ' 秒完工。',
    )
  )
}

export function workshopComparison(l: Lang) {
  const t = switchLang(l)
  const repo = readme(l, 'line')
  const duration = comparisons[0].duration
  return `<section class="compare-line" id="compare-line" aria-labelledby="compare-heading">
    <div class="reading">
     <div class="field">${t('Eight-part workshop', '八件加工實驗')}</div>
     <h2 id="compare-heading">${t('More space or a faster mill?', '加大暫存區，<span>還是加快銑床？</span>')}</h2>
     <p data-trace-guide hidden>${t('Pick a part. Open any run in the editor. Undo restores your setup.', '選一個零件，再點選任一列進入編輯器。按「復原」可回到自己的設定。')}</p>
     <noscript><p>${t('Follow U5 through three versions of the same line.', '追蹤 U5，比較同一條產線的三種設定。')}</p></noscript>
    </div>
    <div class="trace-figure">
     <div class="trace-tools">
       <label>${t('Follow', '追蹤')}
        <select data-compare-part disabled>${comparisons[0].parts.map(({ id }) => `<option value="${id}"${id === 5 ? ' selected' : ''}>U${id}</option>`).join('')}</select>
       </label>
       <ul class="trace-key"><li class="span-work">${t('Active', '作業')}</li><li class="span-held">${t('Held', '堵塞')}</li><li class="span-queue">${t('Queued', '排隊')}</li></ul>
     </div>
     <div class="trace-axis" aria-hidden="true">${[0, 8, 16, 24, duration].map((n) => `<span style="left:${(100 * n) / duration}%">${n}${t(' s', ' 秒')}</span>`).join('')}</div>
     <div class="trace-runs">${comparisonRows(l, 5, false)}</div>
    </div>
    <div class="reading trace-comment">
     <p data-insight role="status" aria-atomic="true">${comparisonInsight(l, 5)}</p>
     <div class="text-links">
      ${studyLink(l, t('Copy link', '複製連結'), 'compare-line')}
      ${outside(repo, t('Scheduler on GitHub', 'GitHub 排程程式碼'))}
     </div>
    </div>
  </section>`
}

export function connectComparison(
  l: Lang,
  search: () => string,
  open: (index: number, state: ReturnType<typeof comparisonSetup>) => void,
) {
  const comparison = document.getElementById('compare-line')!
  const follow = comparison.querySelector<HTMLSelectElement>('[data-compare-part]')!
  const rows = comparison.querySelector<HTMLElement>('.trace-runs')!
  const sample = new URLSearchParams(location.search).get('follow')
  function showPart() {
    rows.innerHTML = comparisonRows(l, +follow.value)
    comparison.querySelector('[data-insight]')!.textContent = comparisonInsight(l, +follow.value)
  }
  if (sample && [...follow.options].some((o) => o.value === sample)) follow.value = sample
  showPart()
  comparison.querySelector<HTMLElement>('[data-trace-guide]')!.hidden = false
  follow.disabled = false
  shareLink(l, 'compare-line', () => 'follow=' + follow.value)
  follow.onchange = () => {
    showPart()
    const here = new URL(location.href)
    here.hash = 'compare-line'
    here.search = search()
    here.searchParams.set('follow', follow.value)
    history.replaceState(history.state, '', here)
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.language,[data-other]')) {
    link.addEventListener('click', () => {
      if (link.hash === '#compare-line') {
        const query = new URLSearchParams(search())
        query.set('follow', follow.value)
        link.search = query.toString()
      }
    })
  }
  rows.onclick = (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('[data-try-run]')
    if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0)
      return
    event.preventDefault()
    const index = Number(link.dataset.tryRun)
    open(index, comparisonSetup(index, +follow.value))
  }
}
