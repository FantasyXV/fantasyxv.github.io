import { simulate } from '../models'
import { switchLang } from '../html'
import type { Lang } from '../../content/profile'
export function attachDemo(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const read = (s: string) => el.querySelector<HTMLElement>(s)!
  const range = el.querySelector<HTMLInputElement>('[type=range]')!
  const status = el.querySelector('output')
  const check = el.querySelector<HTMLInputElement>('[type=checkbox]')!
  const rows = el.querySelectorAll('[data-timeline]')
  const update = () => {
    const { spans, completed } = simulate(range.valueAsNumber, check.checked)
    status!.textContent = range.value + t(' s', ' 秒')
    rows.forEach((row, i) => {
      row.innerHTML = spans[i]
        .map(([a, b]) => `<rect x="${a * 5}" y="1" width="${(b - a) * 5 - 2}" height="32" rx="3"/>`)
        .join('')
      row.nextElementSibling!.textContent = String(completed[i])
    })
    const [s, , q] = completed
    read('[data-finished]').textContent = t(
      `${q} inspected · ${s - q} cut parts still in process`,
      `通過檢驗 ${q} 件 · 尚在製程中 ${s - q} 件`,
    )
  }
  range.oninput = check.onchange = update
  update()
  el.hidden = false
}
