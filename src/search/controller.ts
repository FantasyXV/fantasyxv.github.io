import type { StationOptions } from '../studies/boot'
import { repo, revision } from '../../content/ranks'
import { icon, switchLang } from '../html'
import { demoLink } from '../browser/demo-link'
import { rounds, targets } from './moves'
import { align, position, seeds, trail, rankList, rules, type Run } from './plates'

export function start({ l, root, initial, select }: StationOptions) {
  const t = switchLang(l)
  const params = new URLSearchParams(location.search)
  const requested = Number(params.get('round') ?? '4')
  const rnd = seeds.indexOf(Number(params.get('seed') ?? seeds[0]))
  const invalid = rnd < 0 || !Number.isInteger(requested) || requested < 0 || requested > rounds
  let shift = initial
  let step = invalid ? 4 : requested
  let random = invalid ? 0 : rnd
  let runs: Run[]
  let timer = 0
  const shifts = [...root.querySelectorAll<HTMLButtonElement>('[data-shift]')]
  const maps = [...root.querySelectorAll<HTMLElement>('.rule-map')].map((box) => ({
    trace: box.querySelector<SVGPathElement>('[data-trace]')!,
    baseline: box.querySelectorAll<SVGCircleElement>('[data-baseline]'),
    points: box.querySelectorAll<SVGCircleElement>('[data-searcher]'),
    match: box.querySelector('[data-equal]')!,
    closest: box.querySelector('[data-closest]')!,
  }))
  const range = root.querySelector<HTMLInputElement>('[data-search-range]')!
  const play = root.querySelector<HTMLButtonElement>('[data-search-play]')!
  const stepBy = [...root.querySelectorAll<HTMLButtonElement>('[data-step-by]')]
  const go = root.querySelector<HTMLButtonElement>('[data-starts]')!
  const info = root.querySelector<HTMLElement>('[data-alignment]')!
  const round = root.querySelector('[data-round]')!
  const seed = root.querySelector('[data-seed]')!
  const key = root.dataset.values!.split(',')
  demoLink(l, () => `?goal=${key[shift]}&seed=${seeds[random]}&round=${step}`, invalid)

  function update() {
    maps.forEach((m, i) => {
      const r = runs[i]
      m.match.textContent = r.fits[step] + ' / 12'
      m.closest.textContent = r.frames[step].best.loss.toFixed(5)
      m.trace.setAttribute('d', trail(r, step))
      m.baseline.forEach((c, j) => (c.style.transform = position(r.base[step].points[j])))
      m.points.forEach((c, j) => (c.style.transform = position(r.local[step][j])))
    })
    stepBy[0].disabled = step === 0
    stepBy[1].disabled = step === rounds
    range.value = String(step)
    round.textContent = String(step)
    const next = !step
      ? t('Both rules begin with the same twelve points.', '兩種規則的 12 個起點完全相同。')
      : !shift
        ? t(
            'No shift yet. Both maps match their own reference. Try East or West.',
            '尚未平移，兩張圖都與各自的基準吻合。試試東移或西移。',
          )
        : t(
            `${runs[0].fits[step]} matches for the original rule. ${runs[1].fits[step]} for the relative rule. Each ring marks a point from the center run.`,
            `與各自在原點的結果相比，原始規則有 ${runs[0].fits[step]} 個點吻合，相對規則有 ${runs[1].fits[step]} 個點吻合。`,
          )
    if (next !== info.textContent) info.textContent = next
  }
  function reset() {
    shifts.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.shift) === shift)))
    seed.textContent = String(seeds[random])
    runs = rules.map((rule) => align(targets[shift], rule, seeds[random]))
    select(shift)
    update()
  }
  function pause() {
    if (!timer) return
    clearInterval(timer)
    timer = 0
    play.innerHTML = icon('play') + '<span>' + t('Play', '播放') + '</span>'
  }
  play.onclick = () => {
    if (timer) {
      pause()
      return
    }
    if (step === rounds) {
      step = 0
      update()
    }
    play.innerHTML = icon('pause') + '<span>' + t('Pause', '暫停') + '</span>'
    timer = window.setInterval(() => {
      step++
      update()
      if (step === rounds) pause()
    }, 350)
  }
  shifts.forEach(
    (b) =>
      (b.onclick = () => {
        pause()
        shift = Number(b.dataset.shift)
        reset()
      }),
  )
  range.oninput = () => {
    pause()
    step = range.valueAsNumber
    update()
  }
  stepBy.forEach(
    (b, i) =>
      (b.onclick = () => {
        pause()
        step += i ? 1 : -1
        update()
      }),
  )
  go.onclick = () => {
    pause()
    random = (random + 1) % seeds.length
    reset()
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })

  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-dim]')
  const list = document.querySelector('[data-ranks]')!
  const dataset = document.querySelector<HTMLAnchorElement>('[data-datafile]')!
  const problem = document.querySelector<HTMLSelectElement>('[data-function-id]')!
  let dimension = 0
  function render() {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === dimension)))
    list.innerHTML = rankList(l, dimension, Number(problem.value))
    dataset.href =
      repo +
      '/blob/' +
      revision +
      '/results/cec2017_D' +
      (dimension === 0 ? '10' : '30') +
      '_analysis/summary.csv'
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        dimension = i
        render()
      }),
  )
  problem.onchange = render
  reset()
}
