import type { Lang } from '../../content/profile'
import { trips } from '../../content/route-map'
import { icon, switchLang } from '../html'
import { itinerary, neighborhood } from './route'

export function drivers(section: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const map = section.querySelector<HTMLElement>('.route-map')!
  const delay = section.querySelector<HTMLInputElement>('#dispatch')!
  const amount = section.querySelector('[data-delay]')!
  const units = section.querySelector('[data-delay-units]')!
  const label = map.querySelector('strong')!
  const fleet = map.querySelector<HTMLElement>('.dispatch-total')!
  const rows = fleet.querySelectorAll('dd')
  const routes = map.querySelectorAll('[data-route]')
  const panel = map.querySelector<HTMLElement>('.visit')!
  const readings = panel.querySelectorAll('dd')
  const controls = map.querySelector<HTMLElement>('.follow-trip')!
  const play = controls.querySelector('button')!
  const seek = controls.querySelector('input')!
  const svg = map.querySelector<SVGSVGElement>('.districts')!
  const overview = svg.getAttribute('viewBox')!
  const van = svg.querySelector('[data-van]')!
  const trail = svg.querySelector('[data-trail]')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const punctual = t('On time', '準時'),
    missed = t('Late', '逾時')
  let current = 0,
    stops = itinerary(trips[0]),
    view = neighborhood(stops)
  let frame = 0,
    position = 0,
    report = -1

  function showStop(i: number) {
    report = i
    const stop = stops[i]
    const returning = i === stops.length - 1
    const name =
      i === 0 ? t('Depot', '起點') : returning ? t('Return', '回程') : i + ' / ' + (stops.length - 2)
    const arrived = (stop.arrival + delay.valueAsNumber).toFixed(2)
    const late = i > 0 && delay.valueAsNumber > stop.limit
    const status = i === 0 ? t('Start', '出發') : late ? missed : punctual
    readings[0].textContent = name
    readings[1].textContent = arrived
    readings[2].textContent = i > 0 ? String(stop.limit) : '–'
    readings[3].textContent = status
    readings[3].classList.toggle('late', late)
    seek.valueAsNumber = i
    seek.setAttribute('aria-valuetext', name + ' · ' + arrived + ' · ' + status)
  }

  function locate(value: number) {
    position = value
    // Spend part of each step unloading. Use the incoming direction at
    // a stop and rotate the cab when departing for the next customer.
    const last = stops.length - 1
    const leg = Math.min(Math.floor(value), last - 1)
    const progress = reduced.matches ? (value === 0 ? 0 : 1) : Math.min(1, (value - leg) * 1.85)
    const u = progress * progress * (3 - 2 * progress)
    const a = stops[leg],
      b = stops[leg + 1]
    const x = a.x + (b.x - a.x) * u,
      y = a.y + (b.y - a.y) * u
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
    const focus = leg === 0 ? u : leg === last - 1 ? 1 - u : 1
    const span = 104 + (view.span - 104) * focus
    const cx = 46 + (view.x - 46) * focus,
      cy = 45 + (view.y - 45) * focus
    svg.setAttribute('viewBox', [cx - span / 2, cy - span / 2, span, span].join(' '))
    svg.style.setProperty('--surround', String(1 - focus))
    svg.style.setProperty('--street', Math.min(0.55, span * 0.009) + 'px')
    van.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${span * 0.105})`)
    trail.setAttribute(
      'points',
      stops
        .slice(0, leg + 1)
        .map((p) => p.x + ',' + p.y)
        .join(' ') + ` ${x},${y}`,
    )
    const next = value === 0 ? 0 : leg + 1
    if (report !== next) showStop(next)
  }

  function button() {
    const end = position >= stops.length - 1
    const title = panel.hidden
      ? t('Follow truck', '跟車看路線')
      : frame
        ? t('Pause', '暫停')
        : end
          ? t('Replay', '重播')
          : t('Resume', '繼續')
    play.innerHTML = icon(frame ? 'pause' : end ? 'reset' : 'play') + (panel.hidden ? title : '')
    play.title = title
    play.setAttribute('aria-label', title)
  }
  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
    button()
  }

  function follow() {
    if (frame) return pause()
    panel.hidden = seek.hidden = false
    fleet.hidden = true
    map.classList.add('following')
    const from = position >= stops.length - 1 ? 0 : position
    const start = performance.now()
    function animate(now: number) {
      locate(Math.min(stops.length - 1, from + Math.max(0, now - start) / 1020))
      if (position >= stops.length - 1) pause()
      else frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    button()
  }

  function check() {
    const trip = trips[current]
    const late = trip.margin.map((limit) => delay.valueAsNumber > limit)
    const count = late.filter(Boolean).length
    const returned = delay.valueAsNumber <= trip.returnMargin
    routes[current].querySelectorAll('circle').forEach((point, j) => point.classList.toggle('miss', late[j]))
    amount.textContent = delay.value
    const one = delay.valueAsNumber === 1
    units.textContent = t(one ? 'unit' : 'units', '時間單位')
    delay.setAttribute('aria-valuetext', delay.value + t(one ? ' time unit' : ' time units', ' 時間單位'))
    rows[0].textContent = count + ' / ' + late.length
    rows[0].classList.toggle('late', count > 0)
    rows[3].textContent = returned ? punctual : missed
    rows[3].classList.toggle('late', !returned)
    if (!panel.hidden) showStop(Math.max(0, report))
  }

  function select(index: number) {
    routes[current].classList.remove('selected')
    routes[current].querySelectorAll('.miss').forEach((point) => point.classList.remove('miss'))
    current = (index + trips.length) % trips.length
    const trip = trips[current]
    routes[current].classList.add('selected')
    label.textContent = t('Truck ', '車輛 ') + (current + 1) + ' / ' + trips.length
    stops = itinerary(trip)
    view = neighborhood(stops)
    rows[1].textContent = trip.load + ' / 200'
    rows[2].textContent = trip.distance.toFixed(2)
    seek.max = String(stops.length - 1)
    position = 0
    report = -1
    panel.hidden = seek.hidden = true
    fleet.hidden = false
    map.classList.remove('following')
    svg.setAttribute('viewBox', overview)
    pause()
    check()
  }
  controls.hidden = false
  play.onclick = follow
  seek.oninput = () => {
    pause()
    const step = seek.valueAsNumber
    locate(step === 0 ? 0 : step - 0.1)
    if (step === stops.length - 1) position = step
    button()
  }
  map.querySelector<HTMLButtonElement>('[data-fleet]')!.onclick = () => {
    select(current)
    play.focus({ preventScroll: true })
  }
  for (const b of map.querySelectorAll<HTMLButtonElement>('[data-step]'))
    b.onclick = () => select(current + Number(b.dataset.step))
  delay.oninput = check
  select(0)
  section.addEventListener('change', (e) => {
    if (frame && (e.target as Element).matches('[name=sketch]')) pause()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) pause()
  })
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && frame) pause()
  }).observe(map)
}
