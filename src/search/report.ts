import type { Lang } from '../../content/profile'
import { functions, repo, revision } from '../../content/ranks'
import { rankList } from './plates'
import { axisFor, trialStory, defaultProblem, defaultRun, trialCharts, runValues, type Pair } from './trials'

// One problem and dimension drive both views. Mean rank covers all functions,
// so the run viewer opens with the F24 example from the accompanying text.
export function connectReport(l: Lang, params: URLSearchParams, change: (hash: string) => void) {
  const board = document.querySelector<HTMLElement>('.rankings')!
  const picker = board.querySelector<HTMLSelectElement>('[data-function-id]')!
  const list = board.querySelector('[data-ranks]')!
  const dataset = board.querySelector<HTMLAnchorElement>('[data-datafile]')!
  const example = board.querySelector('[data-example-name]')!
  const chart = document.querySelector<HTMLElement>('[data-trials]')!
  const records: Pair[][] = JSON.parse(chart.dataset.trials!)
  const lines = document.querySelectorAll<HTMLElement>('#trials [data-story-line]')
  const figures = chart.querySelector<HTMLElement>('[data-trial-charts]')!
  const sizes = [
    board.querySelectorAll<HTMLButtonElement>('[data-dim]'),
    chart.querySelectorAll<HTMLButtonElement>('[data-size]'),
  ]
  const problem = chart.querySelector<HTMLSelectElement>('[data-problem]')!
  const range = chart.querySelector<HTMLInputElement>('[data-seed-pair]')!
  const scale = chart.querySelector<HTMLInputElement>('[data-log-view]')!
  const results = chart.querySelector('output')!
  const which = chart.querySelector('[data-which]')!
  let dimension = params.get('d') === '30' ? 1 : 0
  let index = functions.findIndex((f) => String(f) === params.get('f'))
  const requested = params.get('run') ?? ''
  let run = /^([1-9]|1[0-9]|2[0-5])$/.test(requested) ? Number(requested) : defaultRun
  const y = params.get('axis')
  let log = y === 'log' ? true : y === 'linear' ? false : undefined
  const current = () => (index < 0 ? defaultProblem : index)

  function showRun() {
    figures.style.setProperty('--pick', String(run - 1))
    range.value = String(run)
    which.textContent = String(run)
    results.innerHTML = runValues(l, records[dimension][current()], run)
  }
  function render() {
    for (const buttons of sizes)
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === dimension)))
    picker.value = String(index)
    problem.value = String(current())
    example.textContent = 'F' + functions[current()]
    list.innerHTML = rankList(l, dimension, index)
    dataset.href =
      repo +
      '/blob/' +
      revision +
      '/results/cec2017_D' +
      (dimension === 0 ? '10' : '30') +
      '_analysis/summary.csv'
    const group = records[dimension][current()]
    const copy = trialStory(l, group, dimension, current())
    lines.forEach((line, i) => (line.textContent = copy[i]))
    scale.checked = log ?? axisFor(group).compressed
    figures.innerHTML = trialCharts(l, group, scale.checked)
    showRun()
  }
  function choose(source: number) {
    log = undefined
    render()
    change(source === 0 ? '#ranking-head' : '#trials')
  }
  sizes.forEach((buttons, source) =>
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          dimension = i
          choose(source)
        }),
    ),
  )
  ;[picker, problem].forEach(
    (input, source) =>
      (input.onchange = () => {
        index = Number(input.value)
        choose(source)
      }),
  )
  scale.onchange = () => {
    log = scale.checked
    render()
    change('#trials')
  }
  range.oninput = () => {
    run = range.valueAsNumber
    showRun()
    change('#trials')
  }
  figures.onclick = (event) => {
    const bars = (event.target as Element).closest('.trial-bars')
    if (!bars) return
    const bounds = bars.getBoundingClientRect()
    run = Math.max(1, Math.min(25, 1 + Math.floor((25 * (event.clientX - bounds.x)) / bounds.width)))
    showRun()
    change('#trials')
  }
  chart.querySelector<HTMLButtonElement>('[data-restore-pair]')!.onclick = () => {
    dimension = 0
    index = -1
    run = defaultRun
    choose(1)
  }
  render()
  for (const section of [board, chart]) section.querySelector('fieldset')!.disabled = false
  return {
    options() {
      const extra: Record<string, string> = {}
      if (dimension) extra.d = '30'
      if (index >= 0) extra.f = String(functions[index])
      if (run !== defaultRun) extra.run = String(run)
      if (log !== undefined) extra.axis = log ? 'log' : 'linear'
      return extra
    },
  }
}
