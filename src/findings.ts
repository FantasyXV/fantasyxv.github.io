import { phrases } from '../content/mandarin'
import type { Lang } from '../content/profile'
import { sheetProjects, type SheetProject } from '../content/sheet'
import { archive } from './benchmark/archive'
import { all, results } from './benchmark/results'
import { tours, type CodeProject } from './code/tours'
import { examples } from './digits/ink'
import { impact } from './digits/impact'
import { updates } from './digits/lessons'
import { workedExamples } from './examples'
import { esc, icon, projectDownload, root, switchLang, url } from './html'
import { comparisons } from './line/comparison'
import { station } from './onward'
import { runs } from './search/archive'
import { defaultProblem, trialSummary } from './search/trials'
import { shortlist } from './voice/search'

// Small prints for the project index. Use the same inputs and calculations
// as the full-size experiments, with the finding written out beside each one.
function words() {
  const phrase = phrases[0]
  const pick = (syllables: number) => shortlist(phrase, { letters: 2, syllables })[0].seq.split(' ').at(-1)
  return `<text x="4" y="62" font-size="60" lang="zh-Hant" class="han">${phrase.seal}</text>
    <path d="M74 3V77" stroke="currentColor" opacity=".4"/>
    <text x="90" y="26">2 + 1</text><text x="90" y="63">2 + 2</text>
    <text x="148" y="27" class="reading">${pick(1)}</text>
    <text x="148" y="64" class="reading loss">${pick(2)}</text>`
}

function mill() {
  return comparisons
    .map(({ duration, parts }, i) => {
      const scale = 157 / comparisons[0].duration
      return `<g transform="translate(2 ${6 + i * 27})">
      <path d="M0 7H${(duration * scale).toFixed(2)}" stroke="currentColor" stroke-width="2"/>
      ${parts.map((p) => `<circle cx="${(p.done * scale).toFixed(2)}" cy="7" r="2.65" />`).join('')}
      <text x="171" y="13">${duration} s</text>
    </g>`
    })
    .join('')
}

function lesson() {
  const { guess } = impact(updates, 4, 9)
  return `<rect width="76" height="76" x="4" y="2" fill="none" stroke="currentColor"/>
    <path d="M42 2V78M4 40H80" stroke="currentColor" stroke-dasharray="2 3" opacity=".5"/>
    <g transform="translate(4 2) scale(.76)" stroke="currentColor" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
    ${examples[1].map((stroke) => `<polyline points="${stroke.join(' ')}"/>`).join('')}</g>
    <path d="M101 40H152M141 30L152 40L141 50" fill="none" stroke="currentColor" stroke-width="2"/>
    <text x="171" y="64" class="loss" font-size="68">${guess}</text>`
}

function replies() {
  const totals = results(archive, all)
  // Circles on a 40-column grid. Draw each contiguous row as one dotted line.
  function rows(start: number, end: number) {
    let path = ''
    for (let at = start; at < end;) {
      const size = Math.min(end - at, 40 - (at % 40))
      path +=
        'M' +
        (3 + 5.4 * (at % 40)).toFixed(1) +
        ' ' +
        (5 + 5 * Math.floor(at / 40)) +
        'h' +
        ((size - 0.5) * 5.4).toFixed(1)
      at += size
    }
    return path
  }
  return `<g stroke-linecap="round" stroke-width="3.5" stroke-dasharray="0 5.4">
    <path stroke="currentColor" d="${rows(0, totals.strict)}"/>
    <path stroke="var(--accent)" d="${rows(totals.strict, totals.content)}"/>
    <path stroke="var(--ink-3)" opacity=".45" d="${rows(totals.content, totals.n)}"/>
  </g>`
}

function pairs() {
  const pair = runs[0][defaultProblem]
  const scale = 69 / trialSummary(pair).top
  return pair[0]
    .map((value, i) => {
      const before = (74 - value * scale).toFixed(2)
      const after = (74 - pair[1][i] * scale).toFixed(2)
      return `<g transform="translate(${(5 + i * 8.65).toFixed(2)})">
     <path d="M0 ${before}V${after}" stroke="currentColor"/>
     <circle cy="${before}" r="3" class="loss"/>
     <path d="M-4 ${after}h8" stroke="currentColor" stroke-width="2"/>
    </g>`
    })
    .join('')
}

// The printed sheet and web gallery lead to the same settings and share
// the plotted values, even when the code guide opens on a different test.
export function resultCard(l: Lang, id: SheetProject) {
  const record = tours.find((item) => item.id === id)!
  const { code, project } = station(record)
  const page = url(l, record.slug)
  const example = id === 'line' ? '#compare-line' : id === 'dpasa' ? '#trials' : record.cases[0].route
  const art = { pinyin: words, line: mill, digits: lesson, benchmark: replies, dpasa: pairs }
  const chart = figure(art[id]())
  return { code, name: project.title[l], page, chart, target: page + example }
}

function figure(drawing: string) {
  return `<svg aria-hidden="true" viewBox="0 0 220 80" width="220" height="80">${drawing}</svg>`
}

export function findings(l: Lang) {
  const t = switchLang(l)
  function row(
    { code, name, page, chart, target }: ReturnType<typeof resultCard>,
    headline: string,
    note: string,
    action: string,
    id?: CodeProject['id'],
  ) {
    const featured = sheetProjects.some((key) => key === id)
    return `<article ${featured ? `data-finding="${id}"` : `data-example="${code}"`}>
      <div class="finding-art">${chart}</div>
      <div class="finding-name">
        <a href="${page}" class="work-field"><b>${code}</b>${esc(name)}</a>
        <h3>${esc(headline)}</h3>
      </div>
      <p>${esc(note)}</p>
      <div class="finding-links">
        <a href="${esc(target)}">${esc(action)} ${icon('arrow')}</a>
        ${id ? `<a href="${root(l)}code/#${id}">${icon('code')}${t('Run code', '執行程式')}<span class="sr"> · ${esc(name)}</span></a>` : ''}
      </div>
    </article>`
  }
  function entry(id: SheetProject, headline: string, note: string, action: string) {
    return row(resultCard(l, id), headline, note, action, id)
  }
  const more = workedExamples(l)

  return `<div id="findings" class="findings">
    ${entry(
      'pinyin',
      t('One guess too many', '多留一個，反而選錯'),
      t(
        'My decoder picked piao for 票, the letter model’s second choice. Add one more guess from the syllable model and gao wins.',
        '字母模型把 piao 排在第二，解碼器仍選對了「票」。讓音節模型多留一個候選，排第一的就變成 gao。',
      ),
      t('Try both lists', '比較候選清單'),
    )}
    ${entry(
      'line',
      t('Eight parts in 13 seconds', '八件零件，13 秒完工'),
      t(
        'I doubled the waiting space in my simulation. The batch still took 29 seconds. A faster mill saved 16 seconds.',
        '我把暫存區加大一倍，這批零件在模擬中仍要 29 秒才做完。加快銑床才省下 16 秒。',
      ),
      t('Compare lines', '比較產線'),
    )}
    ${entry(
      'digits',
      t('715 new errors in one step', '教錯一次，715 張從對變錯'),
      t(
        'I taught my network to read this 4 as a 9. On 10,000 test images, that same update also fixed 26 of its earlier mistakes.',
        '我把手寫的 4 標成 9，讓模型學了一次。重測同樣的一萬張圖，模型也意外認對了 26 張之前認錯的圖。',
      ),
      t('Change the label', '換個標籤'),
    )}
    ${entry(
      'benchmark',
      t('37 correct replies failed', '37 筆答對卻沒得分'),
      t(
        'I tested five models in two languages. Of 600 replies, 572 got the answer right. Only 535 also passed the evidence checks.',
        '我用中英兩種語言測試五個模型。600 筆回答中，572 筆答對內容，其中 535 筆也通過證據檢查。',
      ),
      t('Check the scores', '查看評分'),
    )}
    ${entry(
      'dpasa',
      t('21 wins weren’t enough', '贏了 21 次，平均卻輸了'),
      t(
        'On F24 in 10 dimensions, our new search rule won 21 of 25 runs. Four big wins gave the original a lower average error.',
        '在十維的 F24 測試中，新版演算法在 25 次實驗裡贏了 21 次。但初版有 4 次大勝，平均誤差反而較低。',
      ),
      t('Inspect all 25', '逐次比較'),
    )}
    <details id="examples">
      <summary>${t(more.length + ' more projects in action', '再看 ' + more.length + ' 個作品示範')}${icon('plus')}</summary>
      ${more
        .map(({ slug, query, headline, note, action, drawing }) => {
          const { code, project } = station({ slug })
          const page = url(l, slug)
          return row(
            { code, name: project.title[l], page, chart: figure(drawing), target: page + query + '#demo' },
            headline,
            note,
            action,
            tours.find((item) => item.slug === slug)?.id,
          )
        })
        .join('')}
    </details>
    ${projectDownload(l)}
  </div>`
}
