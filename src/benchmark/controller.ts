import type { StationOptions } from '../studies/boot'
import { switchLang } from '../html'
import { example, score } from './score'

export function start({ l, root, initial, select }: StationOptions) {
  const t = switchLang(l)
  const days = [...root.querySelectorAll<HTMLButtonElement>('[data-weekday]')]
  const statuses = [...root.querySelectorAll<HTMLButtonElement>('[data-ruling]')]
  const records = [...root.querySelectorAll<HTMLButtonElement>('[data-cite]')]
  const renewal = root.querySelector<HTMLInputElement>('[data-renew]')!
  const marks = [...root.querySelectorAll<HTMLElement>('[data-verdict]')]
  const reference = root.querySelector('[data-reference]')!
  const params = new URLSearchParams(location.search)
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
    select(initial, {
      day: dayKeys[reply.day],
      source: citeKeys[reply.citation],
      status: statusKeys[reply.status],
      renewal: reply.renewed ? 'on' : 'off',
    })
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
  refresh()
}
