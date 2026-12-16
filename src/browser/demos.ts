import { perspectives } from '../../content/demos'
import { simulate, judge } from '../models'
import { switchLang } from '../html'
import type { Lang } from '../../content/profile'
export function attachDemo(el: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const read = (s: string) => el.querySelector<HTMLElement>(s)!
  const range = el.querySelector<HTMLInputElement>('[type=range]')!
  const status = el.querySelector('output')
  const select = (key: string, apply: (i: number) => void, first = 0) => {
    const buttons = el.querySelectorAll<HTMLButtonElement>(key)
    for (const [i, b] of buttons.entries())
      b.onclick = () => {
        buttons.forEach((other, j) => other.setAttribute('aria-pressed', String(j === i)))
        apply(i)
      }
    apply(first)
  }
  switch (el.dataset.demo) {
    case 'robot': {
      const svg = el.querySelector<SVGSVGElement>('.target')!
      const verdicts = el.querySelectorAll('.verdict b')
      const update = () => {
        const x = range.valueAsNumber
        status!.textContent = (x > 0 ? '+' : '') + x + ' mm'
        read('[data-block]').setAttribute('transform', `translate(${300 + x * 3} 121)`)
        judge(x).forEach((v, i) => {
          verdicts[i].textContent = v ? t('Yes', '是') : t('No', '否')
          verdicts[i].classList.toggle('yes', v)
        })
      }
      function drag(e: PointerEvent) {
        const rect = svg.getBoundingClientRect()
        range.value = String(Math.round(((e.clientX - rect.left) / rect.width - 0.5) * 200))
        update()
      }
      svg.onpointerdown = (e) => {
        svg.setPointerCapture(e.pointerId)
        drag(e)
      }
      svg.onpointermove = (e) => {
        if (svg.hasPointerCapture(e.pointerId)) drag(e)
      }
      range.oninput = update
      update()
      break
    }
    case 'line': {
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
      break
    }
    case 'memory':
      select('[data-person]', (i) => {
        read('blockquote').textContent = '“' + perspectives[i].memory[l] + '”'
        read('[data-choice]').textContent = perspectives[i].action[l]
      })
  }
  el.hidden = false
}
