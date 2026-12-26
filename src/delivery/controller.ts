import type { StationOptions } from '../studies/boot'
import type { Progress } from './worker'
import { switchLang, icon } from '../html'
import { original, report, verifiedPlan, planQuery, sharedPlan, type Fleet } from './schedule'
import { shareLink } from '../browser/demo-link'
import { critical, express, inspection, manifestCSV, scheduleTable, totals } from './display'

declare const SWARM_WORKER: string

export function start({ l, root, initial, select, selection }: StationOptions) {
  const t = switchLang(l)
  const time = root.querySelector<HTMLInputElement>('#late-departure')!
  const increments = root.querySelectorAll<HTMLButtonElement>('[data-set-back]')
  const action = root.querySelector<HTMLButtonElement>('[data-solve]')!
  const progress = root.querySelector<HTMLProgressElement>('[data-run-progress]')!
  const status = root.querySelector('[data-generation]')!
  const stepNumber = root.querySelector('[data-search-distance]')!
  const vans = root.querySelector<HTMLSelectElement>('[data-truck-id]')!
  const plans = root.querySelectorAll<HTMLButtonElement>('[data-plan-at]')
  const toggle = root.querySelector<HTMLButtonElement>('[data-full-day]')!
  const table = root.querySelector<HTMLElement>('#fleet-table')!
  const road = root.querySelector<SVGGElement>('[data-road]')!
  const exportCSV = root.querySelector<HTMLButtonElement>('[data-van-save]')!
  const copy = root.querySelector<HTMLButtonElement>('[data-copy-demo]')!
  const startButton = action.innerHTML
  const params = new URLSearchParams(location.search)
  const requested = Number(params.get('truck')) - 1
  let worker: Worker | undefined
  let delay = initial
  let base = report(original, delay)
  let alternative: Fleet | undefined
  let fleet = base
  let index = 0,
    highlight = -1
  const district = root.querySelector<HTMLButtonElement>('[data-district]')!
  const pins = root.querySelector<HTMLElement>('.pin-picker')!
  const pinNo = root.querySelector('[data-pin-no]')!
  function saveView() {
    const settings: Record<string, string> = { truck: String(index + 1) }
    if (highlight >= 0) settings.stop = String(highlight + 1)
    if (!table.hidden) settings.table = '1'
    if (alternative) {
      settings.routes = planQuery(alternative)
      if (fleet === base) settings.view = 'original'
    }
    select(delay, settings)
  }
  function detail(i: number) {
    const now = fleet.trucks[index]
    highlight = i
    pins.hidden = i < 0
    if (i >= 0) pinNo.textContent = t('Stop ', '站點 ') + (i + 1) + ' / ' + now.route.length
    root.querySelector<HTMLElement>('.truck-legend')!.hidden = i >= 0
    district.setAttribute('aria-expanded', String(i >= 0))
    district.innerHTML =
      i < 0 ? t('Zoom in', '放大') + icon('zoom') : t('All routes', '全部路線') + icon('shrink')
    road.innerHTML = express(fleet, index, i)
    root.querySelector('[data-tight]')!.innerHTML = inspection(l, now, i)
    saveView()
  }
  district.onclick = () => detail(highlight < 0 ? critical(fleet.trucks[index]).index : -1)
  root.querySelector<HTMLButtonElement>('[data-next-pin]')!.onclick = () =>
    detail((highlight + 1) % fleet.trucks[index].route.length)
  root.querySelector<HTMLButtonElement>('[data-prev-pin]')!.onclick = () =>
    detail((highlight || fleet.trucks[index].route.length) - 1)
  function show(i: number) {
    index = i
    const now = fleet.trucks[index]
    vans.value = String(index)
    detail(highlight < 0 ? -1 : critical(now).index)
    table.querySelector('tbody')!.innerHTML = scheduleTable(l, now)
    table.querySelector('h3')!.textContent = t('Truck ', '車輛 ') + (index + 1)
  }
  function render(f: Fleet, i = 0) {
    fleet = f
    plans[0].setAttribute('aria-pressed', String(f === base))
    plans[1].setAttribute('aria-pressed', String(f !== base))
    plans[1].disabled = !alternative
    root.querySelector('.load-stats')!.innerHTML = totals(l, f)
    vans.innerHTML = f.trucks
      .map((_, j) => `<option value="${j}">${t('Truck', '車輛')} ${j + 1} / ${f.trucks.length}</option>`)
      .join('')
    show(i)
  }
  function finish(message: string) {
    worker?.terminate()
    worker = undefined
    status.textContent = message
    action.innerHTML = startButton
    progress.hidden = true
    stepNumber.textContent = ''
    exportCSV.disabled = false
    copy.disabled = false
  }
  function hold(value: number) {
    delay = value
    time.value = String(delay)
    root.querySelector('[data-hold]')!.textContent = '+' + delay
    increments[0].disabled = delay === 0
    increments[1].disabled = delay === 45
    finish(
      delay === 0
        ? t('Original departure. All 100 stops on time.', '原定時間出發，100 站全數準時。')
        : t(
            `All trucks leave ${delay} ${delay === 1 ? 'unit' : 'units'} late.`,
            `所有車輛延後 ${delay} 個時間單位出發。`,
          ),
    )
    alternative = undefined
    base = report(original, delay)
    render(base)
  }
  function fail() {
    const message = t(
      'Search unavailable. The original schedule is still here.',
      '無法執行搜尋，已保留原始路線。',
    )
    finish(message)
    alternative = undefined
    render(base)
  }
  function solve() {
    if (worker) {
      finish(t('Search stopped.', '已停止搜尋。'))
      alternative = undefined
      render(base)
      return
    }
    alternative = undefined
    render(base)
    try {
      worker = new Worker(SWARM_WORKER)
    } catch (e) {
      console.warn('Routing worker unavailable', e)
      fail()
      return
    }
    const session = worker
    progress.hidden = false
    progress.value = 0
    exportCSV.disabled = true
    copy.disabled = true
    status.textContent = t('Searching…', '搜尋中…')
    action.innerHTML = icon('stop') + t('Stop search', '停止搜尋')
    session.onmessage = ({ data }: MessageEvent<Progress>) => {
      if (session !== worker) return
      progress.value = data.generation
      stepNumber.textContent = data.generation + ' / ' + progress.max
      if (data.routes) {
        const next = verifiedPlan(data.routes, delay)
        if (!next) {
          fail()
          return
        }
        const follow = fleet !== base || !alternative
        alternative = next
        if (follow) render(next)
      }
      if (data.generation === progress.max) {
        if (!alternative) {
          finish(t('No feasible plan found in this run.', '這次搜尋未找到可行方案。'))
          return
        }
        const difference = alternative.distance - base.distance
        const delta =
          (difference > 0.005 ? '+' : '') + (Math.abs(difference) < 0.005 ? '0.00' : difference.toFixed(2))
        finish(
          t(`20,040 plans tested. Distance change ${delta}.`, `已評估 20,040 組方案。路程變化 ${delta}。`),
        )
        render(alternative)
      }
    }
    session.onerror = (event) => {
      if (worker !== session) return
      console.warn('Search failed', event.message)
      fail()
    }
    session.postMessage(delay)
  }
  action.onclick = solve
  increments.forEach((b, i) => (b.onclick = () => hold(delay + (i ? 1 : -1))))
  time.oninput = () => hold(time.valueAsNumber)
  root.querySelector<HTMLButtonElement>('[data-recall]')!.onclick = () => hold(0)
  plans.forEach((b, i) => (b.onclick = () => render(i === 0 ? base : alternative!)))
  vans.onchange = () => show(Number(vans.value))
  root
    .querySelectorAll<HTMLButtonElement>('[data-shift-van]')
    .forEach(
      (b, i) => (b.onclick = () => show((index + fleet.trucks.length + (i ? 1 : -1)) % fleet.trucks.length)),
    )
  road.onclick = (e) => {
    const line = (e.target as Element).closest<SVGGElement>('[data-pick-van]')
    if (line) show(Number(line.dataset.pickVan))
    const stop = (e.target as Element).closest<SVGGElement>('[data-inspect-stop]')
    if (stop) detail(Number(stop.dataset.inspectStop))
  }
  toggle.onclick = () => {
    table.hidden = !table.hidden
    toggle.setAttribute('aria-expanded', String(!table.hidden))
    if (!table.hidden) table.scrollIntoView({ block: 'nearest' })
    saveView()
  }
  exportCSV.onclick = () => {
    const href = URL.createObjectURL(
      new Blob(['\ufeff', manifestCSV(l, delay, fleet)], { type: 'text/csv;charset=utf-8' }),
    )
    const a = document.createElement('a')
    a.href = href
    a.download = `C101-${fleet === base ? 'original' : 'revised'}-delay-${delay}.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(href), 30000)
  }
  window.addEventListener('pagehide', () => {
    if (worker) hold(delay)
  })
  shareLink(l, 'demo', selection)
  hold(initial)
  const routes = params.get('routes')
  if (routes !== null) {
    if (params.get(root.dataset.key!) === String(initial)) alternative = sharedPlan(routes, initial)
    status.textContent = alternative
      ? t('New plan verified. All 100 stops on time.', '已檢查新路線，100 站都準時。')
      : t('Couldn’t verify the shared plan. Showing the original.', '分享的路線未通過檢查，已顯示原始路線。')
  }
  const view = alternative && params.get('view') !== 'original' ? alternative : base
  table.hidden = params.get('table') !== '1'
  toggle.setAttribute('aria-expanded', String(!table.hidden))
  render(view, Number.isInteger(requested) && view.trucks[requested] ? requested : 0)
  const stop = Number(params.get('stop')) - 1
  if (Number.isInteger(stop) && view.trucks[index].route[stop]) detail(stop)
}
