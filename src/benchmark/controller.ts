import type { StationOptions } from '../studies/boot'
import { switchLang } from '../html'
import { example, score } from './score'
import { shareLink } from '../browser/demo-link'
import { showCommand } from '../browser/copy'
import { breakdown, readFilters, results, rowName, trialMarks, type Group } from './results'

export function start({ l, root, initial, select }: StationOptions) {
  const t = switchLang(l)
  const days = [...root.querySelectorAll<HTMLButtonElement>('[data-weekday]')]
  const statuses = [...root.querySelectorAll<HTMLButtonElement>('[data-ruling]')]
  const records = [...root.querySelectorAll<HTMLButtonElement>('[data-cite]')]
  const renewal = root.querySelector<HTMLInputElement>('[data-renew]')!
  const marks = [...root.querySelectorAll<HTMLElement>('[data-verdict]')]
  const reference = root.querySelector('[data-reference]')!
  const params = new URLSearchParams(location.search)
  const filters = readFilters(params)
  const dayKeys = ['wed', 'fri']
  const statusKeys = ['answered', 'unclear', 'missing']
  const citeKeys = ['R1', 'R2', 'R3', 'none']
  let reply = example(initial)
  const day = dayKeys.indexOf(params.get('day') ?? '')
  if (day >= 0) reply.day = day
  const source = citeKeys.indexOf(params.get('source') ?? '')
  if (source >= 0) reply.citation = source
  const status = statusKeys.indexOf(params.get('status') ?? '')
  if (status >= 0) reply.status = status
  reply.renewed = params.get('renewal') !== 'off'
  function refresh() {
    days.forEach((b, i) => b.setAttribute('aria-pressed', String(reply.day === i)))
    statuses.forEach((b, i) => b.setAttribute('aria-pressed', String(reply.status === i)))
    records.forEach((b, i) => b.setAttribute('aria-pressed', String(reply.citation === i)))
    renewal.checked = reply.renewed
    records[2].disabled = !reply.renewed
    const { verdict, detail } = score(l, reply)
    reference.textContent = reply.citation === 3 ? t('None', '無') : `R${reply.citation + 1}`
    if (reply.citation === 2 && !reply.renewed) reference.textContent += t(' · unavailable', ' · 不在資料中')
    marks.forEach((m, i) => {
      m.textContent = verdict[i] ? t('Pass', '通過') : t('Fail', '未通過')
      m.dataset.verdict = String(verdict[i])
    })
    root.querySelector('[data-explain]')!.textContent = detail
    shareSettings()
  }
  function selectedFilters() {
    return Object.fromEntries(Object.entries(filters).filter(([, value]) => value))
  }
  function replyOptions() {
    return {
      day: dayKeys[reply.day],
      source: citeKeys[reply.citation],
      status: statusKeys[reply.status],
      renewal: reply.renewed ? 'on' : 'off',
    }
  }
  function shareSettings() {
    return select(initial, { ...replyOptions(), ...selectedFilters() })
  }
  records.forEach(
    (b, i) =>
      (b.onclick = () => {
        reply.citation = i
        refresh()
      }),
  )
  days.forEach(
    (b, i) =>
      (b.onclick = () => {
        reply.day = i
        refresh()
      }),
  )
  statuses.forEach(
    (b, i) =>
      (b.onclick = () => {
        reply.status = i
        refresh()
      }),
  )
  renewal.onchange = () => {
    reply.renewed = renewal.checked
    refresh()
  }
  root.querySelector<HTMLButtonElement>('[data-score-reset]')!.onclick = () => {
    reply = example(initial)
    refresh()
  }

  const table = document.getElementById('scores')!
  const groups: Group[] = JSON.parse(table.dataset.results!)
  const rows = table.querySelectorAll<HTMLButtonElement>('[data-question]')
  const language = table.querySelector<HTMLSelectElement>('[data-ask-language]')!
  const model = table.querySelector<HTMLSelectElement>('[data-ask-model]')!
  const reset = table.querySelector<HTMLButtonElement>('[data-reset-results]')!
  const command = table.querySelector<HTMLElement>('[data-rerun=benchmark]')!

  function inspect() {
    language.value = filters.language
    model.value = filters.model
    const args = ['python -m memory_bench report']
    if (filters.question) args.push('--type', filters.question)
    if (filters.language) args.push('--lang', filters.language)
    if (filters.model) args.push('--model', filters.model)
    showCommand(command, args.join(' '))
    for (const row of rows) {
      const question = row.dataset.question!
      const selected = question === filters.question
      const counts = results(groups, { ...filters, question })
      const name = rowName(l, question)
      row.setAttribute('aria-pressed', String(selected))
      row.querySelector('[data-content]')!.textContent = String(counts.content)
      row.querySelector('[data-strict]')!.textContent = String(counts.strict)
      if (question) row.querySelector('.trial-marks')!.innerHTML = trialMarks(counts)
      if (question === 'A')
        table.querySelector('[data-per-row]')!.textContent = t(
          counts.n + ' replies per type',
          '每種題型 ' + counts.n + ' 次',
        )
      if (!selected) continue
      table.querySelector('[data-slice]')!.textContent = name
      table.querySelector('[data-n]')!.textContent = t(counts.n + ' replies', '共 ' + counts.n + ' 次')
      for (const key of ['strict', 'gap', 'incorrect'] as const)
        table.querySelector('[data-total=' + key + ']')!.textContent = String(counts[key])
      const detail = breakdown(l, counts)
      table.querySelector('[data-primary-issues]')!.textContent = detail.reason
      table.querySelector('[data-reviewed]')!.textContent = detail.review
    }
  }

  function change() {
    inspect()
    const link = new URL(location.href)
    link.search = shareSettings()
    link.hash = 'scores'
    history.replaceState(history.state, '', link)
  }
  for (const row of rows)
    row.onclick = () => {
      filters.question = row.dataset.question!
      change()
    }
  language.onchange = () => {
    filters.language = language.value
    change()
  }
  model.onchange = () => {
    filters.model = model.value
    change()
  }
  reset.onclick = () => {
    filters.language = filters.model = filters.question = ''
    change()
  }
  inspect()
  table.querySelector<HTMLElement>('[data-score-guide]')!.hidden = false
  shareLink(l, 'scores', () => new URLSearchParams(selectedFilters()).toString())
  shareLink(l, 'demo', () =>
    new URLSearchParams({
      reply: root.dataset.values!.split(',')[initial],
      ...replyOptions(),
    }).toString(),
  )
  for (const control of [...rows, model, language, reset]) control.disabled = false
  refresh()
}
