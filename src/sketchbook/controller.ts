import { trips } from '../../content/route-map'
import type { Lang } from '../../content/profile'
import { switchLang } from '../html'
import { bus, busWidth, onRoad } from './lens'

export function connectStudies(section: HTMLElement, l: Lang) {
  const t = switchLang(l)
  const pos = section.querySelector<HTMLInputElement>('#car-position')!
  const street = section.querySelector<HTMLElement>('.street')!
  const moving = street.querySelector('[data-bus]')!,
    value = section.querySelector('[data-bus-width]')!
  const project = () => {
    const x = pos.valueAsNumber
    const width = busWidth(x) + '%'
    moving.innerHTML = bus(x)
    value.textContent = width
    const place = x === 0 ? t('Center', '中央') : x < 0 ? t('Left', '左側') : t('Right', '右側')
    pos.setAttribute(
      'aria-valuetext',
      place + ' · ' + width + t(' of the width at center', '，相對於中央的車身寬度'),
    )
  }
  pos.oninput = project
  const drag = (e: PointerEvent) => {
    const rect = street.getBoundingClientRect()
    pos.valueAsNumber = onRoad(((e.clientX - rect.left) / rect.width - 0.5) * 880)
    project()
  }
  street.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return
    street.setPointerCapture(e.pointerId)
    drag(e)
  }
  street.onpointermove = (e) => {
    if (street.hasPointerCapture(e.pointerId)) drag(e)
  }
  project()
  const board = section.querySelector<HTMLElement>('.wiring')!
  const paper = section.querySelector<HTMLElement>('.blueprint')!
  const parts = section.querySelectorAll<HTMLButtonElement>('[data-board-part]')
  const steps = section.querySelectorAll<HTMLButtonElement>('[data-assembly-part]')
  for (const part of parts) {
    part.onclick = () => {
      board.dataset.detail = part.dataset.boardPart
      parts.forEach((other) => other.setAttribute('aria-pressed', String(other === part)))
    }
  }
  for (const step of steps) {
    step.onclick = () => {
      paper.dataset.assembly = step.dataset.assemblyPart
      paper
        .querySelectorAll<HTMLElement>('[data-draft]')
        .forEach((el) => (el.hidden = el.dataset.draft !== step.dataset.assemblyPart))
      steps.forEach((other) => other.setAttribute('aria-pressed', String(other === step)))
    }
  }

  const map = section.querySelector<HTMLElement>('.route-map')!
  const delay = section.querySelector<HTMLInputElement>('#dispatch')!
  const label = map.querySelector('strong')!
  const rows = map.querySelectorAll('dd')
  const routes = map.querySelectorAll('[data-route]')
  const amount = section.querySelector('[data-delay]')!
  let current = 0
  const update = (index: number) => {
    current = (index + trips.length) % trips.length
    const trip = trips[current]
    const late = trip.margin.map((limit) => delay.valueAsNumber > limit)
    const count = late.filter(Boolean).length
    const returned = delay.valueAsNumber <= trip.returnMargin
    routes.forEach((group, i) => {
      group.classList.toggle('selected', i === current)
      group
        .querySelectorAll('circle')
        .forEach((point, j) => point.classList.toggle('miss', current === i && late[j]))
    })
    label.textContent = t('Truck ', '車輛 ') + (current + 1) + ' / ' + trips.length
    amount.textContent = delay.value
    delay.setAttribute('aria-valuetext', delay.value + t(' time units', ' 時間單位'))
    rows[0].textContent = count + ' / ' + late.length
    rows[0].classList.toggle('late', count > 0)
    rows[1].textContent = trip.load + ' / 200'
    rows[2].textContent = trip.distance.toFixed(2)
    rows[3].textContent = returned ? t('On time', '準時') : t('Late', '逾時')
    rows[3].classList.toggle('late', !returned)
  }
  for (const b of map.querySelectorAll<HTMLButtonElement>('[data-step]'))
    b.onclick = () => update(current + Number(b.dataset.step))
  delay.oninput = () => update(current)
  update(0)
  section.classList.add('connected')
}
