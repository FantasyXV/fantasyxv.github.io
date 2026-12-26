import type { Lang } from '../../content/profile'
import { switchLang } from '../html'

export const questions = {
  A: ['Direct recall', '直接回想'],
  B: ['Who', '人物辨識'],
  C: ['When', '時間判斷'],
  D: ['Changed facts', '資訊更新'],
  E: ['Not in memory', '沒有紀錄'],
  F: ['Reports & promises', '轉述與承諾'],
}
export const types = Object.keys(questions) as (keyof typeof questions)[]
export const models = ['M1', 'M2', 'M3', 'M4', 'M5']
export type Counts = {
  pass: number
  excluded_record: number
  status: number
  record_ids: number
  content: number
  reviewed: number
}
export type Group = Counts & { type: string; language: string; model: string }
export type Filters = { question: string; language: string; model: string }
export const all: Filters = { question: '', language: '', model: '' }

export function results(groups: Group[], { question, language, model }: Filters) {
  let strict = 0,
    excluded = 0,
    status = 0,
    ids = 0,
    incorrect = 0,
    reviewed = 0
  for (const g of groups) {
    if (question && g.type !== question) continue
    if (language && g.language !== language) continue
    if (model && g.model !== model) continue
    strict += g.pass
    excluded += g.excluded_record
    status += g.status
    ids += g.record_ids
    incorrect += g.content
    reviewed += g.reviewed
  }
  const gap = excluded + status + ids
  const content = strict + gap
  const n = content + incorrect
  return { n, strict, content, gap, incorrect, excluded, status, ids, reviewed, automatic: n - reviewed }
}

export type Totals = ReturnType<typeof results>

export function readFilters(query: URLSearchParams): Filters {
  function option(key: string, valid: string[]) {
    const value = query.get(key)
    return value && valid.includes(value) ? value : ''
  }
  return {
    question: option('question', types),
    language: option('language', ['en', 'zh']),
    model: option('model', models),
  }
}

export function rowName(l: Lang, question: string) {
  return question
    ? questions[question as keyof typeof questions][l === 'en' ? 0 : 1]
    : switchLang(l)('All questions', '全部題型')
}

// Each glyph is a reply, ordered by its score. Different silhouettes and printed counts
// also convey the distinction without relying on the three inks.
export function trialMarks({ n, strict, content }: Totals) {
  const columns = Math.min(25, n)
  const step = n < 25 ? 10 : 8
  const height = step * Math.ceil(n / columns)
  const marks = ['', '', '']
  for (let i = 0; i < n; i++) {
    const x = step * ((i % columns) + 0.5)
    const y = step * (Math.floor(i / columns) + 0.5)
    if (i < strict) marks[0] += 'M' + x + ' ' + y + 'h0'
    else if (i < content) marks[1] += 'M' + (x - 3) + ' ' + (y - 3) + 'h6v6h-6z'
    else marks[2] += 'M' + x + ' ' + (y - 4) + 'l4 4-4 4-4-4z'
  }
  const shapes = ['both', 'gap', 'incorrect']
    .map((c, i) => (marks[i] ? '<path class="' + c + '" d="' + marks[i] + '"/>' : ''))
    .join('')
  return (
    '<svg aria-hidden="true" viewBox="0 0 ' +
    step * columns +
    ' ' +
    height +
    '" width="' +
    step * columns +
    '" height="' +
    height +
    '">' +
    shapes +
    '</svg>'
  )
}

export function breakdown(l: Lang, counts: Totals) {
  const { gap, excluded, status, ids, reviewed, automatic } = counts
  const t = switchLang(l)
  const issues = [
    [excluded, t('cited an excluded record', '引用被排除的紀錄')],
    [status, t('used the wrong status', '狀態不符')],
    [ids, t('gave incorrect record IDs', '引用編號有誤')],
  ]
    .filter(([count]) => count)
    .map(([count, word]) => t(count + ' ' + word, count + ' 次' + word))
  const reason = gap
    ? t(new Intl.ListFormat('en').format(issues) + '.', issues.join('、') + '。')
    : t('Every reply credited for content also passed the strict check.', '內容正確的回答都通過嚴格評分。')
  return {
    reason,
    review: t(
      reviewed + ' reviewed by models, ' + automatic + ' accepted automatically.',
      reviewed + ' 次由模型複核，' + automatic + ' 次自動通過。',
    ),
  }
}
