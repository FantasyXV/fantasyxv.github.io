import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { journey, type Run } from './model'

// Plot every finish at its actual time. The chart and the model share one playhead.
export function timing(figure: HTMLElement, l: Lang, sec: (n: number) => string) {
  const t = switchLang(l)
  const get = <E extends Element = HTMLElement>(s: string) => figure.querySelector<E>(s)!
  const scrub = get<HTMLInputElement>('.pace-scrub')
  const current = get('[data-pace-count]'),
    original = get('[data-original-count]')
  const marker = get('.pace-pointer')
  const pct = (n: number) => n * 100 + '%'
  function plot(run: Run, reference: Run, part: number, total: number) {
    const { batch } = run.line
    const chart = get<SVGSVGElement>('svg')
    const compare =
      run.line.feed !== reference.line.feed ||
      JSON.stringify(run.line.stations) !== JSON.stringify(reference.line.stations)
    figure.classList.toggle('versus', compare)
    figure.classList.toggle('multiple', run.line.stations.length > 4)
    scrub.max = String(total)
    chart.setAttribute('viewBox', `0 0 ${total} ${batch}`)
    const steps = (r: Run) => `M0 ${batch}` + r.parts.map((p) => `H${p.done}v-1`).join('') + 'H' + total
    const line = steps(run)
    get('[data-pace-path]').setAttribute('d', line)
    get('[data-fill]').setAttribute('d', line + 'V' + batch + 'H0Z')
    get('[data-origin-path]').setAttribute('d', steps(reference))

    const shorter = Math.min(run.duration, reference.duration)
    const mark = shorter / total > 0.21 && shorter / total < 0.77 ? shorter : Math.round(total * 2) / 4
    const ticks = Array.from(new Set([0, mark, total]))
    const levels = Array.from(new Set([0, Math.floor(batch / 2), batch]))
    get('.pace-grid').innerHTML =
      levels.map((y) => `<span style="bottom:${pct(y / batch)}"><i>${y}</i></span>`).join('') +
      ticks.map((x) => `<b style="left:${pct(x / total)}"><i>${sec(x)}</i></b>`).join('')

    const trace = journey(run.parts[part - 1])
    get('.pace-lane').innerHTML = trace.spans
      .map(
        (s) =>
          `<span class="${s.waiting ? 'held' : 'flowing'}" style="left:${pct(s.start / total)};width:${pct((s.end - s.start) / total)}"></span>`,
      )
      .join('')
    get('[data-pace-active]').textContent = sec(trace.active)
    get('[data-pace-wait]').textContent = sec(trace.waiting)
    get('[data-before-wait]').textContent =
      t('was ', '原為 ') + sec(journey(reference.parts[part - 1]).waiting)
  }
  function paint(at: number, done: number, reference: Run) {
    const { batch } = reference.line
    const was = reference.parts.filter((p) => p.done <= at).length
    scrub.value = String(at)
    const count = done + ' / ' + batch
    const before = was + ' / ' + batch
    if (current.textContent !== count) current.textContent = count
    if (original.textContent !== before) original.textContent = before
    marker.style.left = pct(at / Number(scrub.max))
    marker.style.setProperty('--done', pct(done / batch))
    marker.style.setProperty('--was', pct(was / batch))
    const label = sec(at) + t(', finished ', ', 已完成 ') + count
    scrub.setAttribute(
      'aria-valuetext',
      figure.classList.contains('versus') ? label + t(', original ', ', 原產線 ') + before : label,
    )
  }
  return { plot, paint, scrub }
}
